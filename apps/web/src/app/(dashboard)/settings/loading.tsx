import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-6">
        <Skeleton className="h-4 w-24 rounded" />
      </div>
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6">
          <Skeleton className="h-5 w-40 rounded" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-9 w-full max-w-md rounded-md" />
            <Skeleton className="h-9 w-full max-w-md rounded-md" />
            <Skeleton className="h-9 w-full max-w-md rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
