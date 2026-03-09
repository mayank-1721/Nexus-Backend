import { env } from "node:process";
import nodemailer, { Transporter, SendMailOptions } from "nodemailer";

export type MailOptions = SendMailOptions;

class MailService {
  private static instance: MailService;
  private readonly transporter: Transporter;

  private constructor() {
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

  public async initialize(): Promise<void> {
    try {
      await this.transporter.verify();
      console.log("Mail transporter connected successfully");
    } catch (err) {
      console.error("Mail transporter connection error:", err);
    }
  }

  public static getInstance(): MailService {
    if (!MailService.instance) {
      MailService.instance = new MailService();
    }
    return MailService.instance;
  }

  public async sendMail(options: MailOptions): Promise<void> {
    try {
      const info = await this.transporter.sendMail({
        from: env.MAIL_FROM,
        ...options,
      });
      console.log(`Message sent: ${info.messageId}`);
    } catch (error) {
      console.error("Error sending email:", (error as Error).stack);
    }
  }
}

export default MailService;
