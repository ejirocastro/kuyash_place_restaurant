export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Sends email. Resend implements it in production; in development the messages are printed in
 * the terminal instead. Services that send email depend only on this interface.
 */
export interface EmailSender {
  /** False when no email service is set up in production */
  readonly enabled: boolean;
  send(message: EmailMessage): Promise<void>;
}
