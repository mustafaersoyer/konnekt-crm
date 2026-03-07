import type { Metadata } from "next";

export const metadata: Metadata = { title: "Deal Details" };

export default function DealDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
