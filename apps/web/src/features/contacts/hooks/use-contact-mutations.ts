"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { CreateContactInput, UpdateContactInput } from "@konnekt/validators";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export function useCreateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateContactInput) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to create contact");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast.success("Contact created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateContactInput }) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Failed to update contact");
      }

      return res.json();
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["contacts"] });
      await queryClient.cancelQueries({ queryKey: ["contacts", id] });

      const previousContacts = queryClient.getQueryData(["contacts"]);
      const previousContact = queryClient.getQueryData(["contacts", id]);

      queryClient.setQueryData(["contacts"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.map((c: Record<string, unknown>) =>
          c.id === id ? { ...c, ...data } : c,
        );
      });

      queryClient.setQueryData(["contacts", id], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        return { ...old, ...data };
      });

      return { previousContacts, previousContact };
    },
    onError: (error: Error, variables, context) => {
      if (context?.previousContacts) {
        queryClient.setQueryData(["contacts"], context.previousContacts);
      }
      if (context?.previousContact) {
        queryClient.setQueryData(["contacts", variables.id], context.previousContact);
      }
      toast.error(error.message);
    },
    onSuccess: (_data, variables) => {
      toast.success("Contact updated successfully");
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      queryClient.invalidateQueries({ queryKey: ["contacts", variables.id] });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/contacts/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete contact");
      }

      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["contacts"] });

      const previousContacts = queryClient.getQueryData(["contacts"]);

      queryClient.setQueryData(["contacts"], (old: unknown) => {
        if (!Array.isArray(old)) return old;
        return old.filter((c: Record<string, unknown>) => c.id !== id);
      });

      return { previousContacts };
    },
    onError: (error: Error, _id, context) => {
      if (context?.previousContacts) {
        queryClient.setQueryData(["contacts"], context.previousContacts);
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Contact deleted successfully");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

export function useBatchContacts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      action: "delete" | "update";
      ids: string[];
      data?: Record<string, unknown>;
    }) => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/contacts/batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error((error as { detail?: string }).detail ?? "Batch operation failed");
      }

      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast.success(`${data.count} contact(s) updated`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
