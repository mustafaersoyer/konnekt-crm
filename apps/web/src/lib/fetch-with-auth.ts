export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function fetchWithAuth(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, { ...init, credentials: "include" });

  if (typeof window !== "undefined" && res.status === 401) {
    window.location.href = "/login";
  }

  return res;
}
