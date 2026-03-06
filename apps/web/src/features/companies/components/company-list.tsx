"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { useCompanies } from "../hooks/use-companies";
import { useCreateCompany } from "../hooks/use-company-mutations";
import { CompanyForm } from "./company-form";
import { CompanyAvatar } from "./company-avatar";
import type { CompanyData } from "../hooks/use-companies";

export function CompanyList() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading } = useCompanies(
    search ? { q: search } : {},
  );
  const createMutation = useCreateCompany();

  const companies = data?.data ?? [];

  const handleCreate = useCallback(
    (formData: Record<string, unknown>) => {
      createMutation.mutate(formData as Parameters<typeof createMutation.mutate>[0], {
        onSuccess: () => setFormOpen(false),
      });
    },
    [createMutation],
  );

  const columns: Column<CompanyData>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div className="flex items-center gap-3">
          <CompanyAvatar name={row.name} logoUrl={row.logoUrl} />
          <div className="flex flex-col">
            <span className="font-medium text-text-primary leading-tight">
              {row.name}
            </span>
            {row.domain && (
              <span className="mt-0.5 text-xs text-text-tertiary">{row.domain}</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "industry",
      header: "Industry",
      render: (row) => (
        <span className="text-text-secondary">{row.industry ?? "—"}</span>
      ),
      className: "hidden lg:table-cell",
    },
    {
      key: "size",
      header: "Size",
      render: (row) => (
        <span className="text-text-secondary">{row.size ?? "—"}</span>
      ),
      className: "hidden xl:table-cell",
    },
    {
      key: "phone",
      header: "Phone",
      render: (row) => (
        <span className="text-text-secondary tabular-nums">{row.phone ?? "—"}</span>
      ),
      className: "hidden md:table-cell",
    },
    {
      key: "createdAt",
      header: "Created",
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
        breadcrumbs={[{ label: "Companies" }]}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            New Company
          </Button>
        }
      />

      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-center gap-3">
          <div className="relative max-w-sm flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
            />
            <Input
              placeholder="Search companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={companies}
          isLoading={isLoading}
          onRowClick={(row) => router.push(`/companies/${row.id}`)}
          rowKey={(row) => row.id}
          totalLabel={companies.length > 0 ? `${companies.length} compan${companies.length === 1 ? "y" : "ies"}` : undefined}
          emptyIcon={<Building2 size={40} strokeWidth={1.2} />}
          emptyTitle="No companies yet"
          emptyDescription="Get started by creating your first company."
          emptyAction={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={16} />
              New Company
            </Button>
          }
        />
      </div>

      <CompanyForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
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
