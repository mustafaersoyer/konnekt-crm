"use client";

import { use } from "react";
import { TaskDetail } from "@/features/tasks/components/task-detail";

export default function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <TaskDetail id={id} />;
}
