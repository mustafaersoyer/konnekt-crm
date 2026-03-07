"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Users, Plus, Search, Download, Upload, Trash2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Header } from "@/components/layout/header";
import { VirtualDataTable } from "@/components/shared/virtual-data-table";
import type { Column } from "@/components/shared/data-table";
import { useContacts } from "../hooks/use-contacts";
import { useCreateContact, useBatchContacts } from "../hooks/use-contact-mutations";
import { ContactForm } from "./contact-form";
import { ContactAvatar } from "./contact-avatar";
import type { ContactData } from "../hooks/use-contacts";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function ContactList() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations("contacts");
  const tc = useTranslations("common");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tagOpen, setTagOpen] = useState(false);
  const [tagValue, setTagValue] = useState("");

  const [page, setPage] = useState(1);

  const { data, isLoading } = useContacts(search ? { q: search } : {}, page);
  const createMutation = useCreateContact();
  const batchMutation = useBatchContacts();

  const contacts = data?.data ?? [];
  const pagination = data?.pagination;

  const handleBulkDelete = useCallback(() => {
    if (!confirm(t("confirmBulkDelete", { count: selectedIds.length }))) return;
    batchMutation.mutate(
      { action: "delete", ids: selectedIds },
      { onSuccess: () => setSelectedIds([]) },
    );
  }, [selectedIds, batchMutation]);

  const handleBulkTag = useCallback(() => {
    const tag = tagValue.trim();
    if (!tag) {
      toast.error(t("enterATag"));
      return;
    }
    batchMutation.mutate(
      { action: "update", ids: selectedIds, data: { tags: [tag] } },
      {
        onSuccess: () => {
          setSelectedIds([]);
          setTagOpen(false);
          setTagValue("");
        },
      },
    );
  }, [selectedIds, tagValue, batchMutation]);

  const handleCreate = useCallback(
    (formData: Record<string, unknown>) => {
      createMutation.mutate(formData as Parameters<typeof createMutation.mutate>[0], {
        onSuccess: () => setFormOpen(false),
      });
    },
    [createMutation],
  );

  const handleExportCsv = useCallback(async () => {
    const res = await fetch(`${API_URL}/api/v1/contacts/export/csv`, {
      credentials: "include",
    });
    if (!res.ok) {
      toast.error(t("exportFailed"));
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contacts.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("contactsExported"));
  }, []);

  const handleImportCsv = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setImporting(true);
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch(`${API_URL}/api/v1/contacts/import/csv`, {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        const result = await res.json();

        if (!res.ok) {
          toast.error(result.errors?.[0] ?? t("importFailed"));
          return;
        }

        queryClient.invalidateQueries({ queryKey: ["contacts"] });
        const msg = t("importedCount", { count: result.imported });
        toast.success(
          result.errors?.length
            ? `${msg} ${t("importErrors", { count: result.errors.length })}`
            : msg,
        );
        setImportOpen(false);
      } catch {
        toast.error(t("importFailed"));
      } finally {
        setImporting(false);
        e.target.value = "";
      }
    },
    [queryClient],
  );

  const columns: Column<ContactData>[] = [
    {
      key: "name",
      header: t("name"),
      render: (row) => (
        <div className="flex items-center gap-3">
          <ContactAvatar firstName={row.firstName} lastName={row.lastName} />
          <div className="flex flex-col">
            <span className="font-medium text-text-primary leading-tight">
              {row.firstName} {row.lastName ?? ""}
            </span>
            {row.title && (
              <span className="mt-0.5 text-xs text-text-tertiary">{row.title}</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: t("email"),
      render: (row) => (
        <span className="text-text-secondary">{row.email ?? "—"}</span>
      ),
    },
    {
      key: "phone",
      header: t("phone"),
      render: (row) => (
        <span className="text-text-secondary tabular-nums">{row.phone ?? "—"}</span>
      ),
      className: "hidden lg:table-cell",
    },
    {
      key: "tags",
      header: t("tags"),
      render: (row) => (
        <div className="flex gap-1.5">
          {(row.tags ?? []).slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      ),
      className: "hidden xl:table-cell",
    },
    {
      key: "createdAt",
      header: t("created"),
      render: (row) => (
        <span className="text-xs text-text-tertiary tabular-nums">
          {formatRelativeDate(row.createdAt)}
        </span>
      ),
      className: "hidden md:table-cell",
    },
  ];

  return (
    <div className="flex flex-col">
      <Header
        breadcrumbs={[{ label: t("title") }]}
        actions={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={handleExportCsv}>
              <Download size={16} />
              {t("exportCsv")}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setImportOpen(true)}>
              <Upload size={16} />
              {t("importCsv")}
            </Button>
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={16} />
              {t("addContact")}
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-5 p-6">
        {/* Search bar */}
        <div className="flex items-center gap-3">
          <div className="relative max-w-sm flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
            />
            <Input
              placeholder={t("searchPlaceholder")}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9"
            />
          </div>
        </div>

        <VirtualDataTable
          columns={columns}
          data={contacts}
          isLoading={isLoading}
          onRowClick={(row) => router.push(`/contacts/${row.id}`)}
          rowKey={(row) => row.id}
          page={pagination?.page ?? 1}
          totalPages={pagination?.totalPages ?? 1}
          total={pagination?.total ?? 0}
          pageSize={pagination?.pageSize ?? 15}
          onPageChange={setPage}
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          bulkActionBar={
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTagOpen(true)}
                disabled={batchMutation.isPending}
              >
                <Tag size={14} />
                {t("tagSelected")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleBulkDelete}
                disabled={batchMutation.isPending}
                className="text-error hover:bg-error/10"
              >
                <Trash2 size={14} />
                {t("deleteSelected")}
              </Button>
            </div>
          }
          emptyIcon={<Users size={40} strokeWidth={1.2} />}
          emptyTitle={t("noContacts")}
          emptyDescription={t("getStarted")}
          emptyAction={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={16} />
              {t("addContact")}
            </Button>
          }
        />
      </div>

      <ContactForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />

      <ImportCsvDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onFileSelect={handleImportCsv}
        isLoading={importing}
        fileInputRef={fileInputRef}
      />

      <Dialog open={tagOpen} onOpenChange={setTagOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("tagSelectedContacts")}</DialogTitle>
            <DialogDescription>
              {t("enterTagDescription", { count: selectedIds.length })}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Input
              placeholder={t("tagName")}
              value={tagValue}
              onChange={(e) => setTagValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleBulkTag()}
            />
            <Button
              onClick={handleBulkTag}
              disabled={!tagValue.trim() || batchMutation.isPending}
            >
              {t("applyTag")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface ImportCsvDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isLoading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

function ImportCsvDialog({
  open,
  onOpenChange,
  onFileSelect,
  isLoading,
  fileInputRef,
}: ImportCsvDialogProps) {
  const t = useTranslations("contacts");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("importContacts")}</DialogTitle>
          <DialogDescription>
            {t("importCsvDescription")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={onFileSelect}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
          >
            {isLoading ? t("importing") : t("chooseCsvFile")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
