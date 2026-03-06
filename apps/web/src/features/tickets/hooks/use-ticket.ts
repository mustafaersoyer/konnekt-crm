"use client";

import { useQuery } from "@tanstack/react-query";
import type { TicketData } from "./use-tickets";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface TicketResponse {
  data: TicketData;
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ["tickets", id],
    queryFn: async (): Promise<TicketResponse> => {
      const res = await fetch(`${API_URL}/api/v1/tickets/${id}`, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch ticket");
      }

      return res.json();
    },
    enabled: !!id,
  });
}
