"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export interface EmailTemplateData {
  id: string;
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText: string | null;
  variables: string[];
  createdAt: string;
  updatedAt: string;
}

export function useEmailTemplates() {
  return useQuery({
    queryKey: ["email-templates"],
    queryFn: async (): Promise<{ data: EmailTemplateData[] }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/email/templates`);
      if (!res.ok) throw new Error("Failed to fetch email templates");
      return res.json();
    },
  });
}
