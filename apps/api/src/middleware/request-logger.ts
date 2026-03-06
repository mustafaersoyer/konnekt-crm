import type { MiddlewareHandler } from "hono";
import { logger } from "../lib/logger";

export const requestLogger: MiddlewareHandler = async (c, next) => {
  const requestId = crypto.randomUUID();
  c.set("requestId", requestId);
  c.header("X-Request-Id", requestId);

  const start = Date.now();

  await next();

  const duration = Date.now() - start;
  const { method } = c.req;
  const path = c.req.path;
  const status = c.res.status;

  logger.info({ requestId, method, path, status, duration }, "request");
};
