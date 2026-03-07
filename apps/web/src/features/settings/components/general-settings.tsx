"use client";

import { useTranslations } from "next-intl";
import { Building2, Globe, BadgeDollarSign, Palette } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

interface SettingRow {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: React.ReactNode;
}

export function GeneralSettings() {
  const t = useTranslations("settings");

  const settings: SettingRow[] = [
    { icon: Building2, label: t("workspaceName"), value: "My Workspace" },
    { icon: Globe, label: t("timezone"), value: "UTC" },
    { icon: BadgeDollarSign, label: t("currency"), value: "EUR" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-border bg-surface p-6">
        <h3 className="text-sm font-semibold text-text-primary">{t("appearance")}</h3>
        <p className="mt-1 text-xs text-text-tertiary">
          {t("appearanceDescription")}
        </p>
        <div className="mt-4 flex items-center gap-3">
          <Palette size={16} className="text-text-tertiary" />
          <ThemeToggle />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <h3 className="text-sm font-semibold text-text-primary">{t("workspaceSettings")}</h3>
        <p className="mt-1 text-xs text-text-tertiary">
          {t("workspaceSettingsDescription")}
        </p>

        <div className="mt-6 flex flex-col divide-y divide-border">
        {settings.map((setting) => {
          const Icon = setting.icon;
          return (
            <div key={setting.label} className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <Icon size={16} className="text-text-tertiary" />
                <span className="text-[13px] font-medium text-text-primary">{setting.label}</span>
              </div>
              <span className="text-[13px] text-text-secondary">{setting.value}</span>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
