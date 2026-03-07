"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";
import type { TicketData } from "./use-tickets";

interface TicketResponse {
  data: TicketData;
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ["tickets", id],
    queryFn: async (): Promise<TicketResponse> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tickets/${id}`);

      if (!res.ok) {
        throw new Error("Failed to fetch ticket");
      }

      return res.json();
    },
    enabled: !!id,
  });
}
