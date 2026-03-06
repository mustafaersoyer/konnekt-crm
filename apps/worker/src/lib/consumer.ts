import type { Channel, ConsumeMessage } from "amqplib";

export interface JobHandler<T = unknown> {
  handle(data: T): Promise<void>;
}

export async function registerConsumer<T>(
  channel: Channel,
  queue: string,
  handler: JobHandler<T>,
  options: { prefetch?: number } = {},
): Promise<void> {
  await channel.assertQueue(queue, { durable: true });
  await channel.prefetch(options.prefetch ?? 1);

  await channel.consume(queue, async (msg: ConsumeMessage | null) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString()) as T;
      await handler.handle(data);
      channel.ack(msg);
    } catch {
      channel.nack(msg, false, false);
    }
  });
}
