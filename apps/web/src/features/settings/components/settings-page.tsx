"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { cn } from "@/lib/utils";
import { GeneralSettings } from "./general-settings";
import { PipelineSettings } from "./pipeline-settings";
import { CustomFieldsSettings } from "./custom-fields-settings";
import { TeamSettings } from "./team-settings";
import { ApiKeysSettings } from "./api-keys-settings";
import { WebhooksSettings } from "./webhooks-settings";
import { EmailSettings } from "./email-settings";
import { DangerZoneSettings } from "./danger-zone-settings";

const tabs = [
  { id: "general", label: "General" },
  { id: "pipeline", label: "Pipeline" },
  { id: "custom-fields", label: "Custom Fields" },
  { id: "team", label: "Team" },
  { id: "api-keys", label: "API Keys" },
  { id: "webhooks", label: "Webhooks" },
  { id: "email", label: "Email" },
  { id: "danger-zone", label: "Danger Zone" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("general");

  return (
    <div className="flex flex-col">
      <Header breadcrumbs={[{ label: "Settings" }]} />

      <div className="flex flex-col gap-6 p-4">
        {/* Tab navigation */}
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-md px-4 py-2 text-[13px] font-medium transition-all",
                activeTab === tab.id
                  ? "bg-surface text-text-primary"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "general" && <GeneralSettings />}
        {activeTab === "pipeline" && <PipelineSettings />}
        {activeTab === "custom-fields" && <CustomFieldsSettings />}
        {activeTab === "team" && <TeamSettings />}
        {activeTab === "api-keys" && <ApiKeysSettings />}
        {activeTab === "webhooks" && <WebhooksSettings />}
        {activeTab === "email" && <EmailSettings />}
        {activeTab === "danger-zone" && <DangerZoneSettings />}
      </div>
    </div>
  );
}
