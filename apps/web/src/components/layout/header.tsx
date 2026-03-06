"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { type ReactNode } from "react";

interface HeaderProps {
  breadcrumbs?: { label: string; href?: string }[];
  actions?: ReactNode;
}

export function Header({ breadcrumbs = [], actions }: HeaderProps) {
  return (
    <header className="flex h-11 shrink-0 items-center justify-between border-b border-border px-4">
      <nav className="flex items-center gap-1 text-[12px]">
        {breadcrumbs.map((crumb, i) => {
          const isLast = i === breadcrumbs.length - 1;
          return (
            <span key={crumb.label} className="flex items-center gap-1">
              {i > 0 && (
                <ChevronRight size={10} className="text-text-tertiary" />
              )}
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="text-text-tertiary transition-colors hover:text-text-secondary"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className={isLast ? "font-medium text-text-primary" : "text-text-tertiary"}>
                  {crumb.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>

      {actions && <div className="flex items-center gap-1.5">{actions}</div>}
    </header>
  );
}
