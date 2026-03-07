"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createWebhookSchema, type CreateWebhookInput } from "@konnekt/validators";
import { Webhook, Plus, Trash2 } from "lucide-react";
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
import { useWebhooks } from "../hooks/use-webhooks";
import { useCreateWebhook, useDeleteWebhook } from "../hooks/use-webhook-mutations";

const EVENTS = [
  "contact.created",
  "contact.updated",
  "deal.created",
  "deal.updated",
  "deal.stage_changed",
];

export function WebhooksSettings() {
  const t = useTranslations("settings");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data, isLoading } = useWebhooks();
  const createMutation = useCreateWebhook();
  const deleteMutation = useDeleteWebhook();

  const webhooks = data?.data ?? [];

  const handleCreate = (formData: CreateWebhookInput) => {
    createMutation.mutate(formData, { onSuccess: () => setDialogOpen(false) });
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
          <h3 className="text-sm font-semibold text-text-primary">{t("webhooks")}</h3>
          <p className="mt-1 text-xs text-text-tertiary">
            {t("webhooksDescription")}
          </p>
        </div>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus size={16} />
          Add Webhook
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2">
          <Webhook size={16} className="text-text-tertiary" />
          <h4 className="text-[13px] font-semibold text-text-primary">{t("webhooks")}</h4>
        </div>
        {webhooks.length === 0 ? (
          <p className="mt-4 text-[13px] text-text-tertiary">{t("noWebhooks")}</p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {webhooks.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/30 px-4 py-3"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] font-medium text-text-primary">
                    {w.url}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {w.events.slice(0, 3).map((e) => (
                      <span
                        key={e}
                        className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-text-secondary"
                      >
                        {e}
                      </span>
                    ))}
                    {w.events.length > 3 && (
                      <span className="text-[10px] text-text-tertiary">
                        +{w.events.length - 3}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        w.isActive ? "bg-success/10 text-success" : "bg-muted text-text-tertiary"
                      }`}
                    >
                      {w.isActive ? t("active") : t("inactive")}
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-error hover:bg-error/10 hover:text-error"
                  onClick={() => deleteMutation.mutate(w.id)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <AddWebhookDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}

function AddWebhookDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateWebhookInput) => void;
  isSubmitting?: boolean;
}) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateWebhookInput>({
    resolver: zodResolver(createWebhookSchema) as Resolver<CreateWebhookInput>,
    defaultValues: {
      url: "",
      events: ["contact.created"],
      isActive: true,
    },
  });

  const selectedEvents = watch("events") ?? ["contact.created"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("addWebhook")}</DialogTitle>
          <DialogDescription>
            {t("addWebhookDescription")}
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
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://..."
              {...register("url")}
            />
            {errors.url && (
              <p className="text-xs text-error">{errors.url.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t("events")}</Label>
            <div className="flex flex-wrap gap-2">
              {EVENTS.map((e) => (
                <label key={e} className="flex items-center gap-1.5 text-[13px]">
                  <input
                    type="checkbox"
                    checked={selectedEvents.includes(e)}
                    onChange={(ev) => {
                      const next = ev.target.checked
                        ? [...selectedEvents, e]
                        : selectedEvents.filter((x) => x !== e);
                      setValue("events", next.length ? next : [e], {
                        shouldValidate: true,
                      });
                    }}
                    className="rounded border-border"
                  />
                  {e}
                </label>
              ))}
            </div>
            {errors.events && (
              <p className="text-xs text-error">{errors.events.message}</p>
            )}
          </div>
          <DialogFooter>
            <DialogClose>
              <Button type="button" variant="ghost" disabled={isSubmitting}>
                {tc("cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? tc("saving") : t("addWebhook")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
