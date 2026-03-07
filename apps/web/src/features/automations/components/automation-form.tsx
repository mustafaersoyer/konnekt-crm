"use client";

import { useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useForm, useFieldArray, type FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  triggerTypeEnum,
  conditionOperatorEnum,
  actionTypeEnum,
} from "@konnekt/validators";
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
import { Plus, Trash2, ChevronRight, ChevronLeft } from "lucide-react";

const TRIGGER_OPTIONS = [
  { value: "deal_stage_changed", label: "Deal stage changed" },
  { value: "contact_created", label: "Contact created" },
  { value: "ticket_created", label: "Ticket created" },
  { value: "task_overdue", label: "Task overdue" },
] as const;

const CONDITION_OPERATORS = [
  { value: "equals", label: "Equals" },
  { value: "not_equals", label: "Not equals" },
  { value: "contains", label: "Contains" },
  { value: "not_contains", label: "Not contains" },
  { value: "greater_than", label: "Greater than" },
  { value: "less_than", label: "Less than" },
  { value: "is_empty", label: "Is empty" },
  { value: "is_not_empty", label: "Is not empty" },
] as const;

const ACTION_OPTIONS = [
  { value: "send_email", label: "Send email" },
  { value: "create_task", label: "Create task" },
  { value: "update_field", label: "Update field" },
  { value: "send_webhook", label: "Send webhook" },
  { value: "assign_owner", label: "Assign owner" },
] as const;

function useSteps() {
  const t = useTranslations("automations");
  return [t("basics"), t("trigger"), t("conditions"), t("actions")] as const;
}

const automationFormSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  trigger: triggerTypeEnum,
  conditions: z
    .array(
      z.object({
        field: z.string(),
        operator: conditionOperatorEnum,
        value: z.string().optional(),
      }),
    )
    .default([]),
  actions: z
    .array(
      z.object({
        type: actionTypeEnum,
        config: z.union([
          z.record(z.unknown()),
          z.string().transform((v) => {
            try {
              return v ? (JSON.parse(v) as Record<string, unknown>) : {};
            } catch {
              return {};
            }
          }),
        ]),
      }),
    )
    .min(1),
  isActive: z.boolean().default(true),
});

type AutomationFormValues = z.input<typeof automationFormSchema>;

interface AutomationFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  defaultValues?: Record<string, unknown>;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
}

