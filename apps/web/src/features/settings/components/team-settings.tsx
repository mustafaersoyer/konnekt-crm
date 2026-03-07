"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { inviteMemberSchema, type InviteMemberInput } from "@konnekt/validators";
import { Users, Plus } from "lucide-react";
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
import { useWorkspaces, useWorkspaceMembers } from "../hooks/use-workspaces";
import { useInviteMember } from "../hooks/use-invite-member";

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

export function TeamSettings() {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data: workspacesData } = useWorkspaces();
  const workspaceId = workspacesData?.data?.[0]?.id;
  const { data, isLoading } = useWorkspaceMembers(workspaceId);
  const inviteMutation = useInviteMember(workspaceId);

  const members = data?.data ?? [];

  const handleInvite = (formData: InviteMemberInput) => {
    inviteMutation.mutate(formData, { onSuccess: () => setDialogOpen(false) });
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
          <h3 className="text-sm font-semibold text-text-primary">{t("teamMembers")}</h3>
          <p className="mt-1 text-xs text-text-tertiary">
            {t("teamMembersDescription")}
          </p>
        </div>
        <Button size="sm" onClick={() => setDialogOpen(true)} disabled={!workspaceId}>
          <Plus size={16} />
          {t("inviteMember")}
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-text-tertiary" />
          <h4 className="text-[13px] font-semibold text-text-primary">{t("members")}</h4>
        </div>
        {members.length === 0 ? (
          <p className="mt-4 text-[13px] text-text-tertiary">{t("noMembers")}</p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/30 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[13px] font-medium text-text-primary">
                    {m.userId.slice(0, 8)}…
                  </span>
                  <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                    {ROLE_LABELS[m.role] ?? m.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <InviteMemberDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleInvite}
        isSubmitting={inviteMutation.isPending}
      />
    </div>
  );
}

function InviteMemberDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: InviteMemberInput) => void;
  isSubmitting?: boolean;
}) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteMemberInput>({
    resolver: zodResolver(inviteMemberSchema) as Resolver<InviteMemberInput>,
    defaultValues: { email: "", role: "member" },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("inviteMember")}</DialogTitle>
          <DialogDescription>
            {t("inviteMemberDescription")}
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
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              type="email"
              placeholder="colleague@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-error">{errors.email.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="role">{t("role")}</Label>
            <select
              id="role"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              {...register("role")}
            >
              {(["admin", "member", "viewer"] as const).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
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
              {isSubmitting ? t("inviting") : t("invite")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
