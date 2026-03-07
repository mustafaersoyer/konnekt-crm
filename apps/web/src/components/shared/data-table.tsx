"use client";

import { useState, useCallback, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Pagination } from "@/components/shared/pagination";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyIcon?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRowClick?: (row: T) => void;
  rowKey: (row: T) => string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  bulkActionBar?: ReactNode;
  page?: number;
  totalPages?: number;
  total?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  sortKey?: string;
  sortDirection?: "ascending" | "descending";
}

export function DataTable<T>({
  columns,
  data,
  isLoading,
  emptyIcon,
  emptyTitle = "No data found",
  emptyDescription,
  emptyAction,
  onRowClick,
  rowKey,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkActionBar,
  page = 1,
  totalPages = 1,
  total = 0,
  pageSize = 15,
  onPageChange,
  sortKey,
  sortDirection,
}: DataTableProps<T>) {
  const [internalSelected, setInternalSelected] = useState<Set<string>>(new Set());
  const selected = onSelectionChange ? selectedIds : Array.from(internalSelected);
  const setSelected = useCallback(
    (ids: string[]) => {
      if (onSelectionChange) {
        onSelectionChange(ids);
      } else {
        setInternalSelected(new Set(ids));
      }
    },
    [onSelectionChange],
  );

  const toggleRow = useCallback(
    (id: string) => {
      const next = new Set(selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setSelected(Array.from(next));
    },
    [selected, setSelected],
  );

  const toggleAll = useCallback(() => {
    if (selected.length === data.length) {
      setSelected([]);
    } else {
      setSelected(data.map((r) => rowKey(r)));
    }
  }, [data, rowKey, selected.length, setSelected]);
  if (isLoading) {
    return <DataTableSkeleton columns={columns.length} rows={6} />;
  }

  if (data.length === 0 && page === 1) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface py-20">
        {emptyIcon && (
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-lg bg-muted text-text-tertiary">
            {emptyIcon}
          </div>
        )}
        <h3 className="text-base font-semibold text-text-primary">
          {emptyTitle}
        </h3>
        {emptyDescription && (
          <p className="mt-1.5 text-sm text-text-secondary">{emptyDescription}</p>
        )}
        {emptyAction && <div className="mt-5">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="relative">
      {selectable && selected.length > 0 && bulkActionBar && (
        <div className="absolute -top-12 left-0 right-0 flex items-center justify-between rounded-lg border border-border bg-surface-elevated px-4 py-2 shadow-md">
          <span className="text-sm text-text-secondary">
            {selected.length} selected
          </span>
          {bulkActionBar}
        </div>
      )}
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/50">
                {selectable && (
                  <th scope="col" className="w-10 px-4">
                    <Checkbox
                      checked={data.length > 0 && selected.length === data.length}
                      onCheckedChange={() => toggleAll()}
                      aria-label="Select all"
                    />
                  </th>
                )}
                {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={
                    col.sortable && sortKey === col.key
                      ? sortDirection
                      : col.sortable
                        ? "none"
                        : undefined
                  }
                  className={cn(
                    "h-10 px-4 text-left text-[11px] font-semibold uppercase tracking-wider text-text-tertiary",
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const id = rowKey(row);
              return (
              <tr
                key={id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "h-[52px] border-b border-border-subtle last:border-b-0 transition-colors duration-100",
                  onRowClick && "cursor-pointer hover:bg-primary-muted",
                )}
              >
                {selectable && (
                  <td
                    className="w-10 px-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={selected.includes(id)}
                      onCheckedChange={() => toggleRow(id)}
                      aria-label="Select row"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn("px-4 text-text-primary", col.className)}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
            })}
          </tbody>
        </table>
      </div>
      {onPageChange && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          onPageChange={onPageChange}
        />
      )}
      </div>
    </div>
  );
}

function DataTableSkeleton({
  columns,
  rows,
}: {
  columns: number;
  rows: number;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="border-b border-border bg-surface-elevated/50 px-4 py-3">
        <div className="flex gap-12">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-20 rounded" />
          ))}
        </div>
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-12 border-b border-border-subtle px-4 py-4 last:border-b-0"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="h-2.5 w-20 rounded" />
            </div>
          </div>
          {Array.from({ length: columns - 1 }).map((_, j) => (
            <Skeleton key={j} className="h-3.5 w-24 rounded" />
          ))}
        </div>
      ))}
    </div>
  );
}
