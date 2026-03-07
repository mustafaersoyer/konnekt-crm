"use client";

import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface ErrorDisplayProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  message?: string;
  showHomeLink?: boolean;
  className?: string;
  maxWidth?: string;
}

export function ErrorDisplay({
  error,
  reset,
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again or contact support if the problem persists.",
  showHomeLink = false,
  className,
  maxWidth = "max-w-md",
}: ErrorDisplayProps) {
  return (
    <div className={cn("flex flex-1 items-center justify-center", className)}>
      <div
        className={cn(
          "flex flex-col items-center gap-4 text-center",
          maxWidth,
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <AlertTriangle
            size={20}
            className="text-red-600 dark:text-red-400"
          />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
        <p className="text-sm leading-relaxed text-text-secondary">{message}</p>
        {error.digest && (
          <p className="font-mono text-xs text-text-tertiary">
            Error ID: {error.digest}
          </p>
        )}
        <div className="mt-2 flex gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90"
          >
            <RefreshCw size={14} />
            Try again
          </button>
          {showHomeLink && (
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface"
            >
              <Home size={14} />
              Go home
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
