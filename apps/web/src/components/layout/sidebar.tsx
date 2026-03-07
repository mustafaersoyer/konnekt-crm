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
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { useAuthStore } from "@/stores/auth.store";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";
import { useTranslations } from "next-intl";

export const workspace = [
  { labelKey: "home", href: "/", icon: LayoutDashboard },
];

export const tracker = [
  { labelKey: "contacts", href: "/contacts", icon: Users },
  { labelKey: "companies", href: "/companies", icon: Building2 },
  { labelKey: "deals", href: "/deals", icon: TrendingUp },
];

export const tools = [
  { labelKey: "tasks", href: "/tasks", icon: CheckSquare },
  { labelKey: "tickets", href: "/tickets", icon: LifeBuoy },
  { labelKey: "automations", href: "/automations", icon: Zap },
];

export type NavItem = (typeof workspace)[number];

export function NavGroup({ label, items, pathname, onNavigate }: { label: string; items: typeof workspace; pathname: string; onNavigate?: () => void }) {
  const t = useTranslations("navigation");

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <div className="flex flex-col gap-px" role="group" aria-label={label}>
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
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2 py-[5px] text-[12.5px] transition-colors duration-100",
              active
                ? "bg-sidebar-active font-medium text-sidebar-text-active"
                : "text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-active",
            )}
          >
            <Icon size={15} strokeWidth={active ? 2 : 1.5} className={active ? "text-primary" : ""} />
            {t(item.labelKey)}
          </Link>
        );
      })}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const tNav = useTranslations("navigation");
  const tAuth = useTranslations("auth");

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  async function handleLogout() {
    try {
      await fetchWithAuth(`${API_URL}/api/v1/auth/logout`, { method: "POST" });
    } catch {
      // proceed with client-side logout regardless
    }
    logout();
  }

  return (
    <aside className="hidden w-(--sidebar-width) shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex" role="navigation" aria-label="Main navigation">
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
        <NavGroup label={tNav("workspace")} items={workspace} pathname={pathname} />
        <NavGroup label={tNav("crm")} items={tracker} pathname={pathname} />
        <NavGroup label={tNav("tools")} items={tools} pathname={pathname} />
      </nav>

      {/* Bottom */}
      <div className="border-t border-sidebar-border px-2 py-2">
        <div className="mb-2 flex items-center justify-center gap-3">
          <ThemeToggle compact />
          <LocaleSwitcher compact />
        </div>
        <Link
          href="/settings"
          aria-current={pathname.startsWith("/settings") ? "page" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-md px-2 py-[5px] text-[12.5px] transition-colors duration-100",
            pathname.startsWith("/settings")
              ? "bg-sidebar-active font-medium text-sidebar-text-active"
              : "text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-active",
          )}
        >
          <Settings size={15} strokeWidth={1.5} />
          {tNav("settings")}
        </Link>

        {/* User */}
        <div className="mt-1 flex items-center gap-1">
          <div className="flex flex-1 items-center gap-2.5 rounded-md px-2 py-[5px]">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-entity-contacts/20 text-[9px] font-bold text-entity-contacts">
              {initials}
            </div>
            <span className="truncate text-[12px] text-sidebar-text">
              {user?.name ?? tNav("loading")}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sidebar-text/60 transition-colors hover:bg-sidebar-hover hover:text-sidebar-text"
            aria-label={tAuth("signOut")}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
