import nodemailer from "nodemailer";
import type { EmailClient } from "./email";
import type { SmtpConfig } from "../../config";
import type { Logger } from "../../utils/logger";

export class SmtpEmailClient implements EmailClient {
  private transporter: nodemailer.Transporter;
  private fromEmail: string;
  private logger: Logger;

  constructor(smtpConfig: SmtpConfig, logger: Logger) {
    this.logger = logger;
    if (!smtpConfig.host || !smtpConfig.port || !smtpConfig.user || !smtpConfig.pass || !smtpConfig.from) {
      this.logger.error("SMTP configuration is incomplete. Please check your .env file.");
      throw new Error("SMTP configuration is incomplete. Please check your .env file.");
    }

    this.transporter = nodemailer.createTransport({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: smtpConfig.port === 465, // true for 465, false for other ports
      auth: {
        user: smtpConfig.user,
        pass: smtpConfig.pass,
      },
    });
    this.fromEmail = smtpConfig.from;
    this.logger.info("SMTP Email Client initialized");
  }

  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.fromEmail,
        to: to,
        subject: subject,
        html: body, // Assuming body is HTML, can be text as well
      });
      this.logger.info(`Email sent to ${to} with subject "${subject}"`);
    } catch (error: any) {
      this.logger.error(`Failed to send email to ${to}:`, error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}
