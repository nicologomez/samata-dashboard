"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FileDropzone } from "@/components/patterns/FileDropzone";
import { ProgressUpload } from "@/components/patterns/ProgressUpload";
import { SelectField } from "@/components/ui/FormControls";
import { InputField } from "@/components/ui/InputField";
import {
  isTherapistLicensingStepValid,
  saveTherapistLicensingStep,
} from "@/services/signupService";
import type {
  TherapistLicensingFormValues,
  TherapistOnboardingConfig,
  TherapistUploadedDoc,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./TherapistSignupSteps.module.css";

const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
const SIMULATED_UPLOAD_MS = 650;

type UploadSlotKey = "licenseCertificate" | "malpracticeInsurance";

type Props = {
  config: TherapistOnboardingConfig;
  values: TherapistLicensingFormValues;
  onChange: (next: TherapistLicensingFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Therapist Setup Step 2 of 6 ("Licensing & credentials") matching Figma 1889:121504 & 1949:5514. */
export function TherapistLicensingStep({
  config,
  values,
  onChange,
  onBack,
  onContinue,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const latestValuesRef = useRef(values);
  const uploadTimersRef = useRef<Partial<Record<UploadSlotKey, number>>>({});

  useEffect(() => {
    latestValuesRef.current = values;
  }, [values]);

  useEffect(() => {
    const timers = uploadTimersRef.current;
    return () => {
      for (const timerId of Object.values(timers)) {
        if (timerId !== undefined) {
          window.clearTimeout(timerId);
        }
      }
    };
  }, []);

  const stepConfig = config.licensingStep;
  const canContinue = isTherapistLicensingStepValid(values);

  function clearSlotTimer(slot: UploadSlotKey) {
    const existing = uploadTimersRef.current[slot];
    if (existing !== undefined) {
      window.clearTimeout(existing);
      delete uploadTimersRef.current[slot];
    }
  }

  function updateField<K extends keyof TherapistLicensingFormValues>(
    key: K,
    value: TherapistLicensingFormValues[K],
  ) {
    setFeedback(null);
    onChange({ ...values, [key]: value });
  }

  function handleUploadSelect(slot: UploadSlotKey, file: File) {
    setFeedback(null);
    if (file.size > MAX_DOCUMENT_BYTES) {
      setFeedback({
        tone: "error",
        text: `${file.name} exceeds the 10MB file size limit.`,
      });
      return;
    }

    clearSlotTimer(slot);
    const totalBytes = Math.max(1024, file.size);
    const initialDoc: TherapistUploadedDoc = {
      fileName: file.name,
      fileSizeBytes: totalBytes,
      uploadedBytes: Math.round(totalBytes * 0.5),
      status: "uploading",
    };

    onChange({
      ...latestValuesRef.current,
      [slot]: initialDoc,
    });

    uploadTimersRef.current[slot] = window.setTimeout(() => {
      delete uploadTimersRef.current[slot];
      const current = latestValuesRef.current;
      const activeDoc = current[slot];
      if (!activeDoc || activeDoc.fileName !== initialDoc.fileName) return;
      onChange({
        ...current,
        [slot]: {
          ...activeDoc,
          uploadedBytes: activeDoc.fileSizeBytes,
          status: "completed",
        },
      });
    }, SIMULATED_UPLOAD_MS);
  }

  function handleRemoveUpload(slot: UploadSlotKey) {
    clearSlotTimer(slot);
    setFeedback(null);
    onChange({
      ...values,
      [slot]: null,
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await saveTherapistLicensingStep(values);
      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        return;
      }
      if (result.savedDraft) {
        onChange(result.savedDraft);
      }
      onContinue();
    } finally {
      setIsSubmitting(false);
    }
  }

  const uploadSlots: ReadonlyArray<{
    slot: UploadSlotKey;
    label: string;
    doc: TherapistUploadedDoc | null;
  }> = [
    {
      slot: "licenseCertificate",
      label: stepConfig.licenseCertLabel,
      doc: values.licenseCertificate,
    },
    {
      slot: "malpracticeInsurance",
      label: stepConfig.malpracticeLabel,
      doc: values.malpracticeInsurance,
    },
  ];

  return (
    <OnboardingStepShell
      overline={stepConfig.overline}
      heading={stepConfig.heading}
      subheading={stepConfig.subheading}
      canContinue={canContinue}
      isSubmitting={isSubmitting}
      feedback={feedback}
      onBack={onBack}
      onSubmit={handleSubmit}
    >
      <section className={styles.section} aria-labelledby="license-info-heading">
        <h2
          id="license-info-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.licenseInfoHeading}
        </h2>

        <div className={styles.rowTwo}>
          <SelectField
            id="therapist-highest-degree"
            label={stepConfig.highestDegreeLabel}
            value={values.highestDegree}
            options={stepConfig.highestDegreeOptions}
            onValueChange={(nextValue) =>
              updateField("highestDegree", nextValue)
            }
          />
          <SelectField
            id="therapist-license-type"
            label={stepConfig.licenseTypeLabel}
            value={values.licenseType}
            options={stepConfig.licenseTypeOptions}
            onValueChange={(nextValue) =>
              updateField("licenseType", nextValue)
            }
          />
        </div>

        <div className={styles.rowTwo}>
          <SelectField
            id="therapist-license-state"
            label={stepConfig.licenseStateLabel}
            value={values.licenseState}
            options={stepConfig.licenseStateOptions}
            searchable
            onValueChange={(nextValue) =>
              updateField("licenseState", nextValue)
            }
          />
          <InputField
            id="therapist-license-number"
            label={stepConfig.licenseNumberLabel}
            placeholder={stepConfig.licenseNumberPlaceholder}
            value={values.licenseNumber}
            onChange={(event) =>
              updateField("licenseNumber", event.target.value)
            }
            showHelperText={false}
          />
        </div>

        <div className={styles.rowTwo}>
          <SelectField
            id="therapist-license-status"
            label={stepConfig.licenseStatusLabel}
            value={values.licenseStatus}
            options={stepConfig.licenseStatusOptions}
            onValueChange={(nextValue) =>
              updateField("licenseStatus", nextValue)
            }
          />
          <InputField
            id="therapist-npi-number"
            label={stepConfig.npiLabel}
            placeholder={stepConfig.npiPlaceholder}
            inputMode="numeric"
            maxLength={10}
            value={values.npiNumber}
            onChange={(event) =>
              updateField("npiNumber", event.target.value)
            }
            showHelperText={false}
          />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="upload-docs-heading">
        <h2
          id="upload-docs-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.uploadHeading}
        </h2>

        <div className={styles.uploadStack}>
          {uploadSlots.map(({ slot, label, doc }) => (
            <div key={slot} className={styles.uploadField}>
              <p className={`${styles.subFieldLabel} type-paragraph-xsmall`}>
                {label}
              </p>
              {doc ? (
                <ProgressUpload
                  fileName={doc.fileName}
                  status={doc.status}
                  uploadedBytes={doc.uploadedBytes}
                  totalBytes={doc.fileSizeBytes}
                  removeLabel={`Remove ${doc.fileName}`}
                  onRemove={() => handleRemoveUpload(slot)}
                />
              ) : (
                <FileDropzone
                  variant="compact"
                  accept=".pdf,.jpg,.jpeg,.png"
                  title={stepConfig.dropzoneTitle}
                  subtitle={stepConfig.dropzoneSubtitle}
                  inputAriaLabel={label}
                  onFileSelect={(file) => handleUploadSelect(slot, file)}
                />
              )}
            </div>
          ))}
        </div>
      </section>
    </OnboardingStepShell>
  );
}
