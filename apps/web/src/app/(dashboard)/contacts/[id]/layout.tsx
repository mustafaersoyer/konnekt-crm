import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact Details" };

export default function ContactDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
