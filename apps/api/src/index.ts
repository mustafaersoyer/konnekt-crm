import { serve } from "@hono/node-server";
import { app } from "./app";
import { logger } from "./lib/logger";

const port = Number(process.env.PORT) || 4000;

serve({ fetch: app.fetch, port }, (info) => {
  logger.info(`Relate API running on http://localhost:${info.port}`);
});
