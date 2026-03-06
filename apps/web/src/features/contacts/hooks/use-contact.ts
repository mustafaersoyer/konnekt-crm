"use client";

import { useQuery } from "@tanstack/react-query";
import type { ContactData } from "./use-contacts";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface ContactResponse {
  data: ContactData;
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ["contacts", id],
    queryFn: async (): Promise<ContactResponse> => {
      const res = await fetch(`${API_URL}/api/v1/contacts/${id}`, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch contact");
      }

      return res.json();
    },
    enabled: !!id,
  });
}
