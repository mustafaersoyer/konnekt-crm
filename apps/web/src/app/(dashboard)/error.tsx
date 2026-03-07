"use client";

import { ErrorDisplay } from "@/components/shared/error-display";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorDisplay
      error={error}
      reset={reset}
      message="We encountered an error while loading this page. This has been logged and our team will look into it."
      showHomeLink
      className="p-6"
    />
  );
}
