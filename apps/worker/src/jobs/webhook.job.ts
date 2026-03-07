import { createHmac, randomUUID } from "node:crypto";
import pino from "pino";
import type { ConsumeMessage } from "amqplib";
import { type JobHandler, getRetryCount } from "../lib/consumer";

const logger = pino({ name: "webhook-job" });

const MAX_RETRIES = 3;
const TIMEOUT_MS = 10_000;

interface WebhookJobData {
  webhookId: string;
  url: string;
  secret: string;
  event: string;
  payload: Record<string, unknown>;
}

function signPayload(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}

export class WebhookJobHandler implements JobHandler<WebhookJobData> {
  async handle(data: WebhookJobData, msg: ConsumeMessage): Promise<void> {
    const retryCount = getRetryCount(msg);
    const deliveryId = randomUUID();

    logger.info(
      { webhookId: data.webhookId, url: data.url, event: data.event, retryCount, deliveryId },
      "Processing webhook delivery",
    );

    const body = JSON.stringify({
      event: data.event,
      data: data.payload,
      timestamp: new Date().toISOString(),
    });

    const signature = signPayload(data.secret, body);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      let response: Response;
      try {
        response = await fetch(data.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Konnekt-Event": data.event,
            "X-Konnekt-Signature": signature,
            "X-Konnekt-Delivery": deliveryId,
          },
          body,
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      if (!response.ok) {
        throw new WebhookDeliveryError(
          `Webhook returned HTTP ${response.status}`,
          response.status,
        );
      }

      logger.info(
        { webhookId: data.webhookId, deliveryId, status: response.status },
        "Webhook delivered successfully",
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);

      if (retryCount >= MAX_RETRIES) {
        logger.error(
          {
            webhookId: data.webhookId,
            url: data.url,
            deliveryId,
            retryCount,
            error: errorMessage,
          },
          "Webhook delivery permanently failed, sending to dead letter queue",
        );
        throw error;
      }

      logger.warn(
        {
          webhookId: data.webhookId,
          url: data.url,
          deliveryId,
          retryCount,
          error: errorMessage,
        },
        "Webhook delivery failed, will be retried via dead letter mechanism",
      );
      throw error;
    }
  }
}

class WebhookDeliveryError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "WebhookDeliveryError";
  }
}
