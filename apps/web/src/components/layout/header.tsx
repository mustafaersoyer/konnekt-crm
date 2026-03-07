"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { type ReactNode } from "react";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

interface HeaderProps {
  breadcrumbs?: { label: string; href?: string }[];
  actions?: ReactNode;
}

export function Header({ breadcrumbs = [], actions }: HeaderProps) {
  return (
    <header className="flex h-11 shrink-0 items-center justify-between border-b border-border px-4">
      <nav aria-label="Breadcrumb" className="text-[12px]">
        <ol className="flex items-center gap-1">
          {breadcrumbs.map((crumb, i) => {
            const isLast = i === breadcrumbs.length - 1;
            return (
              <li key={crumb.label} className="flex items-center gap-1">
                {i > 0 && (
                  <ChevronRight size={10} className="text-text-tertiary" aria-hidden="true" />
                )}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="text-text-tertiary transition-colors hover:text-text-secondary"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={isLast ? "font-medium text-text-primary" : "text-text-tertiary"}
                    {...(isLast ? { "aria-current": "page" as const } : {})}
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="flex items-center gap-1.5">
        <NotificationBell />
        {actions}
      </div>
    </header>
  );
}
