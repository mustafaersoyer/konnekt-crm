"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  CreateDealInput,
  UpdateDealInput,
  MoveDealInput,
} from "@konnekt/validators";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

function invalidateDeals(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["deals"] });
  queryClient.invalidateQueries({ queryKey: ["pipelines"] });
}

export function useCreateDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateDealInput) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/deals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      const res = await fetchWithAuth(`${API_URL}/api/v1/deals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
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
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["deals"] });
      await queryClient.cancelQueries({ queryKey: ["deals", id] });

      const previousDeals = queryClient.getQueryData(["deals"]);
      const previousDeal = queryClient.getQueryData(["deals", id]);

      queryClient.setQueryData(["deals"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((d: Record<string, unknown>) =>
          d.id === id ? { ...d, ...data } : d,
        );
      });

      queryClient.setQueryData(["deals", id], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        return { ...old, ...data };
      });

      return { previousDeals, previousDeal };
    },
    onError: (error: Error, variables, context) => {
      if (context?.previousDeals) {
        queryClient.setQueryData(["deals"], context.previousDeals);
      }
      if (context?.previousDeal) {
        queryClient.setQueryData(["deals", variables.id], context.previousDeal);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Deal updated successfully");
    },
    onSettled: () => {
      invalidateDeals(queryClient);
    },
  });
}

export function useDeleteDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/deals/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete deal");
      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["deals"] });

      const previousDeals = queryClient.getQueryData(["deals"]);

      queryClient.setQueryData(["deals"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.filter((d: Record<string, unknown>) => d.id !== id);
      });

      return { previousDeals };
    },
    onError: (error: Error, _id, context) => {
      if (context?.previousDeals) {
        queryClient.setQueryData(["deals"], context.previousDeals);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Deal deleted successfully");
    },
    onSettled: () => {
      invalidateDeals(queryClient);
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
      const res = await fetchWithAuth(`${API_URL}/api/v1/deals/${id}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    onMutate: async ({ id, stageId, position }) => {
      await queryClient.cancelQueries({ queryKey: ["deals"] });
      await queryClient.cancelQueries({ queryKey: ["pipelines"] });

      const previousDeals = queryClient.getQueryData(["deals"]);
      const previousPipelines = queryClient.getQueryData(["pipelines"]);

      queryClient.setQueryData(["deals"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((d: Record<string, unknown>) =>
          d.id === id
            ? { ...d, stageId, ...(position != null ? { position } : {}) }
            : d,
        );
      });

      return { previousDeals, previousPipelines };
    },
    onError: (error: Error, _variables, context) => {
      if (context?.previousDeals) {
        queryClient.setQueryData(["deals"], context.previousDeals);
      }
      if (context?.previousPipelines) {
        queryClient.setQueryData(["pipelines"], context.previousPipelines);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Deal moved");
    },
    onSettled: () => {
      invalidateDeals(queryClient);
    },
  });
}

export function useMarkWon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/deals/${id}/won`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      const res = await fetchWithAuth(`${API_URL}/api/v1/deals/${id}/lost`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
