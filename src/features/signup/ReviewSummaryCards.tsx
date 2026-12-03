"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconAction } from "@/components/ui/IconAction";
import { InfoNote } from "@/components/ui/InfoNote";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { InviteSummaryContent } from "@/features/employees/InviteSummaryContent";
import type {
  BenefitAccessTiming,
  InviteSummaryStats,
} from "@/types/employerEmployees";
import type {
  EmployerOnboardingConfig,
  EmployerOnboardingDraft,
} from "@/types/signup";
import styles from "./EmployerReviewStep.module.css";

type DetailCell = {
  readonly label: string;
  readonly value: ReactNode;
};

type ProfileHeaderProps = {
  avatarUrl?: string;
  name: string;
  subtitle: string;
  uploadAriaLabel: string;
  avatarTone?: "blue" | "orange" | "soft" | "subtle";
  avatarClassName?: string;
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function ProfileIdentityHeader({
  avatarUrl,
  name,
  subtitle,
  uploadAriaLabel,
  avatarTone,
  avatarClassName,
  onUpload,
}: ProfileHeaderProps) {
  return (
    <div className={styles.identityRow}>
      <div className={styles.avatarWrap}>
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={name}
            width={56}
            height={56}
            unoptimized
            className={styles.uploadedAvatarImg}
          />
        ) : (
          <InitialsAvatar
            size="xl"
            tone={avatarTone}
            name={name}
            className={avatarClassName}
          />
        )}
        <label className={styles.avatarUploadBadge} title={uploadAriaLabel}>
          <input
            type="file"
            accept="image/*"
            aria-label={uploadAriaLabel}
            className={styles.avatarFileInput}
            onChange={onUpload}
          />
          <Icon name="plus" size={14} />
        </label>
      </div>
      <div className={styles.identityCopy}>
        <strong className={`${styles.identityTitle} type-heading-h6`}>
          {name}
        </strong>
        <span className={`${styles.identitySubtitle} type-label-medium-medium`}>
          {subtitle}
        </span>
      </div>
    </div>
  );
}

export function ReviewDetailRows({
  rows,
  footer,
}: {
  rows: readonly (readonly [DetailCell, DetailCell])[];
  footer?: ReactNode;
}) {
  return (
    <div className={styles.detailsBox}>
      {rows.map(([left, right]) => (
        <div key={left.label} className={styles.detailsGrid}>
          {[left, right].map((cell) => (
            <div key={cell.label} className={styles.detailCell}>
              <span className={`${styles.detailLabel} type-label-medium-small`}>
                {cell.label}
              </span>
              {typeof cell.value === "string" ? (
                <span
                  className={`${styles.detailValue} type-label-medium-medium`}
                >
                  {cell.value}
                </span>
              ) : (
                cell.value
              )}
            </div>
          ))}
        </div>
      ))}
      {footer}
    </div>
  );
}

function SecretRevealValue({
  revealed,
  maskedValue,
  rawValue,
  showLabel,
  hideLabel,
  onToggle,
}: {
  revealed: boolean;
  maskedValue: string;
  rawValue: string;
  showLabel: string;
  hideLabel: string;
  onToggle: () => void;
}) {
  return (
    <div className={styles.secretValueRow}>
      <span className={`${styles.detailValue} type-label-medium-medium`}>
        {revealed ? rawValue || "—" : maskedValue}
      </span>
      <IconAction
        icon={revealed ? "eye" : "eye-off"}
        size="sm"
        aria-label={revealed ? hideLabel : showLabel}
        onClick={onToggle}
      />
    </div>
  );
}

type SummaryCardsProps = {
  config: EmployerOnboardingConfig;
  draft: EmployerOnboardingDraft;
  displayDomain: string;
  companySizeLabel: string;
  industryLabel: string;
  teamLabel: string;
  companyLocation: string;
  planSummary: string;
  hrisName: string;
  maskedCardNumber: string;
  billingLocation: string;
  adminName: string;
  adminRoleLabel: string;
  adminLocationLabel: string;
  summaryStats: InviteSummaryStats;
  benefitStartDate: Date | null;
  onAvatarUpload: (
    field: "companyAvatarDataUrl" | "adminAvatarDataUrl",
    event: ChangeEvent<HTMLInputElement>,
  ) => void;
  onBenefitChange: (timing: BenefitAccessTiming, nextDate: Date | null) => void;
  onOpenResolve: () => void;
  onEditInvites: () => void;
};

