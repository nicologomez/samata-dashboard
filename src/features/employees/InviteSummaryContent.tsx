"use client";

import type { SelectOption } from "@/types/common";
import type {
  BenefitAccessTiming,
  InviteSummaryStats,
} from "@/types/employerEmployees";
import { REVIEW_STATUS_PILL } from "@/services/bulkImportService";
import { Pill } from "@/components/ui/Pill";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { BenefitAccessSelect } from "./BenefitAccessSelect";
import styles from "./InviteSummaryContent.module.css";

type Props = {
  stats: InviteSummaryStats;
  benefitOptions: readonly SelectOption<BenefitAccessTiming>[];
  benefitAccess: BenefitAccessTiming;
  startDate: Date | null;
  onBenefitChange: (timing: BenefitAccessTiming, startDate: Date | null) => void;
  className?: string;
};

/** Shared Invite Summary KPIs, flagged employee issues table, and BenefitAccessSelect used by InviteSummaryModal & Signup Step 6. */
export function InviteSummaryContent({
  stats,
  benefitOptions,
  benefitAccess,
  startDate,
  onBenefitChange,
  className = "",
}: Props) {
  return (
    <div className={`${styles.root} ${className}`}>
      <div className={styles.kpiRow}>
        <div className={styles.kpiCard}>
          <span className={`${styles.kpiValue} type-heading-alt-medium-h4`}>
            {stats.readyCount}
          </span>
          <span className={`${styles.kpiLabel} type-paragraph-small`}>
            Ready to invite
          </span>
        </div>
        <div className={styles.kpiCard}>
          <span className={`${styles.kpiValue} type-heading-alt-medium-h4`}>
            {stats.missingInfoCount}
          </span>
          <span className={`${styles.kpiLabel} type-paragraph-small`}>
            Missing info
          </span>
        </div>
        <div className={styles.kpiCard}>
          <span className={`${styles.kpiValue} type-heading-alt-medium-h4`}>
            {stats.onHoldCount}
          </span>
          <span className={`${styles.kpiLabel} type-paragraph-small`}>
            On hold
          </span>
        </div>
      </div>

      <div className={styles.issuesCard}>
        <div className={styles.issuesHeader}>
          <span className="type-label-medium-small">Employee</span>
          <span className={`${styles.statusCol} type-label-medium-small`}>
            Status
          </span>
        </div>

        <ScrollArea maxHeight={220} className={styles.issuesBody}>
          {stats.issues.length === 0 ? (
            <p className={`${styles.noIssues} type-paragraph-small`}>
              All imported employees are ready to receive invites.
            </p>
          ) : (
            <ul className={styles.issueList}>
              {stats.issues.map((issue) => {
                const fullName =
                  `${issue.firstName} ${issue.lastName}`.trim() ||
                  issue.email ||
                  "Unnamed employee";
                const pill =
                  issue.status === "ready"
                    ? null
                    : REVIEW_STATUS_PILL[issue.status];

                return (
                  <li key={issue.id} className={styles.issueRow}>
                    <div className={styles.issueCopy}>
                      <span
                        className={`${styles.issueName} type-label-medium-medium`}
                      >
                        {fullName}
                      </span>
                      <span
                        className={`${styles.issueReason} type-paragraph-xsmall`}
                      >
                        {issue.issueMessage}
                      </span>
                    </div>
                    {pill && (
                      <div className={styles.statusCol}>
                        <Pill variant="display" tone={pill.tone} showLeftIcon>
                          {pill.label}
                        </Pill>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </ScrollArea>
      </div>

      <BenefitAccessSelect
        options={benefitOptions}
        value={benefitAccess}
        startDate={startDate}
        onChange={onBenefitChange}
      />
    </div>
  );
}
