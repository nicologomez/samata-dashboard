"use client";

import Image from "next/image";
import { useState } from "react";
import { InfoNote } from "@/components/ui/InfoNote";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { StepBadge } from "@/components/ui/StepBadge";
import { buildHrisSyncRoster } from "@/services/signupService";
import type { ReviewEmployeeRecord } from "@/types/employerEmployees";
import type {
  EmployerInviteStepConfig,
  HrisFieldMappingItem,
  HrisSyncSchedule,
} from "@/types/signup";
import {
  ConnectHrisAuthStep,
  ConnectHrisRulesStep,
} from "./ConnectHrisSyncSteps";
import styles from "./ConnectHrisModal.module.css";

type ModalStep = 1 | 2 | 3;

export type HrisSyncConfirmPayload = {
  readonly providerId: string;
  readonly providerName: string;
  readonly syncSchedule: HrisSyncSchedule;
  readonly syncedRecords: readonly ReviewEmployeeRecord[];
};

type Props = {
  open: boolean;
  initialProviderId?: string;
  config: EmployerInviteStepConfig;
  onClose: () => void;
  onConfirm: (payload: HrisSyncConfirmPayload) => void;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Multi-step Connect your HRIS modal (Figma 1942:120815 Step 1, 1943:140733 Step 2, 2042:52272 Step 3). */
export function ConnectHrisModal({
  open,
  initialProviderId,
  config,
  onClose,
  onConfirm,
}: Props) {
  const [step, setStep] = useState<ModalStep>(1);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialProviderId ?? null,
  );
  const [requestedNote, setRequestedNote] = useState(false);

  // Step 2: Authentication (API key defaults cleanly to "0000" per Figma sandbox requirement)
  const [subdomain, setSubdomain] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [apiKey, setApiKey] = useState("0000");

  // Step 3: Sync Rules & Field Mapping
  const [includedTypes, setIncludedTypes] = useState<readonly string[]>([
    "Full-time",
    "Part-time",
    "Contract",
  ]);
  const [syncSchedule, setSyncSchedule] = useState<HrisSyncSchedule>("daily");
  const [mappings, setMappings] = useState<readonly HrisFieldMappingItem[]>(
    () => config.hrisStep3DefaultMappings,
  );

  const selectedProvider =
    config.hrisDirectory.find((item) => item.id === selectedId) ?? null;

  const canAuthorize =
    subdomain.trim().length > 0 &&
    EMAIL_PATTERN.test(adminEmail.trim()) &&
    apiKey.trim().length > 0;

  function handleClose() {
    setStep(1);
    setRequestedNote(false);
    onClose();
  }

  function toggleEmploymentType(typeValue: string) {
    setIncludedTypes((prev) =>
      prev.includes(typeValue)
        ? prev.filter((item) => item !== typeValue)
        : [...prev, typeValue],
    );
  }

  function updateMapping(
    rowId: string,
    patch: Partial<Pick<HrisFieldMappingItem, "sourceField" | "targetField">>,
  ) {
    setMappings((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row)),
    );
  }

  function handleSyncImport() {
    if (!selectedProvider || includedTypes.length === 0) return;
    const syncedRecords = buildHrisSyncRoster(
      config.hrisSampleRoster,
      includedTypes,
    );
    setStep(1);
    onConfirm({
      providerId: selectedProvider.id,
      providerName: selectedProvider.name,
      syncSchedule,
      syncedRecords,
    });
  }

  const headerTitle =
    step === 1
      ? config.hrisStepTitle
      : step === 2
        ? `Authenticate ${selectedProvider?.name ?? "HRIS"}`
        : config.hrisStep3Title;

  const headerSubtitle =
    step === 1
      ? config.hrisStepSubtitle
      : step === 2
        ? config.hrisStep2Subtitle
        : config.hrisStep3Subtitle;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="md"
      labelledBy="connect-hris-title"
    >
      <ModalTitle
        title={config.hrisModalTitle}
        titleId="connect-hris-title"
        onClose={handleClose}
      />

      <div className={styles.bodyWrap}>
        <div className={styles.topProgressTrack} aria-hidden="true">
          <div className={styles.topProgressFill} data-step={step} />
        </div>

        <div className={styles.stepHeader}>
          <StepBadge step={step} status="active" />
          <div className={styles.stepCopy}>
            <strong className={`${styles.stepTitle} type-label-medium-large`}>
              {headerTitle}
            </strong>
            <p className={`${styles.stepSubtitle} type-paragraph-small`}>
              {headerSubtitle}
            </p>
          </div>
        </div>

        {step === 1 && (
          <>
            <div
              className={styles.providerGrid}
              role="radiogroup"
              aria-label={config.hrisStepTitle}
            >
              {config.hrisDirectory.map((provider) => {
                const isSelected = selectedId === provider.id;
                return (
                  <button
                    key={provider.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-selected={isSelected ? "true" : "false"}
                    className={styles.providerCard}
                    onClick={() => setSelectedId(provider.id)}
                  >
                    <span className={styles.logoBox}>
                      <Image
                        src={provider.logoSrc}
                        alt=""
                        width={provider.logoFullBleed ? 44 : 34}
                        height={provider.logoFullBleed ? 44 : 34}
                        data-full={provider.logoFullBleed ? "true" : "false"}
                        className={styles.logoImage}
                      />
                    </span>
                    <span className={styles.providerMeta}>
                      <strong
                        className={`${styles.providerName} type-heading-h6`}
                      >
                        {provider.name}
                      </strong>
                      <span
                        className={`${styles.providerSubtitle} type-label-medium-small`}
                      >
                        {provider.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <InfoNote>
              {config.hrisMissingPrompt}
              <button type="button" onClick={() => setRequestedNote(true)}>
                {config.hrisRequestLinkLabel}
              </button>
              {config.hrisMissingTail}
            </InfoNote>

            {requestedNote && (
              <p
                role="status"
                className={`${styles.requestFeedback} type-paragraph-xsmall`}
              >
                Integration request noted — you can continue with CSV or
                individual invites anytime.
              </p>
            )}
          </>
        )}

        {step === 2 && selectedProvider && (
          <ConnectHrisAuthStep
            config={config}
            provider={selectedProvider}
            subdomain={subdomain}
            adminEmail={adminEmail}
            apiKey={apiKey}
            onSubdomainChange={setSubdomain}
            onAdminEmailChange={setAdminEmail}
            onApiKeyChange={setApiKey}
          />
        )}

        {step === 3 && (
          <ConnectHrisRulesStep
            config={config}
            includedTypes={includedTypes}
            syncSchedule={syncSchedule}
            mappings={mappings}
            onToggleEmploymentType={toggleEmploymentType}
            onSyncScheduleChange={setSyncSchedule}
            onUpdateMapping={updateMapping}
          />
        )}
      </div>

      {step === 1 && (
        <ModalAction
          secondaryLabel="Cancel"
          onSecondary={handleClose}
          primaryLabel="Continue"
          primaryDisabled={!selectedProvider}
          onPrimary={() => {
            if (selectedProvider) setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <ModalAction
          secondaryLabel="Back"
          onSecondary={() => setStep(1)}
          primaryLabel="Authorize access"
          primaryDisabled={!canAuthorize}
          onPrimary={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <ModalAction
          secondaryLabel="Cancel"
          onSecondary={handleClose}
          primaryLabel="Sync & Import"
          primaryDisabled={includedTypes.length === 0}
          onPrimary={handleSyncImport}
        />
      )}
    </Modal>
  );
}
