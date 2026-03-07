import { useState, useCallback } from "react";

export type NotificationType = "deal" | "task" | "ticket" | "contact";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  createdAt: Date;
  read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "deal",
    title: "New deal created",
    description: 'Acme Corp — $25,000 deal moved to "Qualified"',
    createdAt: new Date(Date.now() - 2 * 60 * 1000),
    read: false,
  },
  {
    id: "2",
    type: "task",
    title: "Task due soon",
    description: "Follow up with Jane Doe is due in 1 hour",
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    read: false,
  },
  {
    id: "3",
    type: "contact",
    title: "Contact updated",
    description: "John Smith's email was updated",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: false,
  },
  {
    id: "4",
    type: "ticket",
    title: "Ticket assigned to you",
    description: 'Support ticket #412 — "Login issue" needs attention',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    read: true,
  },
  {
    id: "5",
    type: "deal",
    title: "Deal won!",
    description: "Globex Corp deal closed for $42,000",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    read: true,
  },
];

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function useNotifications() {
  const [notifications, setNotifications] =
    useState<Notification[]>(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    timeAgo,
  };
}
