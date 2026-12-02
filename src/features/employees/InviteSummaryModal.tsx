"use client";

import type { SelectOption } from "@/types/common";
import type {
  BenefitAccessTiming,
  InviteSummaryStats,
} from "@/types/employerEmployees";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { InviteSummaryContent } from "./InviteSummaryContent";
import styles from "./InviteSummaryModal.module.css";

type Props = {
  open: boolean;
  stats: InviteSummaryStats;
  benefitOptions: readonly SelectOption<BenefitAccessTiming>[];
  benefitAccess: BenefitAccessTiming;
  startDate: Date | null;
  primaryLabel?: string;
  onBenefitChange: (timing: BenefitAccessTiming, startDate: Date | null) => void;
  onClose: () => void;
  onResolveIssues: () => void;
  onSendInvite: () => void;
};

/** Figma Invite Summary modal (node 2087:165172) composing shared InviteSummaryContent inside Modal. */
export function InviteSummaryModal({
  open,
  stats,
  benefitOptions,
  benefitAccess,
  startDate,
  primaryLabel = "Send Invite",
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
        <InviteSummaryContent
          stats={stats}
          benefitOptions={benefitOptions}
          benefitAccess={benefitAccess}
          startDate={startDate}
          onBenefitChange={onBenefitChange}
        />
      </div>

      <ModalAction
        secondaryLabel="Resolve issues"
        onSecondary={onResolveIssues}
        primaryLabel={primaryLabel}
        primaryDisabled={stats.readyCount === 0}
        onPrimary={onSendInvite}
      />
    </Modal>
  );
}
