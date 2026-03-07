import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import pino from "pino";
import type { ConsumeMessage } from "amqplib";
import { type JobHandler, getRetryCount } from "../lib/consumer";

const logger = pino({ name: "email-job" });

const MAX_RETRIES = 3;

interface EmailJobData {
  workspaceId: string;
  to: string;
  subject: string;
  bodyHtml: string;
  bodyText?: string;
}

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST ?? "localhost";
  const port = Number(process.env.SMTP_PORT) || 1025;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    ...(user && pass ? { auth: { user, pass } } : {}),
  });

  logger.info({ host, port }, "SMTP transporter created");
  return transporter;
}

export class EmailJobHandler implements JobHandler<EmailJobData> {
  async handle(data: EmailJobData, msg: ConsumeMessage): Promise<void> {
    const retryCount = getRetryCount(msg);
    const from = process.env.SMTP_FROM ?? "noreply@konnekt.dev";

    logger.info(
      { to: data.to, subject: data.subject, workspaceId: data.workspaceId, retryCount },
      "Processing email job",
    );

    try {
      const transport = getTransporter();
      await transport.sendMail({
        from,
        to: data.to,
        subject: data.subject,
        html: data.bodyHtml,
        ...(data.bodyText ? { text: data.bodyText } : {}),
      });

      logger.info(
        { to: data.to, subject: data.subject },
        "Email sent successfully",
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);

      if (retryCount >= MAX_RETRIES) {
        logger.error(
          { to: data.to, subject: data.subject, retryCount, error: errorMessage },
          "Email delivery permanently failed, sending to dead letter queue",
        );
        throw error;
      }

      logger.warn(
        { to: data.to, subject: data.subject, retryCount, error: errorMessage },
        "Email delivery failed, will be retried via dead letter mechanism",
      );
      throw error;
    }
  }
}
