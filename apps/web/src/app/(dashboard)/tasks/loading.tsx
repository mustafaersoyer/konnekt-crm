import { Skeleton } from "@/components/ui/skeleton";

export default function TasksLoading() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-20 rounded" />
      </div>
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-72 rounded-md" />
        </div>
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3"
            >
              <Skeleton className="h-5 w-5 rounded" />
              <Skeleton className="h-3.5 w-48 rounded" />
              <div className="ml-auto flex gap-3">
                <Skeleton className="h-3 w-16 rounded" />
                <Skeleton className="h-3 w-20 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
