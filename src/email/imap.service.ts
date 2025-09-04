import { Injectable, Logger } from "@nestjs/common";
import { ImapFlow } from "imapflow";

@Injectable()
export class ImapService {
  private readonly logger = new Logger(ImapService.name);

  createClient() {
    const client = new ImapFlow({
      host: process.env.IMAP_HOST,
      port: Number(process.env.IMAP_PORT || 993),
      secure: String(process.env.IMAP_SECURE || "true") === "true",
      auth: {
        user: process.env.IMAP_USER,
        pass: process.env.IMAP_PASS,
      },
      logger: false,
    });
    return client;
  }

  async fetchRecentHeadersBySubject(
    subjectHint: string,
    limit = 25
  ): Promise<any[]> {
    const client = this.createClient();
    await client.connect();
    try {
      await client.mailboxOpen("INBOX");
      // Search the last N uid values and fetch envelopes + headers
      const lock = await client.getMailboxLock("INBOX");
      try {
        const status = await client.status("INBOX", {
          messages: true,
          uidNext: true,
        });
        const highestUid = status.uidNext ? Number(status.uidNext) - 1 : 1;
        const startUid = Math.max(1, highestUid - 200); // look back 200 msgs
        const results: any[] = [];

        for await (const msg of client.fetch(
          { uid: `${startUid}:*` },
          { envelope: true, source: true, headers: true }
        )) {
          const subj = msg.envelope?.subject || "";
          if (subjectHint && !String(subj).includes(subjectHint)) continue;
          results.push({
            uid: msg.uid,
            envelope: msg.envelope,
            headers: msg.headers,
            source: msg.source, // raw rfc822
          });
          if (results.length >= limit) break;
        }
        return results;
      } finally {
        lock.release();
      }
    } finally {
      await client.logout();
    }
  }
}
