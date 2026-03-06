"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  CreateAutomationInput,
  UpdateAutomationInput,
} from "@relate/validators";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function getHeaders() {
  return {
    "Content-Type": "application/json",
  };
}

export function useCreateAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAutomationInput) => {
      const res = await fetch(`${API_URL}/api/v1/automations`, {
        method: "POST",
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to create automation",
        );
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automation created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: { id: string; data: UpdateAutomationInput }) => {
      const res = await fetch(`${API_URL}/api/v1/automations/${id}`, {
        method: "PATCH",
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to update automation",
        );
      }

      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      queryClient.invalidateQueries({ queryKey: ["automations", variables.id] });
      toast.success("Automation updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_URL}/api/v1/automations/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to delete automation");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automation deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useToggleAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await fetch(`${API_URL}/api/v1/automations/${id}/toggle`, {
        method: "POST",
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify({ isActive }),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          (error as { detail?: string }).detail ?? "Failed to toggle automation",
        );
      }

      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      queryClient.invalidateQueries({ queryKey: ["automations", variables.id] });
      toast.success(
        variables.isActive ? "Automation enabled" : "Automation disabled",
      );
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
