"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
var ImapService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImapService = void 0;
const common_1 = require("@nestjs/common");
const imapflow_1 = require("imapflow");
let ImapService = ImapService_1 = class ImapService {
    constructor() {
        this.logger = new common_1.Logger(ImapService_1.name);
    }
    createClient() {
        const client = new imapflow_1.ImapFlow({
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
    async fetchRecentHeadersBySubject(subjectHint, limit = 25) {
        var _a, e_1, _b, _c;
        var _d;
        const client = this.createClient();
        await client.connect();
        try {
            await client.mailboxOpen("INBOX");
            const lock = await client.getMailboxLock("INBOX");
            try {
                const status = await client.status("INBOX", {
                    messages: true,
                    uidNext: true,
                });
                const highestUid = status.uidNext ? Number(status.uidNext) - 1 : 1;
                const startUid = Math.max(1, highestUid - 200);
                const results = [];
                try {
                    for (var _e = true, _f = __asyncValues(client.fetch({ uid: `${startUid}:*` }, { envelope: true, source: true, headers: true })), _g; _g = await _f.next(), _a = _g.done, !_a; _e = true) {
                        _c = _g.value;
                        _e = false;
                        const msg = _c;
                        const subj = ((_d = msg.envelope) === null || _d === void 0 ? void 0 : _d.subject) || "";
                        if (subjectHint && !String(subj).includes(subjectHint))
                            continue;
                        results.push({
                            uid: msg.uid,
                            envelope: msg.envelope,
                            headers: msg.headers,
                            source: msg.source,
                        });
                        if (results.length >= limit)
                            break;
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (!_e && !_a && (_b = _f.return)) await _b.call(_f);
                    }
                    finally { if (e_1) throw e_1.error; }
                }
                return results;
            }
            finally {
                lock.release();
            }
        }
        finally {
            await client.logout();
        }
    }
};
exports.ImapService = ImapService;
exports.ImapService = ImapService = ImapService_1 = __decorate([
    (0, common_1.Injectable)()
], ImapService);
//# sourceMappingURL=imap.service.js.map