import amqplib, { type Channel, type ChannelModel } from "amqplib";
import { logger } from "./logger";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

export async function connectRabbitMQ(): Promise<Channel> {
  if (channel) return channel;

  const url = process.env.RABBITMQ_URL ?? "amqp://relate:relate@localhost:5672";

  const conn = await amqplib.connect(url);
  const ch = await conn.createChannel();

  connection = conn;
  channel = ch;

  logger.info("RabbitMQ connected");
  return ch;
}

export async function publish(
  exchange: string,
  routingKey: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const ch = await connectRabbitMQ();
  await ch.assertExchange(exchange, "topic", { durable: true });
  ch.publish(exchange, routingKey, Buffer.from(JSON.stringify(payload)), {
    persistent: true,
    contentType: "application/json",
  });
  logger.debug({ exchange, routingKey }, "Message published");
}

export async function closeRabbitMQ(): Promise<void> {
  if (channel) {
    await channel.close();
    channel = null;
  }
  if (connection) {
    await connection.close();
    connection = null;
  }
}
