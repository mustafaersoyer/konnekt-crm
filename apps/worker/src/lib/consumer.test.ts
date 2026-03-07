import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Channel, ConsumeMessage } from "amqplib";

vi.mock("pino", () => ({
  default: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }),
}));

import { registerConsumer, getRetryCount, type JobHandler } from "./consumer";

function makeChannel(): Channel {
  return {
    prefetch: vi.fn().mockResolvedValue(undefined),
    consume: vi.fn().mockResolvedValue({ consumerTag: "test" }),
    ack: vi.fn(),
    nack: vi.fn(),
  } as unknown as Channel;
}

function makeMsg(content: string, headers: Record<string, unknown> = {}): ConsumeMessage {
  return {
    content: Buffer.from(content),
    fields: {} as any,
    properties: {
      headers,
    },
  } as ConsumeMessage;
}

describe("getRetryCount", () => {
  it("returns 0 when no death headers", () => {
    const msg = makeMsg("{}", {});
    expect(getRetryCount(msg)).toBe(0);
  });

  it("returns count from x-death header", () => {
    const msg = makeMsg("{}", { "x-death": [{ count: 2 }] });
    expect(getRetryCount(msg)).toBe(2);
  });

  it("returns manual retry count from x-retry-count header", () => {
    const msg = makeMsg("{}", { "x-retry-count": 5 });
    expect(getRetryCount(msg)).toBe(5);
  });
});

describe("registerConsumer", () => {
  let channel: Channel;
  let handler: JobHandler<{ name: string }>;

  beforeEach(() => {
    vi.clearAllMocks();
    channel = makeChannel();
    handler = { handle: vi.fn().mockResolvedValue(undefined) };
  });

  it("registers consumer with correct queue and prefetch", async () => {
    await registerConsumer(channel, "test-queue", handler, { prefetch: 5 });

    expect(channel.prefetch).toHaveBeenCalledWith(5);
    expect(channel.consume).toHaveBeenCalledWith(
      "test-queue",
      expect.any(Function),
    );
  });

  it("defaults prefetch to 1", async () => {
    await registerConsumer(channel, "test-queue", handler);

    expect(channel.prefetch).toHaveBeenCalledWith(1);
  });

  it("parses message and delegates to handler, then acks", async () => {
    await registerConsumer(channel, "test-queue", handler);

    const consumeCallback = vi.mocked(channel.consume).mock.calls[0][1]!;
    const msg = makeMsg(JSON.stringify({ name: "test" }));

    await consumeCallback(msg);

    expect(handler.handle).toHaveBeenCalledWith({ name: "test" }, msg);
    expect(channel.ack).toHaveBeenCalledWith(msg);
  });

  it("nacks message when handler throws", async () => {
    vi.mocked(handler.handle).mockRejectedValueOnce(new Error("fail"));

    await registerConsumer(channel, "test-queue", handler);

    const consumeCallback = vi.mocked(channel.consume).mock.calls[0][1]!;
    const msg = makeMsg(JSON.stringify({ name: "test" }));

    await consumeCallback(msg);

    expect(channel.nack).toHaveBeenCalledWith(msg, false, false);
    expect(channel.ack).not.toHaveBeenCalled();
  });

  it("nacks on invalid JSON message", async () => {
    await registerConsumer(channel, "test-queue", handler);

    const consumeCallback = vi.mocked(channel.consume).mock.calls[0][1]!;
    const msg = makeMsg("not-valid-json");

    await consumeCallback(msg);

    expect(channel.nack).toHaveBeenCalledWith(msg, false, false);
    expect(channel.ack).not.toHaveBeenCalled();
  });

  it("ignores null messages", async () => {
    await registerConsumer(channel, "test-queue", handler);

    const consumeCallback = vi.mocked(channel.consume).mock.calls[0][1]!;

    await consumeCallback(null as any);

    expect(handler.handle).not.toHaveBeenCalled();
    expect(channel.ack).not.toHaveBeenCalled();
    expect(channel.nack).not.toHaveBeenCalled();
  });
});
