"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  TrendingUp,
  CheckSquare,
  LifeBuoy,
  Users,
  Check,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useNotifications,
  type NotificationType,
} from "../hooks/use-notifications";

const typeIconMap: Record<NotificationType, LucideIcon> = {
  deal: TrendingUp,
  task: CheckSquare,
  ticket: LifeBuoy,
  contact: Users,
};

const typeColorMap: Record<NotificationType, string> = {
  deal: "text-entity-deals",
  task: "text-entity-tasks",
  ticket: "text-entity-tickets",
  contact: "text-entity-contacts",
};

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { notifications, unreadCount, markAsRead, markAllAsRead, timeAgo } =
    useNotifications();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-7 w-7 items-center justify-center rounded-md text-text-secondary transition-colors duration-100 hover:bg-muted hover:text-text-primary"
      >
        <Bell size={15} strokeWidth={1.5} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
        )}
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          className="absolute right-0 top-full z-50 mt-1.5 w-[340px] overflow-hidden rounded-lg border border-border bg-surface-elevated shadow-lg animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <span className="text-[12.5px] font-semibold text-text-primary">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-[11px] text-primary transition-colors hover:text-primary/80"
              >
                <Check size={12} />
                Mark all as read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-text-tertiary">
                <Bell size={24} strokeWidth={1.2} />
                <span className="text-[12.5px]">No notifications yet</span>
              </div>
            ) : (
              notifications.map((notification) => {
                const Icon = typeIconMap[notification.type];
                const colorClass = typeColorMap[notification.type];
                return (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => markAsRead(notification.id)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-75 hover:bg-muted/50",
                      !notification.read && "bg-primary/3",
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted",
                        colorClass,
                      )}
                    >
                      <Icon size={14} strokeWidth={1.5} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "truncate text-[12.5px]",
                            notification.read
                              ? "text-text-secondary"
                              : "font-medium text-text-primary",
                          )}
                        >
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11.5px] text-text-tertiary">
                        {notification.description}
                      </p>
                      <span className="mt-1 text-[10.5px] text-text-tertiary/70">
                        {timeAgo(notification.createdAt)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="border-t border-border px-4 py-2 text-center">
              <button
                type="button"
                className="text-[11.5px] text-primary transition-colors hover:text-primary/80"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
