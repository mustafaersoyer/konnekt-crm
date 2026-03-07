"use client";

import { use } from "react";
import { CompanyDetail } from "@/features/companies/components/company-detail";

export default function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <CompanyDetail id={id} />;
}
