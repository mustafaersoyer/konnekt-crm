import amqplib, { type Channel, type ChannelModel } from "amqplib";
import pino from "pino";
import {
  RABBITMQ_EXCHANGES,
  RABBITMQ_QUEUES,
} from "@konnekt/config";
import { registerConsumer } from "./lib/consumer";
import { EmailJobHandler } from "./jobs/email.job";
import { WebhookJobHandler } from "./jobs/webhook.job";

const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  ...(process.env.NODE_ENV !== "production" && {
    transport: {
      target: "pino-pretty",
      options: { colorize: true, translateTime: "HH:MM:ss", ignore: "pid,hostname" },
    },
  }),
});

const DEAD_LETTER_EXCHANGE = "dlx.exchange";
const DEAD_LETTER_QUEUE = "dlq.queue";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

async function setupTopology(ch: Channel): Promise<void> {
  await ch.assertExchange(RABBITMQ_EXCHANGES.EVENTS, "topic", { durable: true });
  await ch.assertExchange(RABBITMQ_EXCHANGES.AUTOMATION, "topic", { durable: true });
  await ch.assertExchange(DEAD_LETTER_EXCHANGE, "fanout", { durable: true });

  await ch.assertQueue(DEAD_LETTER_QUEUE, { durable: true });
  await ch.bindQueue(DEAD_LETTER_QUEUE, DEAD_LETTER_EXCHANGE, "");

  const queueOptions = {
    durable: true,
    arguments: {
      "x-dead-letter-exchange": DEAD_LETTER_EXCHANGE,
    },
  };

  await ch.assertQueue(RABBITMQ_QUEUES.EMAIL, queueOptions);
  await ch.assertQueue(RABBITMQ_QUEUES.WEBHOOK, queueOptions);

  await ch.bindQueue(RABBITMQ_QUEUES.EMAIL, RABBITMQ_EXCHANGES.EVENTS, "email.#");
  await ch.bindQueue(RABBITMQ_QUEUES.EMAIL, RABBITMQ_EXCHANGES.AUTOMATION, "email.#");
  await ch.bindQueue(RABBITMQ_QUEUES.WEBHOOK, RABBITMQ_EXCHANGES.EVENTS, "webhook.#");
  await ch.bindQueue(RABBITMQ_QUEUES.WEBHOOK, RABBITMQ_EXCHANGES.AUTOMATION, "webhook.#");

  logger.info("RabbitMQ topology configured");
}

async function registerConsumers(ch: Channel): Promise<void> {
  await registerConsumer(ch, RABBITMQ_QUEUES.EMAIL, new EmailJobHandler(), {
    prefetch: 5,
  });
  await registerConsumer(ch, RABBITMQ_QUEUES.WEBHOOK, new WebhookJobHandler(), {
    prefetch: 10,
  });

  logger.info("All consumers registered");
}

async function start(): Promise<void> {
  const url = process.env.RABBITMQ_URL ?? "amqp://konnekt:konnekt@localhost:5672";

  logger.info("Konnekt Worker starting...");

  connection = await amqplib.connect(url);
  channel = await connection.createChannel();

  connection.on("error", (err) => {
    logger.error({ err: err.message }, "RabbitMQ connection error");
  });

  connection.on("close", () => {
    logger.warn("RabbitMQ connection closed");
  });

  logger.info("RabbitMQ connected");

  await setupTopology(channel);
  await registerConsumers(channel);

  logger.info("Konnekt Worker is ready and consuming messages");
}

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, "Shutting down worker...");

  try {
    if (channel) {
      await channel.close();
      channel = null;
    }
    if (connection) {
      await connection.close();
      connection = null;
    }
    logger.info("Worker shut down gracefully");
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : error },
      "Error during shutdown",
    );
  }

  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

start().catch((error) => {
  logger.fatal(
    { error: error instanceof Error ? error.message : error },
    "Worker failed to start",
  );
  process.exit(1);
});
