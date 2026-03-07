"use client";

import { useForm, type FieldValues } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { createCompanySchema } from "@konnekt/validators";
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

const SIZE_OPTIONS = [
  { value: "1-10", label: "1-10" },
  { value: "11-50", label: "11-50" },
  { value: "51-200", label: "51-200" },
  { value: "201-500", label: "201-500" },
  { value: "501-1000", label: "501-1000" },
  { value: "1000+", label: "1000+" },
] as const;

interface CompanyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  defaultValues?: Record<string, unknown>;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
}

export function CompanyForm({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  isSubmitting,
  mode = "create",
}: CompanyFormProps) {
  const t = useTranslations("companies");
  const tc = useTranslations("common");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createCompanySchema),
    defaultValues: {
      name: "",
      domain: "",
      industry: "",
      size: undefined,
      address: "",
      phone: "",
      ...defaultValues,
    },
  });

  function handleFormSubmit(data: FieldValues) {
    const sanitized = { ...data } as Record<string, unknown>;
    if (sanitized.size === "") delete sanitized.size;
    onSubmit(sanitized);
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? t("addCompany") : t("editCompany")}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? t("addDescription")
              : t("editDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">{t("name")}</Label>
            <Input
              id="name"
              placeholder="Acme Inc."
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-error">
                {errors.name.message as string}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="domain">{t("domain")}</Label>
            <Input
              id="domain"
              placeholder="acme.com"
              {...register("domain")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="industry">{t("industry")}</Label>
            <Input
              id="industry"
              placeholder="Technology"
              {...register("industry")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="size">{t("size")}</Label>
            <select
              id="size"
              {...register("size")}
              className="flex h-9 w-full rounded-lg border border-border bg-surface px-3 py-1 text-sm text-text-primary shadow-xs transition-all duration-150 focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">{t("selectSize")}</option>
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address">{t("address")}</Label>
            <Input
              id="address"
              placeholder="123 Main St, City"
              {...register("address")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="phone">{t("phone")}</Label>
            <Input
              id="phone"
              placeholder="+49 170 1234567"
              {...register("phone")}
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
                  ? t("createCompany")
                  : tc("saveChanges")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
