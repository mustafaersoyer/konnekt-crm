import type { Channel, ConsumeMessage } from "amqplib";
import pino from "pino";

const logger = pino({ name: "consumer" });

export interface JobHandler<T = unknown> {
  handle(data: T, msg: ConsumeMessage): Promise<void>;
}

export function getRetryCount(msg: ConsumeMessage): number {
  const deaths = msg.properties.headers?.["x-death"] as
    | Array<{ count: number }>
    | undefined;
  if (deaths && deaths.length > 0) {
    const first = deaths[0];
    return first?.count ?? 0;
  }
  const manual = msg.properties.headers?.["x-retry-count"];
  return typeof manual === "number" ? manual : 0;
}

export async function registerConsumer<T>(
  channel: Channel,
  queue: string,
  handler: JobHandler<T>,
  options: { prefetch?: number } = {},
): Promise<void> {
  await channel.prefetch(options.prefetch ?? 1);

  await channel.consume(queue, async (msg: ConsumeMessage | null) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString()) as T;
      await handler.handle(data, msg);
      channel.ack(msg);
    } catch (error) {
      logger.error(
        { queue, error: error instanceof Error ? error.message : error },
        "Consumer handler failed, nacking to dead letter queue",
      );
      channel.nack(msg, false, false);
    }
  });

  logger.info({ queue }, "Consumer registered");
}