/** Company, Billing, Admin, and Team Invite summary cards rendered inside Step 6 Review & Sign. */
export function ReviewSummaryCards({
  config,
  draft,
  displayDomain,
  companySizeLabel,
  industryLabel,
  teamLabel,
  companyLocation,
  planSummary,
  hrisName,
  maskedCardNumber,
  billingLocation,
  adminName,
  adminRoleLabel,
  adminLocationLabel,
  summaryStats,
  benefitStartDate,
  onAvatarUpload,
  onBenefitChange,
  onOpenResolve,
  onEditInvites,
}: SummaryCardsProps) {
  const [revealCard, setRevealCard] = useState(false);
  const [revealExpiry, setRevealExpiry] = useState(false);
  const [revealCvv, setRevealCvv] = useState(false);

  const stepConfig = config.reviewStep;
  const { company, account, billing, invite, review } = draft;

  return (
    <>
      <section className={styles.card} aria-labelledby="review-company-profile">
        <h3
          id="review-company-profile"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.companyProfileHeading}
        </h3>

        <ProfileIdentityHeader
          avatarUrl={review.companyAvatarDataUrl}
          name={company.companyName || "Samata Corp"}
          subtitle={displayDomain}
          uploadAriaLabel="Upload company image"
          avatarClassName={styles.companyAvatar}
          onUpload={(e) => onAvatarUpload("companyAvatarDataUrl", e)}
        />

        <ReviewDetailRows
          rows={[
            [
              { label: "Company Size", value: companySizeLabel },
              { label: "Industry", value: industryLabel },
            ],
            [
              { label: "Team", value: teamLabel },
              { label: "Location", value: companyLocation || "—" },
            ],
            [
              { label: "Plan", value: planSummary },
              { label: "HRIS", value: hrisName },
            ],
          ]}
        />
      </section>

      <section className={styles.card} aria-labelledby="review-billing-details">
        <h3
          id="review-billing-details"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.billingDetailsHeading}
        </h3>

        <ReviewDetailRows
          rows={[
            [
              {
                label: "Cardholder Name",
                value: billing.cardholderName || "—",
              },
              {
                label: "Card Number",
                value: (
                  <SecretRevealValue
                    revealed={revealCard}
                    maskedValue={maskedCardNumber}
                    rawValue={billing.cardNumber}
                    showLabel="Show card number"
                    hideLabel="Hide card number"
                    onToggle={() => setRevealCard((prev) => !prev)}
                  />
                ),
              },
            ],
            [
              {
                label: "Expiration",
                value: (
                  <SecretRevealValue
                    revealed={revealExpiry}
                    maskedValue="••/••"
                    rawValue={billing.expirationDate}
                    showLabel="Show expiration date"
                    hideLabel="Hide expiration date"
                    onToggle={() => setRevealExpiry((prev) => !prev)}
                  />
                ),
              },
              {
                label: "CVV",
                value: (
                  <SecretRevealValue
                    revealed={revealCvv}
                    maskedValue="•••"
                    rawValue={billing.cvv}
                    showLabel="Show CVV"
                    hideLabel="Hide CVV"
                    onToggle={() => setRevealCvv((prev) => !prev)}
                  />
                ),
              },
            ],
            [
              { label: "Street Address", value: billing.streetAddress || "—" },
              { label: "Location", value: billingLocation || "—" },
            ],
          ]}
        />

        <InfoNote>
          {config.billingStep.securityNoteLead}
          <Link href="#" onClick={(event) => event.preventDefault()}>
            {config.billingStep.billingDetailsLinkLabel}
          </Link>
          {config.billingStep.securityNoteTail}
        </InfoNote>
      </section>

      <section className={styles.card} aria-labelledby="review-admin-profile">
        <h3
          id="review-admin-profile"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.adminProfileHeading}
        </h3>

        <ProfileIdentityHeader
          avatarUrl={review.adminAvatarDataUrl}
          name={adminName}
          subtitle={stepConfig.adminRoleBadgeLabel}
          uploadAriaLabel="Upload admin image"
          avatarTone="soft"
          onUpload={(e) => onAvatarUpload("adminAvatarDataUrl", e)}
        />

        <ReviewDetailRows
          rows={[
            [
              { label: "Email", value: account.workEmail || "—" },
              { label: "Role", value: adminRoleLabel },
            ],
            [
              { label: "Department", value: account.department || "—" },
              { label: "Location", value: adminLocationLabel },
            ],
          ]}
        />
      </section>

      <section className={styles.card} aria-labelledby="review-invite-summary">
        <div className={styles.cardHeaderRow}>
          <h3
            id="review-invite-summary"
            className={`${styles.sectionHeading} type-label-medium-medium`}
          >
            {stepConfig.inviteSummaryHeading}
          </h3>

          <div className={styles.cardActions}>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              showLeftIcon
              leftIcon="reverse-right"
              onClick={onOpenResolve}
            >
              {stepConfig.resolveButtonLabel}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              showLeftIcon
              leftIcon="check-done-01"
              onClick={onEditInvites}
            >
              {stepConfig.reviewButtonLabel}
            </Button>
          </div>
        </div>

        <InviteSummaryContent
          stats={summaryStats}
          benefitOptions={
            config.inviteStep.bulkImportOptions.benefitAccessOptions
          }
          benefitAccess={invite.benefitAccess ?? "immediate"}
          startDate={benefitStartDate}
          onBenefitChange={onBenefitChange}
        />
      </section>
    </>
  );
}
