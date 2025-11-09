import type { EmailClient } from "./email";
import { SmtpEmailClient } from "./smtp";
import config from "../../config";
import type { Logger } from "../../utils/logger";

export function createEmailClient(logger: Logger): EmailClient {
  // Currently only SMTP is implemented.
  // In the future, this can be expanded to support other email services like SendGrid.
  // For now, it will always return the SmtpEmailClient.
  switch (config.email.type) {
    case "smtp":
      return new SmtpEmailClient(config.email.smtp, logger);
    // case "sendgrid":
    //   return new SendGridEmailClient(); // Future implementation
    default:
      logger.warn(
        `Unknown email client type: ${config.email.type}. Falling back to SMTP client.`,
      );
      return new SmtpEmailClient(config.email.smtp, logger);
  }
}
