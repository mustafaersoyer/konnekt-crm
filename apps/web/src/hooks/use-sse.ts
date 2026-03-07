"use client";

import { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { API_URL } from "@/lib/fetch-with-auth";

const EVENT_TO_QUERY_KEY: Record<string, string[]> = {
  "deal.updated": ["deals"],
  "contact.created": ["contacts"],
  "task.updated": ["tasks"],
  "ticket.updated": ["tickets"],
};

const MAX_BACKOFF_MS = 30_000;
const INITIAL_BACKOFF_MS = 1_000;

interface UseSSEOptions {
  workspaceId: string | undefined;
  enabled?: boolean;
}

export function useSSE({ workspaceId, enabled = true }: UseSSEOptions) {
  const queryClient = useQueryClient();
  const retryCountRef = useRef(0);
  const eventSourceRef = useRef<EventSource | null>(null);

  const getBackoffMs = useCallback(() => {
    const ms = Math.min(
      INITIAL_BACKOFF_MS * 2 ** retryCountRef.current,
      MAX_BACKOFF_MS,
    );
    return ms;
  }, []);

  const connect = useCallback(() => {
    if (!workspaceId) return;

    const url = new URL(`${API_URL}/api/v1/sse`);
    url.searchParams.set("workspaceId", workspaceId);

    const es = new EventSource(url.toString(), { withCredentials: true });
    eventSourceRef.current = es;

    es.onopen = () => {
      retryCountRef.current = 0;
    };

    for (const eventType of Object.keys(EVENT_TO_QUERY_KEY)) {
      es.addEventListener(eventType, (e: MessageEvent) => {
        const queryKeys = EVENT_TO_QUERY_KEY[eventType];
        if (!queryKeys) return;

        for (const qk of queryKeys) {
          queryClient.invalidateQueries({ queryKey: [qk] });
        }

        try {
          const data = JSON.parse(e.data);
          if (data?.id) {
            const [resource] = eventType.split(".");
            if (resource) {
              queryClient.invalidateQueries({
                queryKey: [resource, data.id],
              });
            }
          }
        } catch {
          // non-JSON payload, only invalidate list queries
        }
      });
    }

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;

      const backoff = getBackoffMs();
      retryCountRef.current += 1;
      setTimeout(connect, backoff);
    };
  }, [workspaceId, queryClient, getBackoffMs]);

  useEffect(() => {
    if (!enabled || !workspaceId) return;

    connect();

    return () => {
      eventSourceRef.current?.close();
      eventSourceRef.current = null;
      retryCountRef.current = 0;
    };
  }, [enabled, workspaceId, connect]);
}
