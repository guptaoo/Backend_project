"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectEsp = detectEsp;
function detectEsp(headers) {
    const hdr = normalize(headers);
    const received = (hdr['received'] || []).join(' ').toLowerCase();
    const msgId = String(hdr['message-id'] || '').toLowerCase();
    const xMailer = String(hdr['x-mailer'] || '').toLowerCase();
    const dkim = String(hdr['dkim-signature'] || '').toLowerCase();
    const patterns = [
        { name: 'Amazon SES', rx: /(amazonses\.com|email-amazon\.com|ses-\w+-\d+)/ },
        { name: 'SendGrid', rx: /(sendgrid\.net|sendgrid\.com|x-sg-eid|x-sg-id)/ },
        { name: 'Mailgun', rx: /(mailgun\.org|mailgun\.com|x-mailgun)/ },
        { name: 'Gmail', rx: /(google\.com|gmail\.com|mail\.gmail\.com)/ },
        { name: 'Outlook (Microsoft 365)', rx: /(outlook\.com|protection\.outlook\.com|mimecast|mail\.eop\.outlook\.com)/ },
        { name: 'Zoho Mail', rx: /(zoho\.com|zoho\.in|zohomail)/ },
        { name: 'Postmark', rx: /(postmarkapp\.com|x-pm-metadata|x-pm-message-id)/ },
        { name: 'SparkPost', rx: /(sparkpost|spmta)/ },
        { name: 'Brevo (Sendinblue)', rx: /(sendinblue|brevo)/ },
    ];
    for (const p of patterns) {
        if (p.rx.test(received) || p.rx.test(msgId) || p.rx.test(xMailer) || p.rx.test(dkim)) {
            return p.name;
        }
    }
    return 'Unknown';
}
function normalize(headers) {
    const obj = {};
    if (!headers)
        return obj;
    for (const [k, v] of Object.entries(headers)) {
        obj[String(k).toLowerCase()] = Array.isArray(v) ? v : [v];
    }
    return obj;
}
//# sourceMappingURL=esp-detector.js.map