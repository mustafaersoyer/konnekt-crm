"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Settings,
  UserPlus,
  Plus,
  CornerDownLeft,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui.store";
import { workspace, tracker, tools } from "@/components/layout/sidebar";

interface CommandItem {
  id: string;
  label: string;
  icon: LucideIcon;
  group: string;
  shortcut?: string;
  action: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const open = useUIStore((s) => s.commandPaletteOpen);
  const toggle = useUIStore((s) => s.toggleCommandPalette);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    if (open) toggle();
  }, [open, toggle]);

  const navigate = useCallback(
    (href: string) => {
      close();
      router.push(href);
    },
    [close, router],
  );

  const navShortcuts: Record<string, string> = {
    "/": "G H",
    "/contacts": "G C",
    "/companies": "G O",
    "/deals": "G D",
    "/tasks": "G T",
    "/tickets": "G K",
  };

  const navItems: CommandItem[] = [...workspace, ...tracker, ...tools].map(
    (item) => ({
      id: item.href,
      label: item.labelKey,
      icon: item.icon,
      group: "Navigation",
      shortcut: navShortcuts[item.href],
      action: () => navigate(item.href),
    }),
  );

  const items: CommandItem[] = [
    ...navItems,
    { id: "settings", label: "Settings", icon: Settings, group: "Navigation", action: () => navigate("/settings") },
    { id: "create-contact", label: "Create Contact", icon: UserPlus, group: "Actions", action: () => navigate("/contacts/new") },
    { id: "create-deal", label: "Create Deal", icon: Plus, group: "Actions", action: () => navigate("/deals/new") },
    { id: "create-task", label: "Create Task", icon: Plus, group: "Actions", action: () => navigate("/tasks/new") },
    { id: "create-ticket", label: "Create Ticket", icon: Plus, group: "Actions", action: () => navigate("/tickets/new") },
  ];

  const filtered = query.trim()
    ? items.filter((item) =>
        item.label.toLowerCase().includes(query.toLowerCase()),
      )
    : items;

  const groups = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    (acc[item.group] ??= []).push(item);
    return acc;
  }, {});

  const groupOrder = ["Navigation", "Actions", "Recent"];
  const orderedGroups = groupOrder
    .filter((g) => groups[g]?.length)
    .map((g) => ({ label: g, items: groups[g]! }));

  const flatItems = orderedGroups.flatMap((g) => g.items);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    function handleGlobalKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        toggle();
      }
    }
    document.addEventListener("keydown", handleGlobalKey);
    return () => document.removeEventListener("keydown", handleGlobalKey);
  }, [toggle]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      } else if (e.key === "Enter" && flatItems[activeIndex]) {
        e.preventDefault();
        flatItems[activeIndex].action();
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    },
    [flatItems, activeIndex, close],
  );

  useEffect(() => {
    const active = listRef.current?.querySelector("[data-active='true']");
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  let itemCounter = 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
        onClick={close}
      />

      <div
        className="relative z-50 w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface-elevated shadow-2xl animate-in fade-in zoom-in-95 duration-150"
        onKeyDown={handleKeyDown}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search size={16} className="shrink-0 text-text-tertiary" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search…"
            className="h-12 flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-text-tertiary sm:inline-block">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[320px] overflow-y-auto p-2">
          {flatItems.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-text-tertiary">
              No results found.
            </div>
          ) : (
            orderedGroups.map((group) => (
              <div key={group.label} className="mb-1 last:mb-0">
                <div className="mb-0.5 px-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary/60">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const idx = itemCounter++;
                  const isActive = idx === activeIndex;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-active={isActive}
                      onClick={item.action}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-[7px] text-left text-[12.5px] transition-colors duration-75",
                        isActive
                          ? "bg-primary/10 text-text-primary"
                          : "text-text-secondary hover:text-text-primary",
                      )}
                    >
                      <Icon size={15} strokeWidth={1.5} className={isActive ? "text-primary" : ""} />
                      <span className="flex-1">{item.label}</span>
                      {item.shortcut && (
                        <kbd className="ml-auto text-[10px] font-medium tracking-wide text-text-tertiary">
                          {item.shortcut}
                        </kbd>
                      )}
                      {isActive && (
                        <CornerDownLeft size={12} className="ml-1 text-text-tertiary" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}

          {/* Recent group placeholder */}
          {!query.trim() && (
            <div className="mb-1">
              <div className="mb-0.5 px-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary/60">
                Recent
              </div>
              <div className="px-2.5 py-3 text-center text-[12px] text-text-tertiary">
                No recent items
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 border-t border-border px-4 py-2 text-[10px] text-text-tertiary">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-medium">↑↓</kbd>
            navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-medium">↵</kbd>
            select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-medium">esc</kbd>
            close
          </span>
        </div>
      </div>
    </div>
  );
}
