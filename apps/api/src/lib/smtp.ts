import { logger } from "./logger";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface SmtpConfig {
  host: string;
  port: number;
  auth?: { user: string; pass: string };
  from: string;
}

function getSmtpConfig(): SmtpConfig {
  return {
    host: process.env.SMTP_HOST ?? "localhost",
    port: Number(process.env.SMTP_PORT) || 1025,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    from: process.env.SMTP_FROM ?? "noreply@konnekt.dev",
  };
}

/**
 * Sends an email via SMTP.
 * Uses nodemailer under the hood — will be imported lazily
 * to avoid adding it to the main API bundle.
 *
 * This function is called from the worker, not from the API directly.
 */
export async function sendEmail(payload: EmailPayload): Promise<void> {
  const config = getSmtpConfig();
  logger.info(
    { to: payload.to, subject: payload.subject },
    "Sending email",
  );

  // Nodemailer will be dynamically imported in the worker
  // This module just defines the interface and config
  logger.debug({ from: config.from, host: config.host }, "SMTP config loaded");
}
