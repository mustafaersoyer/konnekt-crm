"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { AuthGuard } from "@/components/auth-guard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>

        <Sidebar />
        <MobileNav open={mobileNavOpen} onOpenChange={setMobileNavOpen} />

        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Mobile header bar */}
          <div className="flex h-11 items-center border-b border-border px-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
              aria-label="Open navigation menu"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>
            <div className="ml-2 flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-white">
              N
            </div>
            <span className="ml-1.5 truncate text-[12.5px] font-semibold text-text-primary">
              Relate CRM
            </span>
          </div>

          <main id="main-content" className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto">{children}</div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
