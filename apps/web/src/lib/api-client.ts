import { hc } from "hono/client";
import type { AppType } from "@konnekt/api/app-type";

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function createFetch() {
  return (input: RequestInfo | URL, init?: RequestInit) => {
    return fetch(input, { ...init, credentials: "include" });
  };
}

export const client = hc<AppType>(baseUrl, { fetch: createFetch() });
