"use client";

import { useForm, type FieldValues } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createDealSchema } from "@konnekt/validators";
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

const dealFormSchema = createDealSchema
  .pick({ title: true, currency: true })
  .extend({
    value: z
      .union([z.number(), z.string()])
      .optional()
      .transform((v) => {
        if (v === "" || v === undefined || v === null) return undefined;
        const n = Number(v);
        return Number.isNaN(n) ? undefined : n;
      }),
  });

interface DealFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  defaultValues?: Record<string, unknown>;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
}

export function DealForm({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  isSubmitting,
  mode = "create",
}: DealFormProps) {
  const t = useTranslations("deals");
  const tc = useTranslations("common");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(dealFormSchema),
    defaultValues: {
      title: "",
      value: undefined as number | undefined,
      currency: "EUR",
      ...defaultValues,
    },
  });

  function handleFormSubmit(data: FieldValues) {
    const payload: Record<string, unknown> = {
      title: data.title,
      currency: data.currency || "EUR",
    };
    if (data.value != null && !Number.isNaN(Number(data.value))) {
      payload.value = Number(data.value);
    }
    onSubmit(payload);
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? t("addDeal") : t("editDeal")}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? t("addDealDescription")
              : t("editDealDescription")}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">{t("dealTitleLabel")}</Label>
            <Input
              id="title"
              placeholder="Enterprise deal"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-error">
                {errors.title.message as string}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="value">{t("value")}</Label>
            <Input
              id="value"
              type="number"
              min={0}
              step={1}
              placeholder="10000"
              {...register("value", { valueAsNumber: true })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="currency">{t("currency")}</Label>
            <Input
              id="currency"
              placeholder="EUR"
              maxLength={3}
              {...register("currency")}
            />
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
