import { Model } from "mongoose";
import { EmailLog, EmailLogDocument } from "./email.schema";
import { ImapService } from "./imap.service";
export declare class EmailService {
    private emailModel;
    private readonly imap;
    constructor(emailModel: Model<EmailLogDocument>, imap: ImapService);
    list(): Promise<(import("mongoose").FlattenMaps<import("mongoose").Document<unknown, {}, EmailLog, {}, {}> & EmailLog & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    get(id: string): Promise<import("mongoose").FlattenMaps<import("mongoose").Document<unknown, {}, EmailLog, {}, {}> & EmailLog & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    sync(subjectHint: string): Promise<any[]>;
    scanCustom(imapConfig: any, subjectHint: string): Promise<any[]>;
}
