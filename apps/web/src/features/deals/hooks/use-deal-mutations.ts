"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  CreateDealInput,
  UpdateDealInput,
  MoveDealInput,
} from "@relate/validators";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function invalidateDeals(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["deals"] });
  queryClient.invalidateQueries({ queryKey: ["pipelines"] });
}

export function useCreateDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateDealInput) => {
      const res = await fetch(`${API_URL}/api/v1/deals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to create deal"
        );
      }
      return res.json();
    },
    onSuccess: () => {
      invalidateDeals(queryClient);
      toast.success("Deal created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateDealInput;
    }) => {
      const res = await fetch(`${API_URL}/api/v1/deals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to update deal"
        );
      }
      return res.json();
    },
    onSuccess: (_data) => {
      invalidateDeals(queryClient);
      toast.success("Deal updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_URL}/api/v1/deals/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete deal");
      return res.json();
    },
    onSuccess: () => {
      invalidateDeals(queryClient);
      toast.success("Deal deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useMoveDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...body
    }: { id: string } & MoveDealInput) => {
      const res = await fetch(`${API_URL}/api/v1/deals/${id}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to move deal"
        );
      }
      return res.json();
    },
    onSuccess: () => {
      invalidateDeals(queryClient);
      toast.success("Deal moved");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useMarkWon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_URL}/api/v1/deals/${id}/won`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to mark deal as won"
        );
      }
      return res.json();
    },
    onSuccess: () => {
      invalidateDeals(queryClient);
      toast.success("Deal marked as won");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useMarkLost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      reason,
    }: { id: string; reason?: string }) => {
      const res = await fetch(`${API_URL}/api/v1/deals/${id}/lost`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(reason != null ? { reason } : {}),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to mark deal as lost"
        );
      }
      return res.json();
    },
    onSuccess: () => {
      invalidateDeals(queryClient);
      toast.success("Deal marked as lost");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
