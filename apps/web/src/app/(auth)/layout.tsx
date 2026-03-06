export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="relative hidden w-1/2 shrink-0 bg-sidebar lg:flex lg:flex-col lg:justify-between lg:p-10">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-white">
            N
          </div>
          <span className="text-[13px] font-semibold text-text-primary">Relate CRM</span>
        </div>

        {/* Center text */}
        <div className="max-w-sm">
          <h1 className="text-[32px] font-bold leading-tight tracking-tight text-text-primary">
            Everything you need for your{" "}
            <span className="text-primary">CRM.</span>
          </h1>
          <p className="mt-4 text-[14px] leading-relaxed text-text-secondary">
            Track contacts, manage deals, automate workflows. Built for teams who ship fast.
          </p>
        </div>

        <p className="text-[11px] text-text-tertiary">
          &copy; {new Date().getFullYear()} Relate CRM
        </p>
      </div>

      {/* Right: form */}
      <div className="flex flex-1 items-center justify-center bg-background px-6">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
