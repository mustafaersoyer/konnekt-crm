import type { MiddlewareHandler } from "hono";
import { RATE_LIMIT } from "@relate/config";
import { AppError } from "../lib/errors";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * In-memory rate limiter for development.
 * Tracks requests per IP + path prefix.
 * Production should use Redis sliding window via the redis lib.
 */
const store = new Map<string, RateLimitEntry>();

export function rateLimit(
  options: { windowMs?: number; max?: number; keyPrefix?: string } = {},
): MiddlewareHandler {
  const windowMs = options.windowMs ?? RATE_LIMIT.WINDOW_MS;
  const max = options.max ?? RATE_LIMIT.MAX_REQUESTS;
  const keyPrefix = options.keyPrefix ?? "default";

  return async (c, next) => {
    const ip =
      c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
      c.req.header("x-real-ip") ??
      "unknown";
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();

    const entry = store.get(key);

    if (!entry || now > entry.resetAt) {
      store.set(key, { count: 1, resetAt: now + windowMs });
    } else {
      entry.count++;
      if (entry.count > max) {
        c.header("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
        throw new AppError(429, "Too many requests", "rate-limit-exceeded");
      }
    }

    await next();
  };
}
