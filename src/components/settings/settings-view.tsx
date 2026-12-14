"use client";

import { useState } from "react";
import { TabPanel } from "@/components/ui";
import { PillTabs } from "@/components/library/soft";
import { CompanyProfile } from "./company-profile";
import { TeamRoles } from "./team";
import { Billing } from "./billing";
import { Integrations } from "./integrations";
import { DataPrivacy } from "./data-privacy";

const tabs = [
  { id: "company", label: "Company profile" },
  { id: "team", label: "Team and roles", count: 5 },
  { id: "billing", label: "Billing" },
  { id: "integrations", label: "Integrations" },
  { id: "data", label: "Data and privacy" },
];

export function SettingsView() {
  const [tab, setTab] = useState("company");
  return (
    <div className="min-w-0 px-4 pb-8 md:px-6 md:pb-10">
      <p className="type-body-s mb-4 text-text-3">Delmar Mechanical, Capture plan. Changes apply to scoring and alerts on the next sync.</p>
      <PillTabs label="Settings sections" idBase="settings" tabs={tabs} value={tab} onChange={setTab} className="-mx-1 mb-4 md:mb-5" />
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} value={tab} idBase="settings" className="outline-offset-4">
          <div className="max-w-[1040px]">
            {t.id === "company" ? <CompanyProfile /> : null}
            {t.id === "team" ? <TeamRoles /> : null}
            {t.id === "billing" ? <Billing /> : null}
            {t.id === "integrations" ? <Integrations /> : null}
            {t.id === "data" ? <DataPrivacy /> : null}
          </div>
        </TabPanel>
      ))}
    </div>
  );
}
