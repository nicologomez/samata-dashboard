"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { ScrollArea } from "@/components/ui/ScrollArea";
import type { EmployerOnboardingDraft } from "@/types/signup";
import { AgreementDocumentPages } from "./AgreementDocumentPages";
import { SignatureCaptureModal } from "./SignatureCaptureModal";
import styles from "./SignEmployerAgreementModal.module.css";

export type SignedAgreementPayload = {
  readonly signerName: string;
  readonly signerTitle: string;
  readonly signatureDataUrl: string;
};

type Props = {
  open: boolean;
  modalTitle: string;
  draft: EmployerOnboardingDraft;
  planName: string;
  onClose: () => void;
  onComplete: (payload: SignedAgreementPayload) => void;
};

const TOTAL_PAGES = 6;

/** Interactive PandaDoc-style Samata Health Employer Agreement & Signature capture modal (Figma 2049:158316). */
export function SignEmployerAgreementModal({
  open,
  modalTitle,
  draft,
  planName,
  onClose,
  onComplete,
}: Props) {
  const defaultSigner =
    `${draft.account.firstName} ${draft.account.lastName}`.trim() ||
    "Authorized Signer";

  const viewportRef = useRef<HTMLDivElement>(null);
  const signerFieldRef = useRef<HTMLInputElement>(null);
  const signatureBoxRef = useRef<HTMLButtonElement>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [signerName, setSignerName] = useState("");
  const [signatureDataUrl, setSignatureDataUrl] = useState("");
  const [finished, setFinished] = useState(false);
  const [sigModalOpen, setSigModalOpen] = useState(false);

  const filledCount =
    (signerName.trim().length > 0 ? 1 : 0) +
    (signatureDataUrl.length > 0 ? 1 : 0);
  const remainingCount = 2 - filledCount;

  function scrollToPage(page: number) {
    const targetPage = Math.min(TOTAL_PAGES, Math.max(1, page));
    setCurrentPage(targetPage);
    const el = viewportRef.current?.querySelector<HTMLElement>(
      `[data-agreement-page="${targetPage}"]`,
    );
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleToolbarStep() {
    if (!signerName.trim()) {
      setSignerName(defaultSigner);
      scrollToPage(1);
      window.setTimeout(() => signerFieldRef.current?.focus(), 120);
      return;
    }

    if (!signatureDataUrl) {
      scrollToPage(2);
      window.setTimeout(() => {
        signatureBoxRef.current?.focus();
        setSigModalOpen(true);
      }, 150);
      return;
    }

    setFinished(true);
  }

  function handleDownloadAgreement() {
    const company = draft.company.companyName || "Employer Organization";
    const summary = [
      "SAMATA HEALTH EMPLOYER AGREEMENT",
      `Organization: ${company}`,
      `Selected Plan: ${planName}`,
      `Authorized Signer: ${signerName || defaultSigner}`,
      `Signed: ${finished ? "Yes" : "Pending"}`,
      "",
      "1. Scope of Employer Benefit Setup & Member Access",
      "2. Usage-Based Billing & Monthly Invoicing",
      "3. HIPAA Privacy Safeguards & Aggregated Reporting",
      "4. Term & Termination",
    ].join("\n");
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "samata-employer-agreement.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  const companyName = draft.company.companyName || "Client Organization";
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        closeOnEscape={!sigModalOpen}
        size="lg"
        labelledBy="sign-agreement-modal-title"
      >
        <ModalTitle
          title={modalTitle}
          titleId="sign-agreement-modal-title"
          onClose={onClose}
          closeAriaLabel="Close employer agreement"
        />

        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <div className={styles.pageCounterGroup}>
              <input
                type="number"
                min={1}
                max={TOTAL_PAGES}
                value={currentPage}
                aria-label="Current agreement page"
                className={`${styles.pageInput} type-paragraph-small`}
                onChange={(e) => scrollToPage(Number(e.target.value) || 1)}
              />
              <span className={`${styles.pageTotal} type-label-medium-large`}>
                / {TOTAL_PAGES}
              </span>
            </div>

            <span className={styles.toolbarDivider} aria-hidden="true" />

            <div className={styles.zoomGroup}>
              <RoundedRectangleButton
                icon="minus"
                size="md"
                state="transparent"
                aria-label="Zoom out agreement"
                onClick={() => setZoom((prev) => Math.max(75, prev - 25))}
              />
              <span className={`${styles.zoomChip} type-paragraph-small`}>
                {zoom}%
              </span>
              <RoundedRectangleButton
                icon="plus"
                size="md"
                state="transparent"
                aria-label="Zoom in agreement"
                onClick={() => setZoom((prev) => Math.min(125, prev + 25))}
              />
            </div>

            <span className={styles.toolbarDivider} aria-hidden="true" />

            <RoundedRectangleButton
              icon="search"
              size="md"
              state={searchOpen ? "pressed" : "transparent"}
              aria-label="Search agreement"
              onClick={() => setSearchOpen((prev) => !prev)}
            />
            <RoundedRectangleButton
              icon="download-01"
              size="md"
              state="transparent"
              aria-label="Download employer agreement"
              onClick={handleDownloadAgreement}
            />
          </div>

          <div className={styles.toolbarRight}>
            {finished ? (
              <div className={styles.signedStatus} role="status">
                <span className={styles.signedCheckCircle} aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                <span className="type-label-medium-medium">
                  Successfully Signed
                </span>
              </div>
            ) : (
              <>
                <span
                  className={`${styles.statusPrompt} type-label-medium-medium`}
                >
                  {remainingCount === 2
                    ? "Please fill in 2 required fields"
                    : `${filledCount} of 2 fields required`}
                </span>
                <Button
                  type="button"
                  variant="primary"
                  size="xs"
                  onClick={handleToolbarStep}
                >
                  {remainingCount === 2
                    ? "Start"
                    : remainingCount === 1
                      ? "Next"
                      : "Finish"}
                </Button>
              </>
            )}
          </div>
        </div>

        {searchOpen && (
          <div className={styles.searchBar}>
            <Icon name="search" size={16} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.toLowerCase().includes("sign")) scrollToPage(2);
                if (val.toLowerCase().includes("billing")) scrollToPage(3);
              }}
              placeholder="Jump to keyword (e.g. billing, privacy, sign)..."
              className={`${styles.searchInput} type-paragraph-small`}
            />
          </div>
        )}

        <ScrollArea ref={viewportRef} className={styles.viewport}>
          <AgreementDocumentPages
            todayLabel={todayLabel}
            planName={planName}
            companyName={companyName}
            adminEmail={draft.account.workEmail}
            zoom={zoom}
            signerName={signerName}
            signatureDataUrl={signatureDataUrl}
            signerFieldRef={signerFieldRef}
            signatureBoxRef={signatureBoxRef}
            onSignerNameChange={(nextName) => {
              setSignerName(nextName);
              setFinished(false);
            }}
            onOpenSignatureModal={() => setSigModalOpen(true)}
          />
        </ScrollArea>

        <ModalAction
          secondaryLabel="Close"
          onSecondary={onClose}
          primaryLabel="Submit"
          primaryDisabled={!finished}
          onPrimary={() => {
            if (!finished) return;
            onComplete({
              signerName: signerName.trim() || defaultSigner,
              signerTitle: draft.account.jobTitle || "Employer Admin",
              signatureDataUrl,
            });
          }}
        />
      </Modal>

      <SignatureCaptureModal
        open={sigModalOpen}
        signerName={signerName}
        defaultSigner={defaultSigner}
        onClose={() => setSigModalOpen(false)}
        onAccept={(url) => {
          if (!signerName.trim()) {
            setSignerName(defaultSigner);
          }
          setSignatureDataUrl(url);
          setFinished(false);
          setSigModalOpen(false);
        }}
      />
    </>
  );
}
