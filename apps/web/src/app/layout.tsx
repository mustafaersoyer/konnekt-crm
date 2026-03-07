import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Providers } from "@/components/providers";
import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Relate CRM",
    template: "%s | Relate CRM",
  },
  description:
    "The open-source CRM built for modern teams. Contacts, companies, deals, tasks, tickets, automations, and analytics.",
  keywords: [
    "CRM",
    "open-source",
    "sales",
    "contacts",
    "deals",
    "pipeline",
    "self-hosted",
  ],
  authors: [{ name: "Relate" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Relate CRM",
    title: "Relate CRM — The Open-Source CRM Built for Modern Teams",
    description:
      "Contacts, companies, deals, tasks, tickets, automations, and analytics — everything your team needs.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Relate CRM",
    description: "The open-source CRM built for modern teams.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
