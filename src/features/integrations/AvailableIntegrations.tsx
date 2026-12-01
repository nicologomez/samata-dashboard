"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AvailableIntegrationItem,
  CustomApiConfig,
  CustomApiResourceItem,
  IntegrationCatalogCategory,
} from "@/types/employerIntegrations";
import {
  generateRotatedApiKey,
  maskProductionApiKey,
} from "@/services/integrationsService";
import { useShowToast } from "@/components/layout/EmployerInviteContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { HorizontalTabs } from "@/components/ui/HorizontalTabs";
import { InputField } from "@/components/ui/InputField";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import { useOptionalActivityLog } from "./ActivityLogContext";
import styles from "./AvailableIntegrations.module.css";

const categoryTabs: readonly {
  id: IntegrationCatalogCategory;
  label: string;
}[] = [
  { id: "hris", label: "HRIS Platform" },
  { id: "sso", label: "Identity & SSO" },
  { id: "api", label: "Custom API" },
];

const CREATED_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

type Props = {
  items: readonly AvailableIntegrationItem[];
  customApi?: CustomApiConfig;
};

/** Tabbed 3-column integration catalog directory and Figma 930:38740 Custom API developer panel. */
export function AvailableIntegrations({ items, customApi }: Props) {
  const router = useRouter();
  const showToast = useShowToast();
  const activityLog = useOptionalActivityLog();

  const [activeTab, setActiveTab] =
    useState<IntegrationCatalogCategory>("hris");
  const [connectedOverrides, setConnectedOverrides] = useState<
    Record<string, boolean>
  >({});
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [apiKey, setApiKey] = useState(
    () => customApi?.initialApiKey ?? "",
  );
  const [keyRevealed, setKeyRevealed] = useState(false);
  const [createdLabel, setCreatedLabel] = useState(
    () => customApi?.createdDateLabel ?? "Created Mar 1, 2026",
  );

  const visibleItems = useMemo(
    () => items.filter((item) => item.category === activeTab),
    [items, activeTab],
  );

  function toggleConnection(item: AvailableIntegrationItem) {
    const current = connectedOverrides[item.id] ?? item.connected;
    setConnectedOverrides((prev) => ({
      ...prev,
      [item.id]: !current,
    }));
  }

  function handleCopyApiKey() {
    if (!apiKey) {
      showToast?.({ title: "Generate a production API key first." });
      return;
    }
    void navigator.clipboard?.writeText(apiKey);
    showToast?.({ title: "Production API key copied to clipboard." });
  }

  function handleRegenerateKey() {
    const nextKey = generateRotatedApiKey();
    setApiKey(nextKey);
    setKeyRevealed(true);
    setCreatedLabel(`Created ${CREATED_DATE_FORMATTER.format(new Date())}`);
    showToast?.({
      title: "New production API key generated.",
      subtitle: `Ends in ${nextKey.slice(-4)}`,
    });
  }

  function handleResourceClick(resource: CustomApiResourceItem) {
    if (resource.id === "webhooks") {
      activityLog?.setActiveFilter("api");
      document
        .getElementById("activity-log")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast?.({ title: "Filtered Activity Log to Webhook & API Events." });
      return;
    }
    if (resource.id === "api-reference") {
      router.push("/support#guides");
      return;
    }
    showToast?.({
      title: "Sandbox API test endpoint ready.",
      subtitle: "Use header X-Samata-Env: sandbox with your key.",
    });
  }

  return (
    <section
      aria-labelledby="available-integrations-heading"
      className={styles.section}
    >
      <SectionHeader
        id="available-integrations-heading"
        icon="doc-fill"
        title="Available Integrations"
      />

      <HorizontalTabs
        tabs={categoryTabs}
        value={activeTab}
        onChange={(id) => setActiveTab(id as IntegrationCatalogCategory)}
      />

      {activeTab === "api" && customApi ? (
        <div className={styles.customApiWrap}>
          <div className={styles.customApiHeader}>
            <div className={styles.customApiTitleGroup}>
              <h3 className={`${styles.customApiHeading} type-heading-h6`}>
                {customApi.heading}
              </h3>
              <p
                className={`${styles.customApiSubtitle} type-paragraph-xsmall`}
              >
                {customApi.subtitle}
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => router.push("/support#guides")}
            >
              {customApi.docsCtaLabel}
            </Button>
          </div>

          <Card
            surface="default"
            padding="none"
            elevation="xs"
            className={styles.apiKeyCard}
          >
            <span className={`${styles.apiKeyLabel} type-label-medium-medium`}>
              {customApi.keyLabel}
            </span>

            <div className={styles.apiKeyRow}>
              <div className={styles.apiKeyFieldWrap}>
                <InputField
                  id="production-api-key"
                  aria-label="Production API key"
                  showLabel={false}
                  readOnly
                  value={keyRevealed ? apiKey : maskProductionApiKey(apiKey)}
                  showRightIcon
                  rightIcon={keyRevealed ? "eye" : "eye-off"}
                  rightIconLabel={
                    keyRevealed ? "Hide API key" : "Show API key"
                  }
                  onRightIconClick={() => setKeyRevealed((prev) => !prev)}
                />
              </div>

              <RoundedRectangleButton
                icon="copy-03"
                size="md"
                state="transparent"
                aria-label="Copy production API key"
                onClick={handleCopyApiKey}
              />
            </div>

            <div className={styles.apiKeyFooter}>
              <span
                className={`${styles.apiKeyCreated} type-label-medium-medium`}
              >
                {createdLabel}
              </span>

              <Button
                variant="basic"
                size="xs"
                showLeftIcon
                leftIcon="refresh-cw-02"
                onClick={handleRegenerateKey}
              >
                {customApi.regenerateLabel}
              </Button>
            </div>
          </Card>

          <div className={styles.customResourcesGrid}>
            {customApi.resources.map((resource) => (
              <TileButtonVertical
                key={resource.id}
                icon={resource.icon}
                title={resource.title}
                subtitle={resource.subtitle}
                onClick={() => handleResourceClick(resource)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {visibleItems.map((item) => {
            const isConnected = connectedOverrides[item.id] ?? item.connected;
            const isExpanded = expandedId === item.id;
            return (
              <Card
                key={item.id}
                surface="default"
                padding="none"
                elevation="xs"
                className={styles.card}
              >
                <div className={styles.cardBody}>
                  <div className={styles.header}>
                    <div className={styles.logoFrame}>
                      {item.logoSrc ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.logoSrc}
                          alt={`${item.name} logo`}
                          className={styles.logoImg}
                          data-size={item.logoSize ?? "sm"}
                        />
                      ) : (
                        <span
                          className={`${styles.monogram} type-label-semibold-medium`}
                        >
                          {item.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className={styles.headerMeta}>
                      <h3 className={`${styles.title} type-heading-h6`}>
                        {item.name}
                      </h3>
                      <span
                        className={`${styles.subtitle} type-label-medium-small`}
                      >
                        {item.categoryLabel}
                      </span>
                    </div>
                  </div>

                  <p className={`${styles.description} type-paragraph-small`}>
                    {item.description}
                  </p>

                  {isExpanded && (
                    <p className={`${styles.detailNote} type-paragraph-xsmall`}>
                      Status:{" "}
                      {isConnected
                        ? "Active connection syncing automatically."
                        : "Ready to authorize via OAuth / SCIM credentials."}
                    </p>
                  )}
                </div>

                <div className={styles.footer}>
                  <Button
                    variant="secondary"
                    size="xs"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedId((prev) =>
                        prev === item.id ? null : item.id,
                      )
                    }
                  >
                    {isExpanded ? "Hide Details" : "Details"}
                  </Button>

                  {isConnected ? (
                    <Button
                      variant="pills"
                      size="xs"
                      showLeftIcon
                      leftIcon="dot-small"
                      className={styles.connectedBtn}
                      onClick={() => toggleConnection(item)}
                    >
                      Connected
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="xs"
                      showRightIcon
                      rightIcon="chevron-right"
                      onClick={() => toggleConnection(item)}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
