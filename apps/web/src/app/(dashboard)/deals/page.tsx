import type { Metadata } from "next";
import { KanbanBoard } from "@/features/deals/components/kanban-board";

export const metadata: Metadata = { title: "Deals" };

export default function DealsPage() {
  return <KanbanBoard />;
}
