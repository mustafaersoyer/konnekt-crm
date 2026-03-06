"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/email/templates`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch email templates");
      return res.json();
    },
  });
}
