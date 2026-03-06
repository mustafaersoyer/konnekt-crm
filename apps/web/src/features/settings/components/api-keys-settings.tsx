"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createApiKeySchema, type CreateApiKeyInput } from "@relate/validators";
import { Key, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiKeys } from "../hooks/use-api-keys";
import { useCreateApiKey, useDeleteApiKey } from "../hooks/use-api-key-mutations";

export function ApiKeysSettings() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const { data, isLoading } = useApiKeys();
  const createMutation = useCreateApiKey();
  const deleteMutation = useDeleteApiKey();

  const keys = data?.data ?? [];

  const handleCreate = (formData: CreateApiKeyInput) => {
    createMutation.mutate(formData, {
      onSuccess: (res) => {
        setCreatedKey((res as { data?: { key?: string } }).data?.key ?? null);
        setDialogOpen(false);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6">
        <Skeleton className="h-5 w-32 rounded" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">API Keys</h3>
          <p className="mt-1 text-xs text-text-tertiary">
            Create and manage API keys for programmatic access.
          </p>
        </div>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus size={16} />
          Create API Key
        </Button>
      </div>

      {createdKey && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-[13px]">
          <p className="font-medium text-primary">Key created. Copy it now — it won&apos;t be shown again:</p>
          <code className="mt-1 block break-all font-mono text-xs">{createdKey}</code>
          <Button
            size="sm"
            variant="ghost"
            className="mt-2"
            onClick={() => setCreatedKey(null)}
          >
            Dismiss
          </Button>
        </div>
      )}

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2">
          <Key size={16} className="text-text-tertiary" />
          <h4 className="text-[13px] font-semibold text-text-primary">Keys</h4>
        </div>
        {keys.length === 0 ? (
          <p className="mt-4 text-[13px] text-text-tertiary">No API keys yet.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {keys.map((k) => (
              <div
                key={k.id}
                className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/30 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[13px] font-medium text-text-primary">
                    {k.name}
                  </span>
                  <code className="text-[11px] text-text-tertiary">{k.keyMasked}</code>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-error hover:bg-error/10 hover:text-error"
                  onClick={() => deleteMutation.mutate(k.id)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateApiKeyDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}

function CreateApiKeyDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateApiKeyInput) => void;
  isSubmitting?: boolean;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateApiKeyInput>({
    resolver: zodResolver(createApiKeySchema) as Resolver<CreateApiKeyInput>,
    defaultValues: { name: "" },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create API Key</DialogTitle>
          <DialogDescription>
            Give this key a name to identify its use.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((d) => {
            onSubmit(d);
            reset();
          })}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="e.g. Production"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-error">{errors.name.message}</p>
            )}
          </div>
          <DialogFooter>
            <DialogClose>
              <Button type="button" variant="ghost" disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
