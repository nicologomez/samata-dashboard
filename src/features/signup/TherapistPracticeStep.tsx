"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Calendar } from "@/components/ui/Calendar";
import { formatShortDate } from "@/components/ui/DateRangeField";
import { SelectField } from "@/components/ui/FormControls";
import { InputField } from "@/components/ui/InputField";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import {
  isTherapistPracticeStepValid,
  saveTherapistPracticeStep,
} from "@/services/signupService";
import type {
  TherapistOnboardingConfig,
  TherapistPracticeFormValues,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import { PasswordFieldsSection } from "./PasswordFieldsSection";
import styles from "./TherapistSignupSteps.module.css";

type Props = {
  config: TherapistOnboardingConfig;
  values: TherapistPracticeFormValues;
  onChange: (next: TherapistPracticeFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

function parseDisplayDate(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

/** Therapist Setup Step 1 of 6 ("About your practice") matching Figma 1925:143137. */
export function TherapistPracticeStep({
  config,
  values,
  onChange,
  onBack,
  onContinue,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dobOpen, setDobOpen] = useState(false);
  const [popoverCoords, setPopoverCoords] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const dobAnchorRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const dobPopoverId = useId();

  const stepConfig = config.practiceStep;
  const canContinue = isTherapistPracticeStepValid(values);
  const parsedDob = useMemo(
    () => parseDisplayDate(values.dateOfBirth),
    [values.dateOfBirth],
  );

  function openDobCalendar() {
    const anchor = dobAnchorRef.current;
    if (anchor) {
      const rect = anchor.getBoundingClientRect();
      setPopoverCoords({
        top: Math.min(rect.bottom + 8, Math.max(16, window.innerHeight - 360)),
        left: Math.min(rect.left, Math.max(16, window.innerWidth - 332)),
      });
    }
    setDobOpen((prev) => !prev);
  }

  useEffect(() => {
    if (!dobOpen) return;

    function handleMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !dobAnchorRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setDobOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDobOpen(false);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dobOpen]);

  function updateField<K extends keyof TherapistPracticeFormValues>(
    key: K,
    value: TherapistPracticeFormValues[K],
  ) {
    setFeedback(null);
    onChange({ ...values, [key]: value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await saveTherapistPracticeStep(values);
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
      <section className={styles.section} aria-labelledby="practice-type-heading">
        <h2
          id="practice-type-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.practiceTypeLabel}
        </h2>

        <div className={styles.rowTwo} role="radiogroup" aria-label={stepConfig.practiceTypeLabel}>
          {stepConfig.practiceOptions.map((option) => {
            const isSelected = values.practiceType === option.id;
            return (
              <TileButtonVertical
                key={option.id}
                icon={option.icon}
                title={option.title}
                subtitle={option.subtitle}
                state={isSelected ? "pressed" : "default"}
                aria-checked={isSelected}
                aria-disabled={!option.available}
                role="radio"
                onClick={() => {
                  if (!option.available) return;
                  updateField("practiceType", option.id);
                }}
              />
            );
          })}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="basic-info-heading">
        <h2
          id="basic-info-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.basicInfoHeading}
        </h2>

        <div className={styles.sectionBody}>
          <div className={styles.section}>
            <div className={styles.rowTwo}>
              <InputField
                id="therapist-first-name"
                label="First Name"
                placeholder={stepConfig.firstNamePlaceholder}
                autoComplete="given-name"
                value={values.firstName}
                onChange={(event) =>
                  updateField("firstName", event.target.value)
                }
                showHelperText={false}
              />
              <InputField
                id="therapist-last-name"
                label="Last Name"
                placeholder={stepConfig.lastNamePlaceholder}
                autoComplete="family-name"
                value={values.lastName}
                onChange={(event) =>
                  updateField("lastName", event.target.value)
                }
                showHelperText={false}
              />
            </div>

            <div className={styles.rowTwo}>
              <InputField
                id="therapist-email"
                label="Email"
                type="email"
                placeholder={stepConfig.emailPlaceholder}
                autoComplete="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                showHelperText={false}
              />

              <div ref={dobAnchorRef} className={styles.dobAnchor}>
                <InputField
                  id="therapist-dob"
                  label="Date of Birth"
                  placeholder={stepConfig.dobPlaceholder}
                  value={values.dateOfBirth}
                  showRightIcon
                  rightIcon="calendar"
                  rightIconLabel="Choose date of birth"
                  onRightIconClick={openDobCalendar}
                  onChange={(event) =>
                    updateField("dateOfBirth", event.target.value)
                  }
                  showHelperText={false}
                />
              </div>
            </div>

            <div className={styles.rowThree}>
              <SelectField
                id="therapist-city"
                label="City"
                value={values.city}
                placeholder={stepConfig.cityPlaceholder}
                options={stepConfig.cities}
                searchable
                onValueChange={(nextValue) => updateField("city", nextValue)}
              />
              <SelectField
                id="therapist-state"
                label="State"
                value={values.state}
                placeholder={stepConfig.statePlaceholder}
                options={stepConfig.states}
                searchable
                onValueChange={(nextValue) => updateField("state", nextValue)}
              />
              <InputField
                id="therapist-postal-code"
                label="ZIP/Postal"
                placeholder={stepConfig.postalCodePlaceholder}
                autoComplete="postal-code"
                value={values.postalCode}
                onChange={(event) =>
                  updateField("postalCode", event.target.value)
                }
                showHelperText={false}
              />
            </div>
          </div>

          <div className={styles.subSection}>
            <p className={`${styles.subFieldLabel} type-paragraph-xsmall`}>
              {stepConfig.pronounsLabel}
            </p>
            <div
              className={styles.pillGroup}
              role="radiogroup"
              aria-label={stepConfig.pronounsLabel}
            >
              {stepConfig.pronounsOptions.map((option) => {
                const isSelected = values.pronouns === option.value;
                return (
                  <Button
                    key={option.value}
                    type="button"
                    variant="pills"
                    size="sm"
                    state={isSelected ? "pressed" : undefined}
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => updateField("pronouns", option.value)}
                  >
                    {option.label}
                  </Button>
                );
              })}
            </div>
          </div>

          <InputField
            id="therapist-headline"
            label={stepConfig.headlineLabel}
            placeholder={stepConfig.headlinePlaceholder}
            value={values.headline}
            maxLength={stepConfig.headlineMaxLength}
            helperText={stepConfig.headlineHelperText}
            onChange={(event) => updateField("headline", event.target.value)}
          />

          <InputField
            id="therapist-bio"
            multiline
            label={stepConfig.bioLabel}
            placeholder={stepConfig.bioPlaceholder}
            value={values.bio}
            maxLength={stepConfig.bioMaxLength}
            helperText={stepConfig.bioHelperText}
            className={styles.textareaInput}
            onChange={(event) => updateField("bio", event.target.value)}
          />
        </div>
      </section>

      <PasswordFieldsSection
        idPrefix="therapist-practice"
        heading={stepConfig.passwordSectionHeading}
        password={values.password}
        confirmPassword={values.confirmPassword}
        passwordPlaceholder={stepConfig.passwordPlaceholder}
        passwordRequirementText={stepConfig.passwordRequirementText}
        confirmPasswordPlaceholder={stepConfig.confirmPasswordPlaceholder}
        confirmPasswordHelperText={stepConfig.confirmPasswordHelperText}
        confirmPasswordMatchedText={stepConfig.confirmPasswordMatchedText}
        onPasswordChange={(nextValue) => updateField("password", nextValue)}
        onConfirmPasswordChange={(nextValue) =>
          updateField("confirmPassword", nextValue)
        }
      />

      {dobOpen &&
        createPortal(
          <div
            ref={popoverRef}
            id={dobPopoverId}
            className={styles.dobPopover}
            style={{ top: popoverCoords.top, left: popoverCoords.left }}
          >
            <Calendar
              value={parsedDob}
              initialMonth={parsedDob ?? new Date(1990, 0, 15)}
              ariaLabel="Date of Birth calendar"
              onSelect={(date) => {
                updateField("dateOfBirth", formatShortDate(date));
                setDobOpen(false);
              }}
            />
          </div>,
          document.body,
        )}
    </OnboardingStepShell>
  );
}
