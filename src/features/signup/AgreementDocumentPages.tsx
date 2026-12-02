"use client";

import Image from "next/image";
import type { RefObject } from "react";
import styles from "./SignEmployerAgreementModal.module.css";

const SCHEDULE_PAGES = [
  {
    pageNo: 3,
    title: "Schedule A — Billing & Invoicing Terms",
    body: "Monthly billing statements summarize completed care utilization in aggregate only. Invoices are processed in USD with transparent line items matching your selected plan.",
  },
  {
    pageNo: 4,
    title: "Schedule B — HIPAA Business Associate",
    body: "Samata Health acts under strict HIPAA privacy safeguards. Employers receive aggregated engagement and utilization analytics with minimum cohort thresholds.",
  },
  {
    pageNo: 5,
    title: "Schedule C — Data Security & HRIS Sync",
    body: "Directory records imported via CSV or HRIS integration are encrypted in transit and used exclusively to verify eligibility and distribute invitation links.",
  },
  {
    pageNo: 6,
    title: "Schedule D — Term & Notices",
    body: "Either party may update plan allowances or terminate this Agreement upon 30 days written notice via the Samata Employer Workspace.",
  },
] as const;

type Props = {
  todayLabel: string;
  planName: string;
  companyName: string;
  adminEmail: string;
  zoom: number;
  signerName: string;
  signatureDataUrl: string;
  signerFieldRef: RefObject<HTMLInputElement | null>;
  signatureBoxRef: RefObject<HTMLButtonElement | null>;
  onSignerNameChange: (nextName: string) => void;
  onOpenSignatureModal: () => void;
};

/** 6-page Employer Agreement preview pages with interactive signer name and electronic signature trigger. */
export function AgreementDocumentPages({
  todayLabel,
  planName,
  companyName,
  adminEmail,
  zoom,
  signerName,
  signatureDataUrl,
  signerFieldRef,
  signatureBoxRef,
  onSignerNameChange,
  onOpenSignatureModal,
}: Props) {
  return (
    <>
      <div
        className={styles.pagesStack}
        style={{ transform: `scale(${zoom / 100})` }}
      >
        <article className={styles.pageSheet} data-agreement-page="1">
          <header className={styles.docHeader}>
            <div>
              <h4 className={`${styles.docTitle} type-heading-h5`}>
                SAMATA HEALTH EMPLOYER AGREEMENT
              </h4>
              <p className={`${styles.docSub} type-paragraph-xsmall`}>
                Effective Date: {todayLabel} • Plan: {planName}
              </p>
            </div>
            <span className={`${styles.docSub} type-label-medium-small`}>
              Page 1 / 6
            </span>
          </header>

          <p className={`${styles.docBodyText} type-paragraph-small`}>
            This Employer Services Agreement (“Agreement”) is entered into
            between <strong>{companyName}</strong> (“Employer”) and{" "}
            <strong>Samata Health Inc.</strong> (“Samata”), governing access to
            Samata’s confidential mental health benefit platform for eligible
            employees and covered contractors.
          </p>

          <div>
            <p className={`${styles.clauseHeading} type-label-medium-medium`}>
              Authorized Employer Representative
            </p>
            <div className={styles.inlineFieldWrap}>
              <input
                ref={signerFieldRef}
                type="text"
                value={signerName}
                onChange={(e) => onSignerNameChange(e.target.value)}
                placeholder="* Required • Enter Full Name"
                data-filled={signerName.trim().length > 0 ? "true" : "false"}
                className={`${styles.requiredInlineInput} type-paragraph-small`}
              />
            </div>
          </div>

          <ol className={`${styles.clausesList} type-paragraph-small`}>
            <li>
              <strong>Benefit Access &amp; Eligibility:</strong> Sessions are
              provisioned according to the allowances configured during
              onboarding for eligible workforce categories.
            </li>
            <li>
              <strong>Usage-Based Billing:</strong> Employer is invoiced monthly
              solely for completed clinical sessions; unused session allowances
              incur no fee.
            </li>
            <li>
              <strong>HIPAA &amp; Member Privacy:</strong> Clinical notes and
              individual session details remain strictly confidential between
              member and clinician.
            </li>
          </ol>
        </article>

        <article className={styles.pageSheet} data-agreement-page="2">
          <header className={styles.docHeader}>
            <div>
              <h4 className={`${styles.docTitle} type-heading-h5`}>
                Introduction &amp; Execution
              </h4>
              <p className={`${styles.docSub} type-paragraph-xsmall`}>
                Organization: {companyName} • Admin: {adminEmail || "—"}
              </p>
            </div>
            <span className={`${styles.docSub} type-label-medium-small`}>
              Page 2 / 6
            </span>
          </header>

          <p className={`${styles.docBodyText} type-paragraph-small`}>
            By signing below, Employer authorizes Samata Health to activate the
            employer workspace, synchronize approved roster records, and deliver
            personal onboarding invitations to eligible personnel.
          </p>

          <div className={styles.signatureRowWrap}>
            <span className={`${styles.signFlag} type-label-medium-small`}>
              Sign
            </span>
            <button
              ref={signatureBoxRef}
              type="button"
              data-signed={signatureDataUrl ? "true" : "false"}
              className={styles.signatureTarget}
              onClick={onOpenSignatureModal}
            >
              <span
                className={`${styles.signatureBadgeTag} type-label-medium-xsmall`}
              >
                {signatureDataUrl ? "Saving" : "* Required • Sign here"}
              </span>
              {signatureDataUrl ? (
                <Image
                  src={signatureDataUrl}
                  alt="Captured electronic signature"
                  width={190}
                  height={56}
                  unoptimized
                  className={styles.signaturePreviewImg}
                />
              ) : (
                <span className="type-label-medium-medium">✎ Signature</span>
              )}
            </button>
          </div>
        </article>

        {SCHEDULE_PAGES.map((item) => (
          <article
            key={item.pageNo}
            className={styles.pageSheet}
            data-agreement-page={item.pageNo}
          >
            <header className={styles.docHeader}>
              <h4 className={`${styles.docTitle} type-heading-h6`}>
                {item.title}
              </h4>
              <span className={`${styles.docSub} type-label-medium-small`}>
                Page {item.pageNo} / 6
              </span>
            </header>
            <p className={`${styles.docBodyText} type-paragraph-small`}>
              {item.body}
            </p>
          </article>
        ))}
      </div>

      <div className={styles.poweredByFooter}>
        <span className="type-label-medium-xsmall">Powered by</span>
        <strong className="type-label-medium-medium">PandaDoc</strong>
      </div>
    </>
  );
}
