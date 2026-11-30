"use client";

import { useState } from "react";
import type { OrganizationProfileData } from "@/types/employerSettings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  InsetSelectField,
  InsetTextField,
} from "@/components/ui/FormControls";
import styles from "./SettingsCards.module.css";

type Props = {
  initialData: OrganizationProfileData;
};

/** Organization Profile form card with inset-labeled controls and dirty Discard/Save actions. */
export function OrganizationProfileCard({ initialData }: Props) {
  const [saved, setSaved] = useState(initialData);
  const [draft, setDraft] = useState(initialData);
  const [logoNotice, setLogoNotice] = useState(false);

  const isDirty =
    draft.legalCompanyName !== saved.legalCompanyName ||
    draft.displayName !== saved.displayName ||
    draft.industry !== saved.industry ||
    draft.companySize !== saved.companySize ||
    draft.headquarters !== saved.headquarters ||
    draft.hrContactEmail !== saved.hrContactEmail ||
    draft.portalUrl !== saved.portalUrl;

  function handleSave() {
    setSaved(draft);
  }

  function handleDiscard() {
    setDraft(saved);
  }

  return (
    <Card
      id="org-profile"
      surface="default"
      padding="none"
      elevation="sm"
      className={styles.card}
    >
      <div className={styles.cardHeader}>
        <h3 className={`${styles.cardTitle} type-heading-h5`}>
          Organization Profile
        </h3>
        <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
          Core details about your company as shown to employees and Samata&apos;s
          clinical team.
        </p>
      </div>

      <div className={styles.brandRow}>
        <div className={styles.logoTile}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={saved.logoSrc}
            alt={`${saved.displayName} logo`}
            width={53}
            height={53}
            className={styles.orgLogoImg}
          />
        </div>

        <div className={styles.brandMeta}>
          <div className={styles.brandTitleGroup}>
            <strong className={`${styles.brandTitle} type-heading-alt-regular-h3`}>
              {draft.displayName}
            </strong>
            <span className={`${styles.brandSub} type-paragraph-medium`}>
              {draft.industry} · {draft.companySize} Employees
            </span>
          </div>
          <button
            type="button"
            className={`${styles.inlineLink} type-link-14`}
            onClick={() => setLogoNotice((prev) => !prev)}
          >
            {logoNotice ? "Logo synced" : "Update Logo"}
          </button>
        </div>
      </div>

      <div className={styles.formStack}>
        <div className={styles.twoCol}>
          <InsetTextField
            id="org-legal-name"
            label="Legal Company Name"
            value={draft.legalCompanyName}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                legalCompanyName: event.target.value,
              }))
            }
          />
          <InsetTextField
            id="org-display-name"
            label="Display Name"
            value={draft.displayName}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                displayName: event.target.value,
              }))
            }
          />
        </div>

        <div className={styles.twoCol}>
          <InsetSelectField
            id="org-industry"
            label="Industry"
            value={draft.industry}
            options={draft.industryOptions}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, industry: event.target.value }))
            }
          />
          <InsetSelectField
            id="org-size"
            label="Company Size"
            value={draft.companySize}
            options={draft.companySizeOptions}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                companySize: event.target.value,
              }))
            }
          />
        </div>

        <InsetSelectField
          id="org-hq"
          label="Primary Headquarters"
          value={draft.headquarters}
          options={draft.headquartersOptions}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, headquarters: event.target.value }))
          }
        />

        <InsetTextField
          id="org-hr-contact"
          label="Internal HR Contact for Samata"
          type="email"
          value={draft.hrContactEmail}
          helperText={draft.hrContactHelper}
          onChange={(event) =>
            setDraft((prev) => ({
              ...prev,
              hrContactEmail: event.target.value,
            }))
          }
        />

        <InsetTextField
          id="org-portal-url"
          label="Employee portal URL"
          value={draft.portalUrl}
          helperText={draft.portalUrlHelper}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, portalUrl: event.target.value }))
          }
        />
      </div>

      <div className={styles.footerActions}>
        <Button
          variant="secondary"
          size="sm"
          disabled={!isDirty}
          onClick={handleDiscard}
        >
          Discard
        </Button>
        <Button
          variant="primary"
          size="sm"
          disabled={!isDirty}
          onClick={handleSave}
        >
          Save Changes
        </Button>
      </div>
    </Card>
  );
}
