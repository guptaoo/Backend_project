import { EmailService } from "./email.service";
export declare class EmailController {
    private readonly emailService;
    constructor(emailService: EmailService);
    health(): {
        ok: boolean;
        ts: string;
    };
    config(): {
        emailAddress: string;
        subjectHint: string;
    };
    sync(subject?: string): Promise<{
        count: number;
        items: any[];
    }>;
    list(): Promise<(import("mongoose").FlattenMaps<import("mongoose").Document<unknown, {}, import("./email.schema").EmailLog, {}, {}> & import("./email.schema").EmailLog & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    get(id: string): Promise<import("mongoose").FlattenMaps<import("mongoose").Document<unknown, {}, import("./email.schema").EmailLog, {}, {}> & import("./email.schema").EmailLog & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    scanCustom(body: any): Promise<{
        count: number;
        items: any[];
    }>;
}
