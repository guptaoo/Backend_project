import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EmailLogDocument = HydratedDocument<EmailLog>;

@Schema({ timestamps: true })
export class EmailLog {
  @Prop() subject: string;
  @Prop() from: string;
  @Prop() date: Date;
  @Prop() messageId: string;

  @Prop({ type: Object }) rawHeaders: any;
  @Prop({ type: [String] }) receivingChain: string[];
  @Prop() espType: string;
}

export const EmailLogSchema = SchemaFactory.createForClass(EmailLog);
