import type { MiddlewareHandler } from "hono";
import { RATE_LIMIT } from "@konnekt/config";
import { AppError } from "../lib/errors";
import { getRedis } from "../lib/redis";
import { logger } from "../lib/logger";

export function rateLimit(
  options: { windowMs?: number; max?: number; keyPrefix?: string } = {},
): MiddlewareHandler {
  const windowMs = options.windowMs ?? RATE_LIMIT.WINDOW_MS;
  const max = options.max ?? RATE_LIMIT.MAX_REQUESTS;
  const keyPrefix = options.keyPrefix ?? "default";
  const windowSeconds = Math.ceil(windowMs / 1000);

  return async (c, next) => {
    const ip =
      c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
      c.req.header("x-real-ip") ??
      "unknown";
    const key = `konnekt:ratelimit:${keyPrefix}:${ip}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    let current: number;
    let resetAt: number;

    try {
      const redis = getRedis();

      const results = await redis
        .multi()
        .zremrangebyscore(key, 0, windowStart)
        .zadd(key, now, `${now}:${Math.random().toString(36).slice(2, 8)}`)
        .zcard(key)
        .pexpire(key, windowMs)
        .exec();

      if (!results) {
        await next();
        return;
      }

      current = (results[2]?.[1] as number) ?? 0;
      resetAt = now + windowMs;
    } catch (err) {
      logger.warn({ err, key }, "Redis rate-limit unavailable, rejecting request");
      throw new AppError(503, "Service temporarily unavailable", "service-unavailable");
    }

    c.header("X-RateLimit-Limit", String(max));
    c.header("X-RateLimit-Remaining", String(Math.max(0, max - current)));
    c.header("X-RateLimit-Reset", String(Math.ceil(resetAt / 1000)));

    if (current > max) {
      c.header("Retry-After", String(windowSeconds));
      throw new AppError(429, "Too many requests", "rate-limit-exceeded");
    }

    await next();
  };
}
