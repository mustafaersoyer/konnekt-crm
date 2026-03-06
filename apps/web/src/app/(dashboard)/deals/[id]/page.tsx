"use client";

import { use } from "react";
import { DealDetail } from "@/features/deals/components/deal-detail";

export default function DealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <DealDetail id={id} />;
}
