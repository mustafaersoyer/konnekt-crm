"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export interface WorkspaceData {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  timezone: string;
  defaultCurrency: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMemberData {
  id: string;
  workspaceId: string;
  userId: string;
  role: "owner" | "admin" | "member" | "viewer";
  invitedBy: string | null;
  joinedAt: string;
}

export function useWorkspaces() {
  return useQuery({
    queryKey: ["workspaces"],
    queryFn: async (): Promise<{ data: WorkspaceData[] }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/workspaces`);
      if (!res.ok) throw new Error("Failed to fetch workspaces");
      return res.json();
    },
  });
}

export function useWorkspaceMembers(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: async (): Promise<{ data: WorkspaceMemberData[] }> => {
      if (!workspaceId) throw new Error("No workspace");
      const res = await fetchWithAuth(
        `${API_URL}/api/v1/workspaces/${workspaceId}/members`,
      );
      if (!res.ok) throw new Error("Failed to fetch members");
      return res.json();
    },
    enabled: !!workspaceId,
  });
}
