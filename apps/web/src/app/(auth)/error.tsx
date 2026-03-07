"use client";

import { ErrorDisplay } from "@/components/shared/error-display";

export default function AuthError({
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
      title="Authentication Error"
      message="Something went wrong during authentication. Please try again."
      maxWidth="max-w-sm"
      className="px-6"
    />
  );
}
