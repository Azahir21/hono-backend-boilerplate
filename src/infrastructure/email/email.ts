export interface EmailClient {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
}