export function AutomationForm({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  isSubmitting,
  mode = "create",
}: AutomationFormProps) {
  const t = useTranslations("automations");
  const tc = useTranslations("common");
  const STEPS = useSteps();
  const [step, setStep] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
    trigger,
  } = useForm<AutomationFormValues>({
    resolver: zodResolver(automationFormSchema),
    defaultValues: (() => {
      const base: AutomationFormValues = {
        name: "",
        description: "",
        trigger: "contact_created",
        conditions: [],
        actions: [{ type: "send_email", config: "{}" }],
        isActive: true,
      };
      if (!defaultValues) return base;
      const merged = { ...base, ...defaultValues } as AutomationFormValues;
      if (Array.isArray(merged.actions)) {
        merged.actions = merged.actions.map((a) => ({
          type: a.type,
          config:
            typeof a.config === "string"
              ? a.config
              : JSON.stringify(a.config ?? {}),
        }));
      }
      return merged;
    })(),
  });

  const { fields: conditionFields, append: appendCondition, remove: removeCondition } =
    useFieldArray({ control, name: "conditions" });

  const { fields: actionFields, append: appendAction, remove: removeAction } =
    useFieldArray({ control, name: "actions" });


  const handleFormSubmit = useCallback(
    (data: FieldValues) => {
      onSubmit(data as Record<string, unknown>);
      setStep(0);
    },
    [onSubmit],
  );

  const handleNext = useCallback(async () => {
    const fieldsToValidate =
      step === 0
        ? (["name"] as const)
        : step === 1
          ? (["trigger"] as const)
          : step === 2
            ? (["conditions"] as const)
            : (["actions"] as const);

    const valid = await trigger(fieldsToValidate);
    if (valid && step < STEPS.length - 1) {
      setStep((s) => s + 1);
    }
  }, [step, trigger]);

  const handleBack = useCallback(() => {
    if (step > 0) setStep((s) => s - 1);
  }, [step]);

  const canProceed =
    step === 0
      ? watch("name")
      : step === 1
        ? true
        : step === 2
          ? true
          : actionFields.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px] rounded-xl border border-border shadow-sm">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? t("addAutomation") : t("editAutomation")}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? t("addAutomationDescription")
              : t("editAutomationDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="mb-4 flex gap-1 rounded-lg border border-border bg-surface-elevated/30 p-1">
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              className={cn(
                "flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-all duration-150",
                step === i
                  ? "bg-surface text-text-primary shadow-sm"
                  : "text-text-tertiary hover:text-text-secondary",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex flex-col gap-4"
        >
          {step === 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">{t("name")}</Label>
                <Input
                  id="name"
                  placeholder="e.g. Welcome email for new contacts"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-error">
                    {errors.name.message as string}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="description">{t("descriptionOptional")}</Label>
                <textarea
                  id="description"
                  rows={2}
                  placeholder="Describe what this automation does..."
                  className={cn(
                    "flex w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary shadow-xs transition-all duration-150 placeholder:text-text-tertiary focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                  {...register("description")}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="trigger">{t("when")}</Label>
              <select
                id="trigger"
                className={cn(
                  "flex h-9 w-full rounded-lg border border-border bg-surface px-3 py-1 text-sm text-text-primary shadow-xs transition-all duration-150 focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
                {...register("trigger")}
              >
                {TRIGGER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label>{t("conditionsOptional")}</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendCondition({ field: "", operator: "equals", value: "" })
                  }
                >
                  <Plus size={14} />
                  {t("addCondition")}
                </Button>
              </div>
              {conditionFields.length === 0 ? (
                <p className="text-sm text-text-tertiary">
                  {t("noConditions")}
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {conditionFields.map((field, i) => (
                    <div
                      key={field.id}
                      className="flex gap-2 rounded-lg border border-border bg-surface-elevated/30 p-2"
                    >
                      <Input
                        placeholder="Field (e.g. status)"
                        className="flex-1"
                        {...register(`conditions.${i}.field`)}
                      />
                      <select
                        className={cn(
                          "w-[120px] rounded-lg border border-border bg-surface px-2 text-sm",
                        )}
                        {...register(`conditions.${i}.operator`)}
                      >
                        {CONDITION_OPERATORS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <Input
                        placeholder="Value"
                        className="w-24"
                        {...register(`conditions.${i}.value`)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCondition(i)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label>{t("thenActions")}</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendAction({ type: "send_email", config: "{}" })
                  }
                >
                  <Plus size={14} />
                  {t("addAction")}
                </Button>
              </div>
              <div className="flex flex-col gap-2">
                {actionFields.map((field, i) => (
                  <div
                    key={field.id}
                    className="flex gap-2 rounded-lg border border-border bg-surface-elevated/30 p-2"
                  >
                    <select
                      className={cn(
                        "flex-1 rounded-lg border border-border bg-surface px-2 text-sm",
                      )}
                      {...register(`actions.${i}.type`)}
                    >
                      {ACTION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <textarea
                      placeholder='{"key": "value"}'
                      rows={1}
                      className={cn(
                        "flex-1 rounded-lg border border-border bg-surface px-2 py-1 font-mono text-xs placeholder:text-text-tertiary",
                      )}
                      {...register(`actions.${i}.config`)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAction(i)}
                      disabled={actionFields.length <= 1}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
              </div>
              {errors.actions && (
                <p className="text-xs text-error">
                  {(errors.actions as { message?: string }).message ??
                    "At least one action required"}
                </p>
              )}
            </div>
          )}

          <DialogFooter>
            <DialogClose>
              <Button type="button" variant="ghost" disabled={isSubmitting}>
                {tc("cancel")}
              </Button>
            </DialogClose>
            <div className="flex gap-2">
              {step > 0 && (
                <Button type="button" variant="outline" onClick={handleBack}>
                  <ChevronLeft size={14} />
                  {tc("back")}
                </Button>
              )}
              {step < STEPS.length - 1 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={!canProceed}
                >
                  {tc("next")}
                  <ChevronRight size={14} />
                </Button>
              ) : (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? tc("saving")
                    : mode === "create"
                      ? tc("create")
                      : tc("saveChanges")}
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
