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
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailController = void 0;
const common_1 = require("@nestjs/common");
const email_service_1 = require("./email.service");
let EmailController = class EmailController {
    constructor(emailService) {
        this.emailService = emailService;
    }
    health() {
        return { ok: true, ts: new Date().toISOString() };
    }
    config() {
        return {
            emailAddress: process.env.PUBLIC_TEST_EMAIL_ADDRESS ||
                "your-test-mailbox@example.com",
            subjectHint: process.env.PUBLIC_SUBJECT_HINT || "LG-TEST-EMAIL",
        };
    }
    async sync(subject) {
        const hint = subject || process.env.PUBLIC_SUBJECT_HINT || "";
        const result = await this.emailService.sync(hint);
        return { count: result.length, items: result };
    }
    async list() {
        return await this.emailService.list();
    }
    async get(id) {
        return await this.emailService.get(id);
    }
    async scanCustom(body) {
        const { host, port, secure, user, pass, subjectHint } = body;
        const result = await this.emailService.scanCustom({ host, port, secure, user, pass }, subjectHint);
        return { count: result.length, items: result };
    }
};
exports.EmailController = EmailController;
__decorate([
    (0, common_1.Get)("health"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], EmailController.prototype, "health", null);
__decorate([
    (0, common_1.Get)("config"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], EmailController.prototype, "config", null);
__decorate([
    (0, common_1.Post)("emails/sync"),
    __param(0, (0, common_1.Query)("subject")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "sync", null);
__decorate([
    (0, common_1.Get)("emails"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "list", null);
__decorate([
    (0, common_1.Get)("emails/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "get", null);
__decorate([
    (0, common_1.Post)("emails/scan"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "scanCustom", null);
exports.EmailController = EmailController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [email_service_1.EmailService])
], EmailController);
//# sourceMappingURL=email.controller.js.map