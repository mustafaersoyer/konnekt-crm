import { logger } from "./logger";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SentryModule = any;

let _sentry: SentryModule = null;

async function getSentry(): Promise<SentryModule> {
  if (_sentry) return _sentry;
  if (!process.env.SENTRY_DSN) return null;

  try {
    _sentry = await import("@sentry/node" as string);
    return _sentry;
  } catch {
    return null;
  }
}

export async function initInstrumentation(): Promise<void> {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  const Sentry = await getSentry();
  if (!Sentry) return;

  try {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV ?? "development",
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
    });
    logger.info("Sentry instrumentation initialized");
  } catch {
    // Sentry init failed — skip silently
  }
}

export async function captureError(
  error: Error,
  context?: Record<string, unknown>,
): Promise<void> {
  const Sentry = await getSentry();
  if (!Sentry) return;

  try {
    if (context) {
      Sentry.withScope((scope: SentryModule) => {
        for (const [key, value] of Object.entries(context!)) {
          scope.setExtra(key, value);
        }
        Sentry.captureException(error);
      });
    } else {
      Sentry.captureException(error);
    }
  } catch {
    // Sentry capture failed — skip silently
  }
}
