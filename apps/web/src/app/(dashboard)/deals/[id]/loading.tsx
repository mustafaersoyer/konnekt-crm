import { Skeleton } from "@/components/ui/skeleton";

export default function DealDetailLoading() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-32 rounded" />
      </div>
      <div className="flex flex-col gap-6 p-4 lg:flex-row">
        <div className="flex-1 space-y-6">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start gap-5">
              <Skeleton className="h-14 w-14 shrink-0 rounded-lg" />
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-6 w-48 rounded" />
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-4 w-24 rounded" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-surface p-4">
            <Skeleton className="h-4 w-40 rounded" />
          </div>
        </div>
        <aside className="w-full lg:w-80">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex flex-col gap-5">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-4 w-28 rounded" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
