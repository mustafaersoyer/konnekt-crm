"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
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

const TAB_IDS = ["general", "pipeline", "custom-fields", "team", "api-keys", "webhooks", "email", "danger-zone"] as const;

type TabId = (typeof TAB_IDS)[number];

function useTabs() {
  const t = useTranslations("settings");
  return [
    { id: "general" as const, label: t("general") },
    { id: "pipeline" as const, label: t("pipelines") },
    { id: "custom-fields" as const, label: t("customFields") },
    { id: "team" as const, label: t("team") },
    { id: "api-keys" as const, label: t("apiKeys") },
    { id: "webhooks" as const, label: t("webhooks") },
    { id: "email" as const, label: t("emailSettings") },
    { id: "danger-zone" as const, label: t("dangerZone") },
  ];
}

export function SettingsPage() {
  const t = useTranslations("settings");
  const tabs = useTabs();
  const [activeTab, setActiveTab] = useState<TabId>("general");

  return (
    <div className="flex flex-col">
      <Header breadcrumbs={[{ label: t("title") }]} />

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
