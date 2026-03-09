import { env } from "node:process";
import nodemailer from "nodemailer";
class MailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: env.HOST_NAME,
            port: Number(env.HOST_PORT_NUMBER),
            secure: Number(env.HOST_PORT_NUMBER) === 465,
            auth: {
                user: env.MAIL_USERNAME,
                pass: env.MAIL_PASSWORD,
            },
        });
    }
    async initialize() {
        try {
            await this.transporter.verify();
            console.log("Mail transporter connected successfully");
        }
        catch (err) {
            console.error("Mail transporter connection error:", err);
        }
    }
    static getInstance() {
        if (!MailService.instance) {
            MailService.instance = new MailService();
        }
        return MailService.instance;
    }
    async sendMail(options) {
        try {
            const info = await this.transporter.sendMail(Object.assign({ from: env.MAIL_FROM }, options));
            console.log(`Message sent: ${info.messageId}`);
        }
        catch (error) {
            console.error("Error sending email:", error.stack);
        }
    }
}
export default MailService;
