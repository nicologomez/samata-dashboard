import Link from "next/link";
import type { SettingsConnectionRow } from "@/types/employerSettings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import styles from "./SettingsCards.module.css";

type Props = {
  connections: readonly SettingsConnectionRow[];
};

/** Integrations & Connections card linking BambooHR, Okta, and Slack rows directly to /integrations. */
export function SettingsConnectionsCard({ connections }: Props) {
  return (
    <Card
      id="integrations"
      surface="default"
      padding="none"
      elevation="sm"
      className={styles.card}
    >
      <div className={styles.cardHeader}>
        <h3 className={`${styles.cardTitle} type-heading-h5`}>
          Integrations &amp; Connections
        </h3>
        <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
          Manage active HRIS connections and third-party tools synced with your
          Samata workspace.
        </p>
      </div>

      <div className={styles.policyGroup}>
        <span className={`${styles.overline} type-overline-medium`}>
          Connected Platforms
        </span>

        <div className={styles.settingRows}>
          {connections.map((item, idx) => (
            <div key={item.id}>
              {idx > 0 && <div className={styles.rowDividerSpaced} />}
              <div className={styles.connectionRow}>
                <div className={styles.connectionIdentity}>
                  <div className={styles.connectionLogoBox}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.logoSrc}
                      alt={`${item.name} logo`}
                      className={
                        item.logoFull
                          ? styles.connectionLogoFull
                          : styles.connectionLogoInset
                      }
                    />
                  </div>
                  <div className={styles.connectionMeta}>
                    <div className={styles.connectionText}>
                      <strong className={`${styles.connectionName} type-heading-h6`}>
                        {item.name}
                      </strong>
                      <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                        {item.subtitle}
                      </span>
                    </div>
                    {item.tagLabel && (
                      <Pill
                        variant="display"
                        tone={item.tagTone ?? "info"}
                        showLeftIcon={false}
                        showRightIcon={false}
                      >
                        {item.tagLabel}
                      </Pill>
                    )}
                  </div>
                </div>

                <div className={styles.connectionActions}>
                  <Button variant="secondary" size="xs" href={item.href}>
                    Configure
                  </Button>
                  <Pill
                    variant="display"
                    tone="plain"
                    showLeftIcon={false}
                    showRightIcon
                    rightIcon="dot-small"
                    className={styles.connectedStatusPill}
                  >
                    {item.statusLabel}
                  </Pill>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.manageIntegrationsFooter}>
        <span className="type-paragraph-small">Manage Integrations</span>
        <Link href="/integrations" className={`${styles.inlineLink} type-link-14`}>
          Go to Integrations
        </Link>
      </div>
    </Card>
  );
}
