"use client";

import { useState } from "react";
import type { BenefitConfigurationData } from "@/types/employerSettings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InsetSelectField } from "@/components/ui/FormControls";
import { Toggle } from "@/components/ui/Toggle";
import styles from "./SettingsCards.module.css";

type Props = {
  initialData: BenefitConfigurationData;
};

/** Benefit Configuration card covering Session Policy, Eligibility, and Visibility & Comms. */
export function BenefitConfigCard({ initialData }: Props) {
  const [saved, setSaved] = useState(initialData);
  const [draft, setDraft] = useState(initialData);

  const isDirty =
    draft.sessionsPerEmployee !== saved.sessionsPerEmployee ||
    draft.allowCouplesAndFamily !== saved.allowCouplesAndFamily ||
    draft.coachingSessions !== saved.coachingSessions ||
    draft.eligibilityStart !== saved.eligibilityStart ||
    draft.eligibilityOffboarding !== saved.eligibilityOffboarding ||
    draft.allowB2cContinuation !== saved.allowB2cContinuation ||
    draft.sendWelcomeEmail !== saved.sendWelcomeEmail ||
    draft.includeCompanyLogo !== saved.includeCompanyLogo;

  return (
    <Card
      id="benefit-config"
      surface="default"
      padding="none"
      elevation="sm"
      className={styles.card}
    >
      <div className={styles.cardHeader}>
        <h3 className={`${styles.cardTitle} type-heading-h5`}>
          Benefit Configuration
        </h3>
        <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
          Mental health benefit covers sessions with limits, eligibility,
          activation rules
        </p>
      </div>

      <div className={styles.policyGroups}>
        <div className={styles.policyGroup}>
          <span className={`${styles.overline} type-overline-medium`}>
            Session Policy
          </span>

          <div className={styles.settingRows}>
            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Therapy sessions per employee
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  Maximum sessions available per employee per monthly cycle
                </span>
              </div>
              <InsetSelectField
                id="benefit-sessions-limit"
                ariaLabel="Therapy sessions per employee"
                value={draft.sessionsPerEmployee}
                options={draft.sessionOptions}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    sessionsPerEmployee: event.target.value,
                  }))
                }
                className={styles.compactSelect}
              />
            </div>

            <div className={styles.rowDivider} />

            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Allow couples &amp; family therapy
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  Employees can book sessions for themselves and a covered
                  dependent.
                </span>
              </div>
              <Toggle
                checked={draft.allowCouplesAndFamily}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({
                    ...prev,
                    allowCouplesAndFamily: checked,
                  }))
                }
                label="Allow couples and family therapy"
              />
            </div>

            <div className={styles.rowDivider} />

            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Coaching sessions
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  Enable non-clinical wellbeing coaching as a separate session
                  type.
                </span>
              </div>
              <Toggle
                checked={draft.coachingSessions}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({ ...prev, coachingSessions: checked }))
                }
                label="Enable coaching sessions"
              />
            </div>
          </div>
        </div>

        <div className={styles.groupDivider} />

        <div className={styles.policyGroup}>
          <span className={`${styles.overline} type-overline-medium`}>
            Eligibility
          </span>

          <div className={styles.settingRows}>
            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Eligibility start
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  When a new employee first gains access after being added to
                  the platform.
                </span>
              </div>
              <InsetSelectField
                id="benefit-eligibility-start"
                ariaLabel="Eligibility start"
                value={draft.eligibilityStart}
                options={draft.eligibilityStartOptions}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    eligibilityStart: event.target.value,
                  }))
                }
                className={styles.wideSelect}
              />
            </div>

            <div className={styles.rowDivider} />

            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Eligibility on offboarding
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  How long access is maintained after an employee is
                  deactivated.
                </span>
              </div>
              <InsetSelectField
                id="benefit-eligibility-offboarding"
                ariaLabel="Eligibility on offboarding"
                value={draft.eligibilityOffboarding}
                options={draft.eligibilityOffboardingOptions}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    eligibilityOffboarding: event.target.value,
                  }))
                }
                className={styles.wideSelect}
              />
            </div>

            <div className={styles.rowDivider} />

            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Allow B2C continuation
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  After offboarding, employees can transition to a personal paid
                  account to maintain care continuity.
                </span>
              </div>
              <Toggle
                checked={draft.allowB2cContinuation}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({
                    ...prev,
                    allowB2cContinuation: checked,
                  }))
                }
                label="Allow B2C continuation"
              />
            </div>
          </div>
        </div>

        <div className={styles.groupDivider} />

        <div className={styles.policyGroup}>
          <span className={`${styles.overline} type-overline-medium`}>
            Visibility &amp; Comms
          </span>

          <div className={styles.settingRows}>
            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Send onboarding welcome email
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  Samata sends a branded welcome email to each new employee
                  explaining the benefit.
                </span>
              </div>
              <Toggle
                checked={draft.sendWelcomeEmail}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({ ...prev, sendWelcomeEmail: checked }))
                }
                label="Send onboarding welcome email"
              />
            </div>

            <div className={styles.rowDivider} />

            <div className={styles.settingRow}>
              <div className={styles.settingCopy}>
                <strong className={`${styles.settingTitle} type-label-medium-large`}>
                  Include company logo in employee emails
                </strong>
                <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                  Co-brand Samata&apos;s employee-facing communications with your
                  logo.
                </span>
              </div>
              <Toggle
                checked={draft.includeCompanyLogo}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({ ...prev, includeCompanyLogo: checked }))
                }
                label="Include company logo in employee emails"
              />
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footerActions}>
        <Button
          variant="secondary"
          size="sm"
          disabled={!isDirty}
          onClick={() => setDraft(saved)}
        >
          Discard
        </Button>
        <Button
          variant="primary"
          size="sm"
          disabled={!isDirty}
          onClick={() => setSaved(draft)}
        >
          Save Changes
        </Button>
      </div>
    </Card>
  );
}
