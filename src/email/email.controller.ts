import { Body, Controller, Get, Post, Param, Query } from "@nestjs/common";
import { EmailService } from "./email.service";

@Controller()
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Get("health")
  health() {
    return { ok: true, ts: new Date().toISOString() };
  }

  @Get("config")
  config() {
    return {
      emailAddress:
        process.env.PUBLIC_TEST_EMAIL_ADDRESS ||
        "your-test-mailbox@example.com",
      subjectHint: process.env.PUBLIC_SUBJECT_HINT || "LG-TEST-EMAIL",
    };
  }

  @Post("emails/sync")
  async sync(@Query("subject") subject?: string) {
    const hint = subject || process.env.PUBLIC_SUBJECT_HINT || "";
    const result = await this.emailService.sync(hint);
    return { count: result.length, items: result };
  }

  @Get("emails")
  async list() {
    return await this.emailService.list();
  }

  @Get("emails/:id")
  async get(@Param("id") id: string) {
    return await this.emailService.get(id);
  }

  // NEW: custom scan via user-provided IMAP config + subject
  @Post("emails/scan")
  async scanCustom(@Body() body: any) {
    const { host, port, secure, user, pass, subjectHint } = body;
    const result = await this.emailService.scanCustom(
      { host, port, secure, user, pass },
      subjectHint
    );
    return { count: result.length, items: result };
  }
}
