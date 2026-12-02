"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { InfoNote } from "@/components/ui/InfoNote";
import type { EmployerReviewStepConfig } from "@/types/signup";
import styles from "./EmployerReviewStep.module.css";

type Props = {
  stepConfig: EmployerReviewStepConfig;
  agreementSigned: boolean;
  onOpenModal: () => void;
};

/** Step 6 Employer Agreement card switching cleanly between unsigned preview trigger and signed confirmation. */
export function AgreementSectionCard({
  stepConfig,
  agreementSigned,
  onOpenModal,
}: Props) {
  return (
    <section
      className={styles.card}
      aria-labelledby="review-employer-agreement"
    >
      <div className={styles.cardIntro}>
        <h3
          id="review-employer-agreement"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.agreementHeading}
        </h3>
        <p className={`${styles.cardSubheading} type-paragraph-small`}>
          {stepConfig.agreementSubheading}
        </p>
      </div>

      {agreementSigned ? (
        <div className={styles.agreementSignedBox} role="status">
          <div className={styles.agreementHeaderCluster}>
            <span className={styles.agreementSignedCircle} aria-hidden="true">
              <Icon name="check" size={22} />
            </span>
            <div className={styles.agreementCopyWrap}>
              <strong className={`${styles.agreementDocTitle} type-heading-h6`}>
                {stepConfig.agreementSignedTitle}
              </strong>
              <p
                className={`${styles.agreementSignedSub} type-paragraph-xsmall`}
              >
                {stepConfig.agreementSignedSubtitle}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.agreementDraftBox}>
          <div className={styles.agreementHeaderCluster}>
            <Icon
              name="file-06"
              size={46}
              className={styles.agreementDocIcon}
            />
            <div className={styles.agreementCopyWrap}>
              <strong className={`${styles.agreementDocTitle} type-heading-h6`}>
                {stepConfig.agreementDocTitle}
              </strong>
              <p className={`${styles.agreementDocSub} type-paragraph-xsmall`}>
                {stepConfig.agreementDocSubtitle}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onOpenModal}
          >
            {stepConfig.previewSignButtonLabel}
          </Button>
        </div>
      )}

      <InfoNote>{stepConfig.agreementRequiredNote}</InfoNote>
    </section>
  );
}
