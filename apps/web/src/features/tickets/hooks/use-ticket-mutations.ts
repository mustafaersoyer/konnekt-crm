"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { CreateTicketInput, UpdateTicketInput } from "@konnekt/validators";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTicketInput) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to create ticket");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Ticket created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTicketInput }) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to update ticket");
      }
      return res.json();
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      await queryClient.cancelQueries({ queryKey: ["tickets", id] });

      const previousTickets = queryClient.getQueryData(["tickets"]);
      const previousTicket = queryClient.getQueryData(["tickets", id]);

      queryClient.setQueryData(["tickets"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((t: Record<string, unknown>) =>
          t.id === id ? { ...t, ...data } : t,
        );
      });

      queryClient.setQueryData(["tickets", id], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        return { ...old, ...data };
      });

      return { previousTickets, previousTicket };
    },
    onError: (error: Error, variables, context) => {
      if (context?.previousTickets) {
        queryClient.setQueryData(["tickets"], context.previousTickets);
      }
      if (context?.previousTicket) {
        queryClient.setQueryData(["tickets", variables.id], context.previousTicket);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Ticket updated successfully");
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", variables.id] });
    },
  });
}

export function useDeleteTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tickets/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete ticket");
      }
      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });

      const previousTickets = queryClient.getQueryData(["tickets"]);

      queryClient.setQueryData(["tickets"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.filter((t: Record<string, unknown>) => t.id !== id);
      });

      return { previousTickets };
    },
    onError: (error: Error, _id, context) => {
      if (context?.previousTickets) {
        queryClient.setQueryData(["tickets"], context.previousTickets);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Ticket deleted successfully");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

export function useResolveTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tickets/${id}/resolve`, {
        method: "POST",
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to resolve ticket");
      }
      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      await queryClient.cancelQueries({ queryKey: ["tickets", id] });

      const previousTickets = queryClient.getQueryData(["tickets"]);
      const previousTicket = queryClient.getQueryData(["tickets", id]);

      queryClient.setQueryData(["tickets"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((t: Record<string, unknown>) =>
          t.id === id ? { ...t, status: "resolved" } : t,
        );
      });

      queryClient.setQueryData(["tickets", id], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        return { ...old, status: "resolved" };
      });

      return { previousTickets, previousTicket };
    },
    onError: (error: Error, id, context) => {
      if (context?.previousTickets) {
        queryClient.setQueryData(["tickets"], context.previousTickets);
      }
      if (context?.previousTicket) {
        queryClient.setQueryData(["tickets", id], context.previousTicket);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Ticket resolved");
    },
    onSettled: (_data, _error, id) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", id] });
    },
  });
}

export function useCloseTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tickets/${id}/close`, {
        method: "POST",
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to close ticket");
      }
      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      await queryClient.cancelQueries({ queryKey: ["tickets", id] });

      const previousTickets = queryClient.getQueryData(["tickets"]);
      const previousTicket = queryClient.getQueryData(["tickets", id]);

      queryClient.setQueryData(["tickets"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((t: Record<string, unknown>) =>
          t.id === id ? { ...t, status: "closed" } : t,
        );
      });

      queryClient.setQueryData(["tickets", id], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        return { ...old, status: "closed" };
      });

      return { previousTickets, previousTicket };
    },
    onError: (error: Error, id, context) => {
      if (context?.previousTickets) {
        queryClient.setQueryData(["tickets"], context.previousTickets);
      }
      if (context?.previousTicket) {
        queryClient.setQueryData(["tickets", id], context.previousTicket);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Ticket closed");
    },
    onSettled: (_data, _error, id) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", id] });
    },
  });
}
