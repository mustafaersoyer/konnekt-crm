"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  TrendingUp,
  CheckSquare,
  LifeBuoy,
  Zap,
  Settings,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

const workspace = [
  { label: "Home", href: "/", icon: LayoutDashboard },
];

const tracker = [
  { label: "Contacts", href: "/contacts", icon: Users },
  { label: "Companies", href: "/companies", icon: Building2 },
  { label: "Deals", href: "/deals", icon: TrendingUp },
];

const tools = [
  { label: "Tasks", href: "/tasks", icon: CheckSquare },
  { label: "Tickets", href: "/tickets", icon: LifeBuoy },
  { label: "Automations", href: "/automations", icon: Zap },
];

function NavGroup({ label, items, pathname }: { label: string; items: typeof workspace; pathname: string }) {
  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <div className="flex flex-col gap-px">
      <span className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-sidebar-text/60">
        {label}
      </span>
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2 py-[5px] text-[12.5px] transition-colors duration-100",
              active
                ? "bg-sidebar-active font-medium text-sidebar-text-active"
                : "text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-active",
            )}
          >
            <Icon size={15} strokeWidth={active ? 2 : 1.5} className={active ? "text-primary" : ""} />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-(--sidebar-width) shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      {/* Workspace header */}
      <div className="flex h-11 items-center gap-2 border-b border-sidebar-border px-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-white">
          N
        </div>
        <span className="flex-1 truncate text-[12.5px] font-semibold text-sidebar-text-active">
          Relate CRM
        </span>
        <ChevronDown size={12} className="text-sidebar-text" />
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-2 py-3">
        <NavGroup label="Workspace" items={workspace} pathname={pathname} />
        <NavGroup label="CRM" items={tracker} pathname={pathname} />
        <NavGroup label="Tools" items={tools} pathname={pathname} />
      </nav>

      {/* Bottom */}
      <div className="border-t border-sidebar-border px-2 py-2">
        <Link
          href="/settings"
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

        {/* User */}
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
    </aside>
  );
}
