"use client";

import type { SelectOption } from "@/types/common";
import type {
  BenefitAccessTiming,
  InviteSummaryStats,
  ReviewEmployeeStatus,
} from "@/types/employerEmployees";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { BenefitAccessSelect } from "./BenefitAccessSelect";
import styles from "./InviteSummaryModal.module.css";

const ISSUE_PILL_MAP: Record<
  Exclude<ReviewEmployeeStatus, "ready">,
  { readonly label: string; readonly tone: PillTone }
> = {
  "missing-info": { label: "Missing Info", tone: "warning" },
  "needs-email": { label: "Needs Email", tone: "error" },
};

type Props = {
  open: boolean;
  stats: InviteSummaryStats;
  benefitOptions: readonly SelectOption<BenefitAccessTiming>[];
  benefitAccess: BenefitAccessTiming;
  startDate: Date | null;
  onBenefitChange: (timing: BenefitAccessTiming, startDate: Date | null) => void;
  onClose: () => void;
  onResolveIssues: () => void;
  onSendInvite: () => void;
};

/** Figma Invite Summary modal (node 2087:165172) showing readiness counts, flagged rows, and shared BenefitAccessSelect. */
export function InviteSummaryModal({
  open,
  stats,
  benefitOptions,
  benefitAccess,
  startDate,
  onBenefitChange,
  onClose,
  onResolveIssues,
  onSendInvite,
}: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="invite-summary-title"
      placement="center"
      size="md"
    >
      <ModalTitle
        title="Invite Summary"
        titleId="invite-summary-title"
        onClose={onClose}
        closeAriaLabel="Close invite summary"
      />

      <div className={styles.body}>
        <div className={styles.kpiRow}>
          <div className={styles.kpiCard}>
            <span className={`${styles.kpiValue} type-heading-h4`}>
              {stats.readyCount}
            </span>
            <span className={`${styles.kpiLabel} type-paragraph-small`}>
              Ready to invite
            </span>
          </div>
          <div className={styles.kpiCard}>
            <span className={`${styles.kpiValue} type-heading-h4`}>
              {stats.missingInfoCount}
            </span>
            <span className={`${styles.kpiLabel} type-paragraph-small`}>
              Missing info
            </span>
          </div>
          <div className={styles.kpiCard}>
            <span className={`${styles.kpiValue} type-heading-h4`}>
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
                      : ISSUE_PILL_MAP[issue.status];

                  return (
                    <li key={issue.id} className={styles.issueRow}>
                      <div className={styles.issueCopy}>
                        <span className={`${styles.issueName} type-label-medium-medium`}>
                          {fullName}
                        </span>
                        <span className={`${styles.issueReason} type-paragraph-xsmall`}>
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

      <ModalAction
        secondaryLabel="Resolve issues"
        onSecondary={onResolveIssues}
        primaryLabel="Send Invite"
        primaryDisabled={stats.readyCount === 0}
        onPrimary={onSendInvite}
      />
    </Modal>
  );
}
