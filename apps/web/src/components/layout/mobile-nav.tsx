"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { workspace, tracker, tools, NavGroup } from "./sidebar";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    const timer = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      cancelAnimationFrame(timer);
    };
  }, [open, onOpenChange]);

  const close = () => onOpenChange(false);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-200 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={close}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 ease-out lg:hidden",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Header */}
        <div className="flex h-11 items-center justify-between border-b border-sidebar-border px-3">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-white">
              N
            </div>
            <span className="truncate text-[12.5px] font-semibold text-sidebar-text-active">
              Relate CRM
            </span>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close navigation menu"
            className="flex h-7 w-7 items-center justify-center rounded-md text-sidebar-text transition-colors hover:bg-sidebar-hover hover:text-sidebar-text-active"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-2 py-3" role="navigation" aria-label="Main navigation">
          <NavGroup label="Workspace" items={workspace} pathname={pathname} onNavigate={close} />
          <NavGroup label="CRM" items={tracker} pathname={pathname} onNavigate={close} />
          <NavGroup label="Tools" items={tools} pathname={pathname} onNavigate={close} />
        </nav>

        {/* Bottom */}
        <div className="border-t border-sidebar-border px-2 py-2">
          <div className="mb-2 flex items-center justify-center gap-3">
            <ThemeToggle compact />
            <LocaleSwitcher compact />
          </div>
          <Link
            href="/settings"
            onClick={close}
            aria-current={pathname.startsWith("/settings") ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2 py-[5px] text-[12.5px] transition-colors duration-100",
              pathname.startsWith("/settings")
                ? "bg-sidebar-active font-medium text-sidebar-text-active"
                : "text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-active",
            )}
          >
            <Settings size={15} strokeWidth={1.5} />
            Settings
          </Link>

          <button
            type="button"
            className="mt-1 flex w-full items-center gap-2.5 rounded-md px-2 py-[5px] text-left transition-colors duration-100 hover:bg-sidebar-hover"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-entity-contacts/20 text-[9px] font-bold text-entity-contacts">
              DU
            </div>
            <span className="truncate text-[12px] text-sidebar-text">Dev User</span>
          </button>
        </div>
      </div>
    </>
  );
}
