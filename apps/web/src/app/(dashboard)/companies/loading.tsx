import { Skeleton } from "@/components/ui/skeleton";

export default function CompaniesLoading() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-28 rounded" />
      </div>
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-72 rounded-md" />
        </div>
        <ListTableSkeleton columns={4} rows={8} />
      </div>
    </div>
  );
}

function ListTableSkeleton({ columns, rows }: { columns: number; rows: number }) {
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
