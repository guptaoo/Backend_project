import { HydratedDocument } from 'mongoose';
export type EmailLogDocument = HydratedDocument<EmailLog>;
export declare class EmailLog {
    subject: string;
    from: string;
    date: Date;
    messageId: string;
    rawHeaders: any;
    receivingChain: string[];
    espType: string;
}
export declare const EmailLogSchema: import("mongoose").Schema<EmailLog, import("mongoose").Model<EmailLog, any, any, any, import("mongoose").Document<unknown, any, EmailLog, any, {}> & EmailLog & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, EmailLog, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<EmailLog>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<EmailLog> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
