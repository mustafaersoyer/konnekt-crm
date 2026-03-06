"use client";

import { Building2, Globe, BadgeDollarSign } from "lucide-react";

interface SettingRow {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
}

const settings: SettingRow[] = [
  { icon: Building2, label: "Workspace Name", value: "My Workspace" },
  { icon: Globe, label: "Timezone", value: "UTC" },
  { icon: BadgeDollarSign, label: "Default Currency", value: "EUR" },
];

export function GeneralSettings() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <h3 className="text-sm font-semibold text-text-primary">Workspace Settings</h3>
      <p className="mt-1 text-xs text-text-tertiary">
        Manage your workspace preferences.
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
  );
}
