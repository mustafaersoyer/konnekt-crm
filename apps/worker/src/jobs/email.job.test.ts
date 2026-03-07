import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ConsumeMessage } from "amqplib";

vi.mock("nodemailer", () => {
  const sendMail = vi.fn().mockResolvedValue({ messageId: "test-id" });
  return {
    default: {
      createTransport: vi.fn(() => ({ sendMail })),
    },
  };
});

vi.mock("pino", () => ({
  default: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }),
}));

import nodemailer from "nodemailer";
import { EmailJobHandler } from "./email.job";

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
  workspaceId: "ws-1",
  to: "user@example.com",
  subject: "Test Subject",
  bodyHtml: "<p>Hello</p>",
};

describe("EmailJobHandler", () => {
  let handler: EmailJobHandler;
  let mockSendMail: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    handler = new EmailJobHandler();
    const transport = nodemailer.createTransport({} as any);
    mockSendMail = transport.sendMail as ReturnType<typeof vi.fn>;
  });

  it("sends email with correct to, subject, and body", async () => {
    await handler.handle(baseData, makeMsg(0));

    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: baseData.to,
        subject: baseData.subject,
        html: baseData.bodyHtml,
      }),
    );
  });

  it("throws on SMTP error", async () => {
    mockSendMail.mockRejectedValueOnce(new Error("SMTP connection refused"));

    await expect(handler.handle(baseData, makeMsg(0))).rejects.toThrow(
      "SMTP connection refused",
    );
  });

  it("rejects after max retries (3)", async () => {
    mockSendMail.mockRejectedValueOnce(new Error("Permanent failure"));

    await expect(handler.handle(baseData, makeMsg(3))).rejects.toThrow(
      "Permanent failure",
    );
  });

  it("throws on retry below max so dead letter mechanism retries", async () => {
    mockSendMail.mockRejectedValueOnce(new Error("Transient error"));

    await expect(handler.handle(baseData, makeMsg(1))).rejects.toThrow(
      "Transient error",
    );
  });

  it("includes bodyText when provided", async () => {
    const data = { ...baseData, bodyText: "Hello plain" };

    await handler.handle(data, makeMsg(0));

    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        text: "Hello plain",
      }),
    );
  });
});
