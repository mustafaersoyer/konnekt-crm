"use client";

import { useForm, type FieldValues } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTicketSchema } from "@konnekt/validators";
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
import { cn } from "@/lib/utils";

function usePriorityOptions() {
  const t = useTranslations("tickets");
  return [
    { value: "low", label: t("low") },
    { value: "medium", label: t("medium") },
    { value: "high", label: t("high") },
    { value: "urgent", label: t("urgent") },
  ] as const;
}

interface TicketFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  defaultValues?: Record<string, unknown>;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
}

export function TicketForm({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  isSubmitting,
  mode = "create",
}: TicketFormProps) {
  const t = useTranslations("tickets");
  const tc = useTranslations("common");
  const PRIORITY_OPTIONS = usePriorityOptions();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      subject: "",
      description: "",
      priority: "medium",
      ...defaultValues,
    },
  });

  function handleFormSubmit(data: FieldValues) {
    const payload: Record<string, unknown> = {
      subject: data.subject,
      description: data.description || undefined,
      priority: data.priority,
    };
    onSubmit(payload);
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? t("addTicket") : t("editTicket")}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? t("addTicketDescription")
              : t("editTicketDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="subject">{t("subject")}</Label>
            <Input
              id="subject"
              placeholder="Ticket subject"
              {...register("subject")}
            />
            {errors.subject && (
              <p className="text-xs text-error">
                {errors.subject.message as string}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">{t("description")}</Label>
            <textarea
              id="description"
              rows={3}
              placeholder="Add details..."
              className={cn(
                "flex w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary shadow-xs transition-all duration-150 placeholder:text-text-tertiary focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              )}
              {...register("description")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="priority">{t("priority")}</Label>
            <select
              id="priority"
              className={cn(
                "flex h-9 w-full rounded-lg border border-border bg-surface px-3 py-1 text-sm text-text-primary shadow-xs transition-all duration-150 focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              )}
              {...register("priority")}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <DialogFooter>
            <DialogClose>
              <Button type="button" variant="ghost" disabled={isSubmitting}>
                {tc("cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? tc("saving")
                : mode === "create"
                  ? tc("create")
                  : tc("saveChanges")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
