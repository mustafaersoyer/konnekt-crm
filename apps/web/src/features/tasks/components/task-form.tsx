"use client";

import { useForm, Controller, type FieldValues } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createTaskSchema } from "@konnekt/validators";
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
import { useAuthStore } from "@/stores/auth.store";
import { useContacts } from "@/features/contacts/hooks/use-contacts";
import { useDeals } from "@/features/deals/hooks/use-deals";

const taskFormSchema = createTaskSchema.extend({
  dueDate: z.string().optional(),
});

function usePriorityOptions() {
  const t = useTranslations("tasks");
  return [
    { value: "low", label: t("low") },
    { value: "medium", label: t("medium") },
    { value: "high", label: t("high") },
    { value: "urgent", label: t("urgent") },
  ] as const;
}

function useStatusOptions() {
  const t = useTranslations("tasks");
  return [
    { value: "todo", label: t("todo") },
    { value: "in_progress", label: t("inProgress") },
    { value: "done", label: t("done") },
  ] as const;
}

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  defaultValues?: Record<string, unknown>;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
}

const selectClasses = cn(
  "flex h-9 w-full rounded-lg border border-border bg-surface px-3 py-1 text-sm text-text-primary shadow-xs transition-all duration-150",
  "focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

export function TaskForm({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  isSubmitting,
  mode = "create",
}: TaskFormProps) {
  const t = useTranslations("tasks");
  const tc = useTranslations("common");
  const PRIORITY_OPTIONS = usePriorityOptions();
  const STATUS_OPTIONS = useStatusOptions();
  const user = useAuthStore((s) => s.user);
  const { data: contactsData } = useContacts({});
  const { data: dealsData } = useDeals({});

  const contacts = contactsData?.data ?? [];
  const deals = dealsData?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "todo",
      dueDate: "",
      assigneeId: "",
      contactId: "",
      dealId: "",
      ...defaultValues,
    },
  });

  const assigneeId = watch("assigneeId");

  function handleFormSubmit(data: FieldValues) {
    const payload: Record<string, unknown> = {
      title: data.title,
      description: data.description || undefined,
      priority: data.priority,
      dueDate: data.dueDate || undefined,
      assigneeId: data.assigneeId || undefined,
      contactId: data.contactId || undefined,
      dealId: data.dealId || undefined,
    };
    if (mode === "edit") {
      payload.status = data.status;
    }
    onSubmit(payload);
    reset();
  }

  function handleAssignToMe() {
    if (user?.id) {
      setValue("assigneeId", assigneeId === user.id ? "" : user.id);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? t("addTask") : t("editTask")}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? t("addTaskDescription")
              : t("editTaskDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">{t("taskTitleLabel")}</Label>
            <Input
              id="title"
              placeholder="Task title"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-error">
                {errors.title.message as string}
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
                "flex w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary shadow-xs transition-all duration-150",
                "placeholder:text-text-tertiary focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
              {...register("description")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="priority">{t("priority")}</Label>
              <select id="priority" className={selectClasses} {...register("priority")}>
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {mode === "edit" && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="status">{t("status")}</Label>
                <select id="status" className={selectClasses} {...register("status")}>
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className={cn("flex flex-col gap-1.5", mode === "create" && "col-span-1")}>
              <Label htmlFor="dueDate">{t("dueDate")}</Label>
              <Input id="dueDate" type="date" {...register("dueDate")} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t("assignee")}</Label>
            <div className="flex items-center gap-2">
              <input type="hidden" {...register("assigneeId")} />
              <Button
                type="button"
                variant={assigneeId === user?.id ? "default" : "outline"}
                size="sm"
                onClick={handleAssignToMe}
              >
                {assigneeId === user?.id ? t("assignedToMe") : t("assignToMe")}
              </Button>
              {assigneeId && assigneeId !== user?.id && (
                <span className="text-xs text-text-secondary">
                  Assigned: {String(assigneeId).slice(0, 8)}…
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contactId">{t("linkedContact")}</Label>
              <Controller
                name="contactId"
                control={control}
                render={({ field }) => (
                  <select
                    id="contactId"
                    className={selectClasses}
                    value={field.value as string}
                    onChange={field.onChange}
                  >
                    <option value="">{tc("none")}</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName ?? ""}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dealId">{t("linkedDeal")}</Label>
              <Controller
                name="dealId"
                control={control}
                render={({ field }) => (
                  <select
                    id="dealId"
                    className={selectClasses}
                    value={field.value as string}
                    onChange={field.onChange}
                  >
                    <option value="">{tc("none")}</option>
                    {deals.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>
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
