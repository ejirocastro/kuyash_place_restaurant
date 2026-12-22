import "server-only";
import { UpstreamError } from "@/server/core/errors";
import type { EmailMessage, EmailSender } from "@/server/modules/notifications/email-sender";

interface ResendSettings {
  apiKey: string;
  apiUrl: string;
  /** e.g. "Kuyash Place <hello@kuyashplace.com>", on a domain verified in Resend */
  from: string;
}

export class ResendEmailSender implements EmailSender {
  readonly enabled = true;

  constructor(private readonly settings: ResendSettings) {}

  async send(message: EmailMessage): Promise<void> {
    const response = await fetch(`${this.settings.apiUrl}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.settings.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: this.settings.from, to: [message.to], subject: message.subject, html: message.html, text: message.text }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    }).catch(() => null);
    if (!response?.ok) {
      console.error("Resend request failed", response?.status, await response?.text().catch(() => ""));
      throw new UpstreamError("We couldn't send the email just now. Please try again in a few minutes.");
    }
  }
}

/** Development only: prints emails in the terminal instead of sending them */
export class ConsoleEmailSender implements EmailSender {
  readonly enabled = true;

  async send(message: EmailMessage): Promise<void> {
    console.info(`\n── Email (not sent: no RESEND_API_KEY) ──\nTo: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n────────────\n`);
  }
}

/** Production without an email service: features that need email say they're unavailable */
export class DisabledEmailSender implements EmailSender {
  readonly enabled = false;

  async send(): Promise<void> {
    throw new Error("No email service is set up (RESEND_API_KEY and EMAIL_FROM)");
  }
}
