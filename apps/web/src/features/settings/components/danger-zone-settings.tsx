"use client";

import { useState } from "react";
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
          <h3 className="text-sm font-semibold text-text-primary">Danger Zone</h3>
        </div>
        <p className="mt-1 text-xs text-text-tertiary">
          Irreversible actions. Proceed with caution.
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-text-primary">
                Export All Data
              </p>
              <p className="text-[11px] text-text-tertiary">
                Download your workspace data as a backup.
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={handleExport}>
              <Download size={14} />
              Export
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-error/30 bg-error/5 px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-text-primary">
                Delete Workspace
              </p>
              <p className="text-[11px] text-text-tertiary">
                Permanently delete this workspace and all its data.
              </p>
            </div>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              Delete Workspace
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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-error">Delete Workspace</DialogTitle>
          <DialogDescription>
            This action cannot be undone. All data will be permanently removed.
            Type <strong>DELETE</strong> to confirm.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <input
            type="text"
            value={confirmText}
            onChange={(e) => onConfirmTextChange(e.target.value)}
            placeholder="Type DELETE to confirm"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>
        <DialogFooter>
          <DialogClose>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={confirmText !== "DELETE"}
            onClick={onConfirm}
          >
            Delete Workspace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
