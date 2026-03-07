import type { Context } from "hono";
import { AppError } from "../lib/errors";
import { logger } from "../lib/logger";
import { captureError } from "../lib/instrumentation";

export function handleError(err: Error, c: Context) {
  const requestId = c.get("requestId") as string | undefined;

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err, requestId }, err.message);
      captureError(err, {
        requestId,
        method: c.req.method,
        url: c.req.url,
      });
    } else {
      logger.warn({ requestId, status: err.statusCode }, err.message);
    }

    return c.json(
      {
        type: err.type,
        title: err.name,
        status: err.statusCode,
        detail: err.message,
        ...(requestId && { requestId }),
      },
      { status: err.statusCode as 400 },
    );
  }

  logger.error({ err, requestId }, "Unhandled error");
  captureError(err, {
    requestId,
    method: c.req.method,
    url: c.req.url,
  });

  return c.json(
    {
      type: "internal-error",
      title: "Internal Server Error",
      status: 500,
      detail:
        process.env.NODE_ENV === "production"
          ? "An unexpected error occurred"
          : err.message,
      ...(requestId && { requestId }),
    },
    { status: 500 },
  );
}
