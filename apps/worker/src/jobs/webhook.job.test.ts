import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import type { ConsumeMessage } from "amqplib";

vi.mock("pino", () => ({
  default: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }),
}));

import { WebhookJobHandler } from "./webhook.job";

function makeMsg(retryCount: number): ConsumeMessage {
  return {
    content: Buffer.from("{}"),
    fields: {} as any,
    properties: {
      headers: retryCount > 0 ? { "x-death": [{ count: retryCount }] } : {},
    },
  } as ConsumeMessage;
}

const baseData = {
  webhookId: "wh-1",
  url: "https://example.com/hook",
  secret: "test-secret",
  event: "contact.created",
  payload: { id: "c-1", name: "John" },
};

describe("WebhookJobHandler", () => {
  let handler: WebhookJobHandler;
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", mockFetch);
    handler = new WebhookJobHandler();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends POST to webhook URL with correct headers", async () => {
    await handler.handle(baseData, makeMsg(0));

    expect(mockFetch).toHaveBeenCalledWith(
      baseData.url,
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          "X-Konnekt-Event": baseData.event,
        }),
      }),
    );
  });

  it("includes correct HMAC signature", async () => {
    await handler.handle(baseData, makeMsg(0));

    const callArgs = mockFetch.mock.calls[0];
    const body = callArgs[1].body as string;
    const sentSignature = callArgs[1].headers["X-Konnekt-Signature"];

    const expectedSignature = createHmac("sha256", baseData.secret)
      .update(body)
      .digest("hex");

    expect(sentSignature).toBe(expectedSignature);
  });

  it("handles timeout via AbortController", async () => {
    mockFetch.mockImplementationOnce(
      (_url: string, opts: { signal: AbortSignal }) => {
        return new Promise((_resolve, reject) => {
          opts.signal.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted.", "AbortError"));
          });
        });
      },
    );

    vi.useFakeTimers();

    const promise = handler.handle(baseData, makeMsg(0));
    await vi.advanceTimersByTimeAsync(10_000);

    await expect(promise).rejects.toThrow();

    vi.useRealTimers();
  });

  it("handles non-2xx response", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 500 });

    await expect(handler.handle(baseData, makeMsg(0))).rejects.toThrow(
      /Webhook returned HTTP 500/,
    );
  });

  it("handles network error", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError("fetch failed"));

    await expect(handler.handle(baseData, makeMsg(0))).rejects.toThrow(
      "fetch failed",
    );
  });

  it("throws after max retries so message goes to dead letter queue", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 502 });

    await expect(handler.handle(baseData, makeMsg(3))).rejects.toThrow(
      /Webhook returned HTTP 502/,
    );
  });
});
