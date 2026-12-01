"use client";

import { useState } from "react";
import type { QuickActionsPanelData } from "@/types/employerIntegrations";
import { RailCard } from "@/components/patterns/RailCard";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Toggle } from "@/components/ui/Toggle";
import styles from "./IntegrationsQuickActions.module.css";

type Props = {
  data: QuickActionsPanelData;
  onViewActivity?: () => void;
};

/** Right-rail Quick Actions Organism pairing SectionHeader + RailCard variant="actions". */
export function IntegrationsQuickActions({ data, onViewActivity }: Props) {
  const [autoSync, setAutoSync] = useState(data.autoSyncDefaultEnabled);
  const [testLabel, setTestLabel] = useState(data.testActionLabel);
  const [contactNotice, setContactNotice] = useState(false);

  function handleTestConnection() {
    setTestLabel("Verified");
    window.setTimeout(() => setTestLabel(data.testActionLabel), 1800);
  }

  function handleViewActivity() {
    if (onViewActivity) {
      onViewActivity();
      return;
    }
    document
      .getElementById("activity-log")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      aria-labelledby="integrations-quick-actions"
      className={styles.section}
    >
      <SectionHeader
        id="integrations-quick-actions"
        icon="grid"
        title="Quick Actions"
      />
      <RailCard
        variant="actions"
        statusBanner={{
          message: data.statusMessage,
          icon: "check-circle",
          tone: "success",
        }}
        actions={[
          {
            id: "view-activity",
            label: data.viewActivityLabel,
            variant: "secondary",
            onClick: handleViewActivity,
          },
          {
            id: "contact-us",
            label: contactNotice ? "Requested" : data.contactUsLabel,
            variant: "primary",
            onClick: () => setContactNotice((prev) => !prev),
          },
        ]}
      >
        <div className={styles.controls}>
          <div className={styles.controlRow}>
            <div className={styles.controlMeta}>
              <span className="type-label-medium-medium">
                {data.autoSyncTitle}
              </span>
              <span className={`${styles.subtitle} type-paragraph-xsmall`}>
                {autoSync ? data.autoSyncSubtitle : "AutoSync paused"}
              </span>
            </div>
            <Toggle
              checked={autoSync}
              onCheckedChange={setAutoSync}
              label={`${data.autoSyncTitle} ${data.autoSyncSubtitle}`}
            />
          </div>

          <div className={styles.controlRow}>
            <div className={styles.controlMeta}>
              <span className="type-label-medium-medium">{data.testTitle}</span>
              <span className={`${styles.subtitle} type-paragraph-xsmall`}>
                {data.testSubtitle}
              </span>
            </div>
            <Button
              variant="secondary"
              size="xs"
              onClick={handleTestConnection}
            >
              {testLabel}
            </Button>
          </div>
        </div>
      </RailCard>
    </section>
  );
}
