import { ImapFlow } from "imapflow";
export declare class ImapService {
    private readonly logger;
    createClient(): ImapFlow;
    fetchRecentHeadersBySubject(subjectHint: string, limit?: number): Promise<any[]>;
}
