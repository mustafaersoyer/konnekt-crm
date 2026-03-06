import { hc } from "hono/client";
import type { AppType } from "@relate/api/app-type";

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function createFetch() {
  if (typeof window === "undefined") {
    return fetch;
  }
  return (input: RequestInfo | URL, init?: RequestInit) => {
    const token = localStorage.getItem("auth_token");
    const headers = new Headers(init?.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return fetch(input, { ...init, headers });
  };
}

export const client = hc<AppType>(baseUrl, { fetch: createFetch() });
