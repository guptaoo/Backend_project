import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { simpleParser } from "mailparser";
import { EmailLog, EmailLogDocument } from "./email.schema";
import { ImapService } from "./imap.service";
import { detectEsp } from "./esp-detector";
import { ImapFlow } from "imapflow";

@Injectable()
export class EmailService {
  constructor(
    @InjectModel(EmailLog.name) private emailModel: Model<EmailLogDocument>,
    private readonly imap: ImapService
  ) {}

  async list() {
    return this.emailModel.find().sort({ createdAt: -1 }).limit(50).lean();
  }

  async get(id: string) {
    return this.emailModel.findById(id).lean();
  }

  async sync(subjectHint: string) {
    const msgs = await this.imap.fetchRecentHeadersBySubject(subjectHint, 10);
    const saved: any[] = [];
    for (const m of msgs) {
      const parsed = await simpleParser(m.source);
      const headersObj: any = {};
      parsed.headerLines.forEach((h) => {
        if (!headersObj[h.key]) headersObj[h.key] = [];
        headersObj[h.key].push(h.line.replace(/^.*?:\s*/i, ""));
      });
      const receivedList = (headersObj["received"] || []).slice().reverse();
      const espType = detectEsp(headersObj);
      const doc = await this.emailModel.create({
        subject: parsed.subject || m.envelope?.subject || "",
        from:
          parsed.from?.text ||
          m.envelope?.from
            ?.map((x: any) => `${x.name} <${x.address}>`)
            .join(", ") ||
          "",
        date: parsed.date || new Date(),
        messageId: parsed.messageId || "",
        rawHeaders: headersObj,
        receivingChain: receivedList,
        espType,
      });
      saved.push(doc.toObject());
    }
    return saved;
  }

  // NEW: scan custom IMAP with user-provided config
  async scanCustom(imapConfig: any, subjectHint: string) {
    const client = new ImapFlow({
      host: imapConfig.host,
      port: Number(imapConfig.port || 993),
      secure: imapConfig.secure !== false,
      auth: { user: imapConfig.user, pass: imapConfig.pass },
    });

    await client.connect();
    try {
      await client.mailboxOpen("INBOX");
      const msgs: any[] = [];
      const status = await client.status("INBOX", {
        messages: true,
        uidNext: true,
      });
      const highestUid = status.uidNext ? Number(status.uidNext) - 1 : 1;
      const startUid = Math.max(1, highestUid - 200);

      for await (const msg of client.fetch(
        { uid: `${startUid}:*` },
        { envelope: true, source: true, headers: true }
      )) {
        const subj = msg.envelope?.subject || "";
        if (subjectHint && !String(subj).includes(subjectHint)) continue;

        const parsed = await simpleParser(msg.source);
        const headersObj: any = {};
        parsed.headerLines.forEach((h) => {
          if (!headersObj[h.key]) headersObj[h.key] = [];
          headersObj[h.key].push(h.line.replace(/^.*?:\s*/i, ""));
        });

        const receivedList = (headersObj["received"] || []).slice().reverse();
        const espType = detectEsp(headersObj);

        msgs.push({
          subject: parsed.subject || subj,
          from:
            parsed.from?.text ||
            msg.envelope?.from
              ?.map((x: any) => `${x.name} <${x.address}>`)
              .join(", "),
          date: parsed.date || msg.envelope?.date,
          receivingChain: receivedList,
          espType,
        });
      }
      return msgs;
    } finally {
      await client.logout();
    }
  }
}
