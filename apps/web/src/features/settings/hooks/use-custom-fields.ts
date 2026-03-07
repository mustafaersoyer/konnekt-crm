"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface CustomFieldData {
  id: string;
  workspaceId: string;
  entityType: string;
  name: string;
  fieldKey: string;
  fieldType: string;
  isRequired: boolean;
  options: string[] | null;
  position: number;
  createdAt: string;
}

export function useCustomFields(entityType?: string) {
  return useQuery({
    queryKey: ["custom-fields", entityType],
    queryFn: async (): Promise<{ data: CustomFieldData[] }> => {
      const params = entityType ? `?entityType=${entityType}` : "";
      const res = await fetchWithAuth(`${API_URL}/api/v1/custom-fields${params}`);
      if (!res.ok) throw new Error("Failed to fetch custom fields");
      return res.json();
    },
  });
}

export type { CustomFieldData };
