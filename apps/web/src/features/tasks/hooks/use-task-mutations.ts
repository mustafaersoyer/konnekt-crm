"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { CreateTaskInput, UpdateTaskInput } from "@konnekt/validators";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTaskInput) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to create task");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTaskInput }) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to update task");
      }

      return res.json();
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      await queryClient.cancelQueries({ queryKey: ["tasks", id] });

      const previousTasks = queryClient.getQueryData(["tasks"]);
      const previousTask = queryClient.getQueryData(["tasks", id]);

      queryClient.setQueryData(["tasks"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((t: Record<string, unknown>) =>
          t.id === id ? { ...t, ...data } : t,
        );
      });

      queryClient.setQueryData(["tasks", id], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        return { ...old, ...data };
      });

      return { previousTasks, previousTask };
    },
    onError: (error: Error, variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["tasks"], context.previousTasks);
      }
      if (context?.previousTask) {
        queryClient.setQueryData(["tasks", variables.id], context.previousTask);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Task updated successfully");
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["tasks", variables.id] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tasks/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete task");
      }

      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });

      const previousTasks = queryClient.getQueryData(["tasks"]);

      queryClient.setQueryData(["tasks"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.filter((t: Record<string, unknown>) => t.id !== id);
      });

      return { previousTasks };
    },
    onError: (error: Error, _id, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["tasks"], context.previousTasks);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Task deleted successfully");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useCompleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tasks/${id}/complete`, {
        method: "POST",
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to complete task");
      }

      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      await queryClient.cancelQueries({ queryKey: ["tasks", id] });

      const previousTasks = queryClient.getQueryData(["tasks"]);
      const previousTask = queryClient.getQueryData(["tasks", id]);

      queryClient.setQueryData(["tasks"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((t: Record<string, unknown>) =>
          t.id === id ? { ...t, status: "done" } : t,
        );
      });

      queryClient.setQueryData(["tasks", id], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        return { ...old, status: "done" };
      });

      return { previousTasks, previousTask };
    },
    onError: (error: Error, id, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["tasks"], context.previousTasks);
      }
      if (context?.previousTask) {
        queryClient.setQueryData(["tasks", id], context.previousTask);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Task completed");
    },
    onSettled: (_data, _error, id) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["tasks", id] });
    },
  });
}
