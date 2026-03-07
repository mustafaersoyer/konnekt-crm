import { serve } from "@hono/node-server";
import { getEnv } from "@konnekt/config";
import { app } from "./app";
import { logger } from "./lib/logger";
import { initInstrumentation } from "./lib/instrumentation";

const env = getEnv();
const port = env.PORT;

await initInstrumentation();

serve({ fetch: app.fetch, port }, (info) => {
  logger.info(`Konnekt API running on http://localhost:${info.port}`);
});
