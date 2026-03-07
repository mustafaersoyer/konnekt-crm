import { OpenAPIHono } from "@hono/zod-openapi";
import { stream } from "hono/streaming";
import { requireAuth } from "../../middleware/auth";
import { logger } from "../../lib/logger";

type SSEWriter = WritableStreamDefaultWriter<Uint8Array>;

const workspaceConnections = new Map<string, Set<SSEWriter>>();

const HEARTBEAT_INTERVAL_MS = 30_000;

export function broadcastEvent(
  workspaceId: string,
  event: string,
  data: unknown,
): void {
  const connections = workspaceConnections.get(workspaceId);
  if (!connections || connections.size === 0) return;

  const encoder = new TextEncoder();
  const payload = encoder.encode(
    `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
  );

  for (const writer of connections) {
    writer.write(payload).catch(() => {
      connections.delete(writer);
      if (connections.size === 0) {
        workspaceConnections.delete(workspaceId);
      }
    });
  }
}

function addConnection(workspaceId: string, writer: SSEWriter): void {
  let connections = workspaceConnections.get(workspaceId);
  if (!connections) {
    connections = new Set();
    workspaceConnections.set(workspaceId, connections);
  }
  connections.add(writer);
}

function removeConnection(workspaceId: string, writer: SSEWriter): void {
  const connections = workspaceConnections.get(workspaceId);
  if (!connections) return;
  connections.delete(writer);
  if (connections.size === 0) {
    workspaceConnections.delete(workspaceId);
  }
}

export function createSSERouter(_databaseUrl: string) {
  const router = new OpenAPIHono();

  router.use("*", requireAuth);

  router.get("/", async (c) => {
    const workspaceId = c.req.header("x-workspace-id");
    if (!workspaceId) {
      return c.json(
        {
          type: "validation-error",
          title: "Validation Error",
          status: 422,
          detail: "x-workspace-id header is required",
        },
        422,
      );
    }

    c.header("Content-Type", "text/event-stream");
    c.header("Cache-Control", "no-cache");
    c.header("Connection", "keep-alive");
    c.header("X-Accel-Buffering", "no");

    return stream(c, async (s) => {
      const transform = new TransformStream<Uint8Array, Uint8Array>();
      const writer = transform.writable.getWriter();
      addConnection(workspaceId, writer);

      logger.debug(
        { workspaceId, count: workspaceConnections.get(workspaceId)?.size },
        "SSE client connected",
      );

      const heartbeat = setInterval(() => {
        s.write(":heartbeat\n\n").catch(() => {
          clearInterval(heartbeat);
        });
      }, HEARTBEAT_INTERVAL_MS);

      s.onAbort(() => {
        clearInterval(heartbeat);
        removeConnection(workspaceId, writer);
        logger.debug({ workspaceId }, "SSE client disconnected");
      });

      await new Promise<void>((resolve) => {
        s.onAbort(() => resolve());
      });
    });
  });

  return router;
}
