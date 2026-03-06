"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/workspaces`, {
        credentials: "include",
      });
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
      const res = await fetch(
        `${API_URL}/api/v1/workspaces/${workspaceId}/members`,
        { credentials: "include" },
      );
      if (!res.ok) throw new Error("Failed to fetch members");
      return res.json();
    },
    enabled: !!workspaceId,
  });
}
