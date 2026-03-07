"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createCustomFieldSchema, type CreateCustomFieldInput } from "@konnekt/validators";
import { Sliders, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { useCustomFields } from "../hooks/use-custom-fields";
import {
  useCreateCustomField,
  useDeleteCustomField,
} from "../hooks/use-custom-field-mutations";
import type { CustomFieldData } from "../hooks/use-custom-fields";

const ENTITY_LABELS: Record<string, string> = {
  contact: "Contact",
  company: "Company",
  deal: "Deal",
  ticket: "Ticket",
};

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: "Text",
  number: "Number",
  date: "Date",
  select: "Select",
  multi_select: "Multi-select",
  boolean: "Boolean",
};

function groupByEntityType(fields: CustomFieldData[]) {
  const groups: Record<string, CustomFieldData[]> = {};
  for (const entity of ["contact", "company", "deal", "ticket"]) {
    groups[entity] = fields.filter((f) => f.entityType === entity);
  }
  return groups;
}

export function CustomFieldsSettings() {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data, isLoading } = useCustomFields();
  const createMutation = useCreateCustomField();
  const deleteMutation = useDeleteCustomField();

  const fields = data?.data ?? [];
  const grouped = groupByEntityType(fields);

  const handleCreate = (formData: CreateCustomFieldInput) => {
    createMutation.mutate(formData, {
      onSuccess: () => setDialogOpen(false),
    });
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6">
        <Skeleton className="h-5 w-32 rounded" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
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
          <h3 className="text-sm font-semibold text-text-primary">{t("customFields")}</h3>
          <p className="mt-1 text-xs text-text-tertiary">
            {t("customFieldsDescription")}
          </p>
        </div>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus size={16} />
          Add Field
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        {(["contact", "company", "deal", "ticket"] as const).map((entityType) => {
          const entityFields = grouped[entityType] ?? [];
          return (
            <div
              key={entityType}
              className="rounded-xl border border-border bg-surface p-6"
            >
              <div className="flex items-center gap-2">
                <Sliders size={16} className="text-text-tertiary" />
                <h4 className="text-[13px] font-semibold text-text-primary">
                  {ENTITY_LABELS[entityType]}
                </h4>
              </div>

              {entityFields.length === 0 ? (
                <p className="mt-4 text-[13px] text-text-tertiary">
                  {t("noCustomFields")}
                </p>
              ) : (
                <div className="mt-4 flex flex-col gap-2">
                  {entityFields.map((field) => (
                    <div
                      key={field.id}
                      className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/30 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-medium text-text-primary">
                          {field.name}
                        </span>
                        <Badge variant="secondary" className="text-[11px]">
                          {FIELD_TYPE_LABELS[field.fieldType] ?? field.fieldType}
                        </Badge>
                        {field.isRequired && (
                          <span className="rounded bg-error/10 px-1.5 py-0.5 text-[10px] font-semibold text-error">
                            Required
                          </span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-error hover:bg-error/10 hover:text-error"
                        onClick={() => deleteMutation.mutate(field.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AddCustomFieldDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}

interface AddCustomFieldDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateCustomFieldInput) => void;
  isSubmitting?: boolean;
}

function AddCustomFieldDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: AddCustomFieldDialogProps) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CreateCustomFieldInput>({
    resolver: zodResolver(createCustomFieldSchema) as Resolver<CreateCustomFieldInput>,
    defaultValues: {
      name: "",
      fieldType: "text",
      entityType: "contact",
      isRequired: false,
    },
  });

  const fieldType = watch("fieldType");
  const showOptions =
    fieldType === "select" || fieldType === "multi_select";

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  function handleFormSubmit(data: CreateCustomFieldInput) {
    onSubmit({ ...data, isRequired: data.isRequired ?? false });
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("addCustomField")}</DialogTitle>
          <DialogDescription>
            {t("addCustomFieldDescription")}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((data) => handleFormSubmit(data as CreateCustomFieldInput))}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">{t("name")}</Label>
            <Input
              id="name"
              placeholder="e.g. Industry"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-error">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="fieldType">{t("type")}</Label>
              <select
                id="fieldType"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                {...register("fieldType")}
              >
                {Object.entries(FIELD_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="entityType">{t("entity")}</Label>
              <select
                id="entityType"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                {...register("entityType")}
              >
                {Object.entries(ENTITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {showOptions && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="options">{t("optionsCommaSeparated")}</Label>
              <Input
                id="options"
                placeholder="Option 1, Option 2, Option 3"
                {...register("options", {
                  setValueAs: (v: unknown): string[] | undefined => {
                    if (typeof v !== "string" || !v.trim()) return undefined;
                    return v.split(",").map((s: string) => s.trim()).filter(Boolean);
                  },
                })}
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isRequired"
              {...register("isRequired")}
              className="rounded border-border"
            />
            <Label htmlFor="isRequired" className="text-[13px] font-normal">
              {t("requiredField")}
            </Label>
          </div>

          <DialogFooter>
            <DialogClose>
              <Button type="button" variant="ghost" disabled={isSubmitting}>
                {tc("cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? tc("creating") : t("addField")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
