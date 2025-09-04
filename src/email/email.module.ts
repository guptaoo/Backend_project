import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EmailController } from './email.controller';
import { EmailService } from './email.service';
import { EmailLog, EmailLogSchema } from './email.schema';
import { ImapService } from './imap.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: EmailLog.name, schema: EmailLogSchema }]),
  ],
  controllers: [EmailController],
  providers: [EmailService, ImapService],
})
export class EmailModule {}
