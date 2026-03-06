import pino from "pino";
import type { JobHandler } from "../lib/consumer";

const logger = pino({ name: "email-job" });

interface EmailJobData {
  workspaceId: string;
  to: string;
  subject: string;
  bodyHtml: string;
  bodyText?: string;
}

export class EmailJobHandler implements JobHandler<EmailJobData> {
  async handle(data: EmailJobData): Promise<void> {
    logger.info(
      { to: data.to, subject: data.subject, workspaceId: data.workspaceId },
      "Processing email job",
    );
    // SMTP sending will be implemented during email feature development
  }
}
