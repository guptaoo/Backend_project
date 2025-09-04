"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const mailparser_1 = require("mailparser");
const email_schema_1 = require("./email.schema");
const imap_service_1 = require("./imap.service");
const esp_detector_1 = require("./esp-detector");
const imapflow_1 = require("imapflow");
let EmailService = class EmailService {
    constructor(emailModel, imap) {
        this.emailModel = emailModel;
        this.imap = imap;
    }
    async list() {
        return this.emailModel.find().sort({ createdAt: -1 }).limit(50).lean();
    }
    async get(id) {
        return this.emailModel.findById(id).lean();
    }
    async sync(subjectHint) {
        var _a, _b, _c, _d;
        const msgs = await this.imap.fetchRecentHeadersBySubject(subjectHint, 10);
        const saved = [];
        for (const m of msgs) {
            const parsed = await (0, mailparser_1.simpleParser)(m.source);
            const headersObj = {};
            parsed.headerLines.forEach((h) => {
                if (!headersObj[h.key])
                    headersObj[h.key] = [];
                headersObj[h.key].push(h.line.replace(/^.*?:\s*/i, ""));
            });
            const receivedList = (headersObj["received"] || []).slice().reverse();
            const espType = (0, esp_detector_1.detectEsp)(headersObj);
            const doc = await this.emailModel.create({
                subject: parsed.subject || ((_a = m.envelope) === null || _a === void 0 ? void 0 : _a.subject) || "",
                from: ((_b = parsed.from) === null || _b === void 0 ? void 0 : _b.text) ||
                    ((_d = (_c = m.envelope) === null || _c === void 0 ? void 0 : _c.from) === null || _d === void 0 ? void 0 : _d.map((x) => `${x.name} <${x.address}>`).join(", ")) ||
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
    async scanCustom(imapConfig, subjectHint) {
        var _a, e_1, _b, _c;
        var _d, _e, _f, _g, _h;
        const client = new imapflow_1.ImapFlow({
            host: imapConfig.host,
            port: Number(imapConfig.port || 993),
            secure: imapConfig.secure !== false,
            auth: { user: imapConfig.user, pass: imapConfig.pass },
        });
        await client.connect();
        try {
            await client.mailboxOpen("INBOX");
            const msgs = [];
            const status = await client.status("INBOX", {
                messages: true,
                uidNext: true,
            });
            const highestUid = status.uidNext ? Number(status.uidNext) - 1 : 1;
            const startUid = Math.max(1, highestUid - 200);
            try {
                for (var _j = true, _k = __asyncValues(client.fetch({ uid: `${startUid}:*` }, { envelope: true, source: true, headers: true })), _l; _l = await _k.next(), _a = _l.done, !_a; _j = true) {
                    _c = _l.value;
                    _j = false;
                    const msg = _c;
                    const subj = ((_d = msg.envelope) === null || _d === void 0 ? void 0 : _d.subject) || "";
                    if (subjectHint && !String(subj).includes(subjectHint))
                        continue;
                    const parsed = await (0, mailparser_1.simpleParser)(msg.source);
                    const headersObj = {};
                    parsed.headerLines.forEach((h) => {
                        if (!headersObj[h.key])
                            headersObj[h.key] = [];
                        headersObj[h.key].push(h.line.replace(/^.*?:\s*/i, ""));
                    });
                    const receivedList = (headersObj["received"] || []).slice().reverse();
                    const espType = (0, esp_detector_1.detectEsp)(headersObj);
                    msgs.push({
                        subject: parsed.subject || subj,
                        from: ((_e = parsed.from) === null || _e === void 0 ? void 0 : _e.text) ||
                            ((_g = (_f = msg.envelope) === null || _f === void 0 ? void 0 : _f.from) === null || _g === void 0 ? void 0 : _g.map((x) => `${x.name} <${x.address}>`).join(", ")),
                        date: parsed.date || ((_h = msg.envelope) === null || _h === void 0 ? void 0 : _h.date),
                        receivingChain: receivedList,
                        espType,
                    });
                }
            }
            catch (e_1_1) { e_1 = { error: e_1_1 }; }
            finally {
                try {
                    if (!_j && !_a && (_b = _k.return)) await _b.call(_k);
                }
                finally { if (e_1) throw e_1.error; }
            }
            return msgs;
        }
        finally {
            await client.logout();
        }
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(email_schema_1.EmailLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        imap_service_1.ImapService])
], EmailService);
//# sourceMappingURL=email.service.js.map