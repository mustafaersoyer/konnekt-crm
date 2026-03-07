"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export function DangerZoneSettings() {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const handleExport = () => {
    toast.info("Export feature coming soon");
  };

  const handleDeleteWorkspace = () => {
    if (confirmText !== "DELETE") return;
    toast.error("Delete workspace not implemented in this demo");
    setDeleteDialogOpen(false);
    setConfirmText("");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-error/30 bg-error/5 p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-error" />
          <h3 className="text-sm font-semibold text-text-primary">{t("dangerZone")}</h3>
        </div>
        <p className="mt-1 text-xs text-text-tertiary">
          {t("dangerZoneDescription")}
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-text-primary">
                {t("exportAllData")}
              </p>
              <p className="text-[11px] text-text-tertiary">
                {t("exportAllDataDescription")}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={handleExport}>
              <Download size={14} />
              {t("export")}
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-error/30 bg-error/5 px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-text-primary">
                {t("deleteWorkspace")}
              </p>
              <p className="text-[11px] text-text-tertiary">
                {t("deleteWorkspaceDescription")}
              </p>
            </div>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              {t("deleteWorkspace")}
            </Button>
          </div>
        </div>
      </div>

      <DeleteWorkspaceDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        confirmText={confirmText}
        onConfirmTextChange={setConfirmText}
        onConfirm={handleDeleteWorkspace}
      />
    </div>
  );
}

function DeleteWorkspaceDialog({
  open,
  onOpenChange,
  confirmText,
  onConfirmTextChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  confirmText: string;
  onConfirmTextChange: (v: string) => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-error">{t("deleteWorkspace")}</DialogTitle>
          <DialogDescription>
            {t("deleteWorkspaceConfirmation")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <input
            type="text"
            value={confirmText}
            onChange={(e) => onConfirmTextChange(e.target.value)}
            placeholder={t("typeDeleteToConfirm")}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>
        <DialogFooter>
          <DialogClose>
            <Button type="button" variant="ghost">
              {tc("cancel")}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={confirmText !== "DELETE"}
            onClick={onConfirm}
          >
            {t("deleteWorkspace")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
