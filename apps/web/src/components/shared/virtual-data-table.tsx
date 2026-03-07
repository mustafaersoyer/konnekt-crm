"use client";

import {
  useState,
  useCallback,
  useRef,
  type ReactNode,
  type CSSProperties,
} from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Pagination } from "@/components/shared/pagination";
import type { Column } from "@/components/shared/data-table";

const VIRTUAL_THRESHOLD = 50;
const DEFAULT_ROW_HEIGHT = 52;
const DEFAULT_OVERSCAN = 5;

interface VirtualDataTableProps<T> {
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
  virtualEnabled?: boolean;
  estimateSize?: number;
}

/* ------------------------------------------------------------------ */
/*  Shared sub-components                                             */
/* ------------------------------------------------------------------ */

function TableHeader<T>({
  columns,
  selectable,
  dataLength,
  selectedLength,
  toggleAll,
  sortKey,
  sortDirection,
  sticky,
}: {
  columns: Column<T>[];
  selectable: boolean;
  dataLength: number;
  selectedLength: number;
  toggleAll: () => void;
  sortKey?: string;
  sortDirection?: "ascending" | "descending";
  sticky?: boolean;
}) {
  return (
    <thead className={sticky ? "sticky top-0 z-1" : undefined}>
      <tr className="border-b border-border bg-surface-elevated/50">
        {selectable && (
          <th scope="col" className="w-10 px-4">
            <Checkbox
              checked={dataLength > 0 && selectedLength === dataLength}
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
  );
}

function TableRow<T>({
  row,
  id,
  columns,
  selectable,
  selected,
  toggleRow,
  onRowClick,
  style,
  rowRef,
  dataIndex,
}: {
  row: T;
  id: string;
  columns: Column<T>[];
  selectable: boolean;
  selected: string[];
  toggleRow: (id: string) => void;
  onRowClick?: (row: T) => void;
  style?: CSSProperties;
  rowRef?: (node: Element | null) => void;
  dataIndex?: number;
}) {
  return (
    <tr
      ref={rowRef}
      data-index={dataIndex}
      onClick={() => onRowClick?.(row)}
      className={cn(
        "h-[52px] border-b border-border-subtle last:border-b-0 transition-colors duration-100",
        onRowClick && "cursor-pointer hover:bg-primary-muted",
      )}
      style={style}
    >
      {selectable && (
        <td className="w-10 px-4" onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={selected.includes(id)}
            onCheckedChange={() => toggleRow(id)}
            aria-label="Select row"
          />
        </td>
      )}
      {columns.map((col) => (
        <td key={col.key} className={cn("px-4 text-text-primary", col.className)}>
          {col.render(row)}
        </td>
      ))}
    </tr>
  );
}

function BulkActionBar({
  selectable,
  selectedLength,
  bulkActionBar,
  className,
}: {
  selectable: boolean;
  selectedLength: number;
  bulkActionBar?: ReactNode;
  className?: string;
}) {
  if (!selectable || selectedLength === 0 || !bulkActionBar) return null;
  return (
    <div
      className={cn(
        "absolute -top-12 left-0 right-0 flex items-center justify-between rounded-lg border border-border bg-surface-elevated px-4 py-2 shadow-md",
        className,
      )}
    >
      <span className="text-sm text-text-secondary">
        {selectedLength} selected
      </span>
      {bulkActionBar}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main public component                                             */
/* ------------------------------------------------------------------ */

export function VirtualDataTable<T>({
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
  virtualEnabled,
  estimateSize = DEFAULT_ROW_HEIGHT,
}: VirtualDataTableProps<T>) {
  const shouldVirtualize = virtualEnabled ?? data.length > VIRTUAL_THRESHOLD;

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
    return <VirtualDataTableSkeleton columns={columns.length} rows={6} />;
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

  const shared = {
    columns,
    data,
    onRowClick,
    rowKey,
    selectable,
    selected,
    toggleRow,
    toggleAll,
    bulkActionBar,
    page,
    totalPages,
    total,
    pageSize,
    onPageChange,
    sortKey,
    sortDirection,
  } as const;

  if (!shouldVirtualize) {
    return <NonVirtualTable {...shared} />;
  }

  return <VirtualizedTable {...shared} estimateSize={estimateSize} />;
}

/* ------------------------------------------------------------------ */
/*  Internal table implementations                                    */
/* ------------------------------------------------------------------ */

interface InternalTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  rowKey: (row: T) => string;
  selectable: boolean;
  selected: string[];
  toggleRow: (id: string) => void;
  toggleAll: () => void;
  bulkActionBar?: ReactNode;
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange?: (page: number) => void;
  sortKey?: string;
  sortDirection?: "ascending" | "descending";
}

function NonVirtualTable<T>({
  columns,
  data,
  onRowClick,
  rowKey,
  selectable,
  selected,
  toggleRow,
  toggleAll,
  bulkActionBar,
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  sortKey,
  sortDirection,
}: InternalTableProps<T>) {
  return (
    <div className="relative">
      <BulkActionBar
        selectable={selectable}
        selectedLength={selected.length}
        bulkActionBar={bulkActionBar}
      />
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table">
            <TableHeader
              columns={columns}
              selectable={selectable}
              dataLength={data.length}
              selectedLength={selected.length}
              toggleAll={toggleAll}
              sortKey={sortKey}
              sortDirection={sortDirection}
            />
            <tbody>
              {data.map((row) => {
                const id = rowKey(row);
                return (
                  <TableRow
                    key={id}
                    row={row}
                    id={id}
                    columns={columns}
                    selectable={selectable}
                    selected={selected}
                    toggleRow={toggleRow}
                    onRowClick={onRowClick}
                  />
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

interface VirtualizedTableProps<T> extends InternalTableProps<T> {
  estimateSize: number;
}

function VirtualizedTable<T>({
  columns,
  data,
  onRowClick,
  rowKey,
  selectable,
  selected,
  toggleRow,
  toggleAll,
  bulkActionBar,
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  sortKey,
  sortDirection,
  estimateSize,
}: VirtualizedTableProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan: DEFAULT_OVERSCAN,
  });

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <div className="relative">
      <BulkActionBar
        selectable={selectable}
        selectedLength={selected.length}
        bulkActionBar={bulkActionBar}
        className="z-10"
      />
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table">
            <TableHeader
              columns={columns}
              selectable={selectable}
              dataLength={data.length}
              selectedLength={selected.length}
              toggleAll={toggleAll}
              sortKey={sortKey}
              sortDirection={sortDirection}
              sticky
            />
          </table>
        </div>

        <div
          ref={parentRef}
          className="overflow-auto"
          style={{ maxHeight: "calc(100vh - 280px)" }}
        >
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            <table className="w-full text-sm" role="presentation">
              <tbody>
                {virtualItems.map((virtualRow) => {
                  const row = data[virtualRow.index]!;
                  const id = rowKey(row);
                  return (
                    <TableRow
                      key={id}
                      row={row}
                      id={id}
                      columns={columns}
                      selectable={selectable}
                      selected={selected}
                      toggleRow={toggleRow}
                      onRowClick={onRowClick}
                      dataIndex={virtualRow.index}
                      rowRef={virtualizer.measureElement}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>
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

/* ------------------------------------------------------------------ */
/*  Skeleton                                                          */
/* ------------------------------------------------------------------ */

function VirtualDataTableSkeleton({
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
