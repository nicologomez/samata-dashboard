"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { InputField, SelectField } from "@/components/ui/FormControls";
import { InfoNote } from "@/components/ui/InfoNote";
import {
  isEmployerBillingStepValid,
  saveEmployerBillingStep,
} from "@/services/signupService";
import type {
  EmployerBillingFormValues,
  EmployerOnboardingConfig,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployerBillingStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  values: EmployerBillingFormValues;
  onChange: (next: EmployerBillingFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpirationInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/** Employer Setup Step 4 of 6 ("Set up monthly billing") matching Figma 1867:102665. */
export function EmployerBillingStep({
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

  const stepConfig = config.billingStep;
  const canContinue = isEmployerBillingStepValid(values);

  function updateField<K extends keyof EmployerBillingFormValues>(
    field: K,
    nextValue: EmployerBillingFormValues[K],
  ) {
    if (feedback) {
      setFeedback(null);
    }
    onChange({ ...values, [field]: nextValue });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await saveEmployerBillingStep(values);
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
      <section
        className={styles.section}
        aria-labelledby="billing-payment-method"
      >
        <h3
          id="billing-payment-method"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.paymentMethodHeading}
        </h3>

        <div className={styles.rowTwo}>
          <InputField
            id="billing-cardholder-name"
            label="Cardholder name"
            placeholder={stepConfig.cardholderPlaceholder}
            value={values.cardholderName}
            onChange={(e) => updateField("cardholderName", e.target.value)}
            autoComplete="cc-name"
            required
          />
          <InputField
            id="billing-card-number"
            label="Card number"
            placeholder={stepConfig.cardNumberPlaceholder}
            inputMode="numeric"
            value={values.cardNumber}
            onChange={(e) =>
              updateField("cardNumber", formatCardNumberInput(e.target.value))
            }
            autoComplete="cc-number"
            required
          />
        </div>

        <div className={styles.rowTwo}>
          <InputField
            id="billing-expiration"
            label="Expiration date"
            placeholder={stepConfig.expirationPlaceholder}
            inputMode="numeric"
            value={values.expirationDate}
            onChange={(e) =>
              updateField(
                "expirationDate",
                formatExpirationInput(e.target.value),
              )
            }
            autoComplete="cc-exp"
            required
          />
          <InputField
            id="billing-cvv"
            label="Security code (CVV)"
            placeholder={stepConfig.cvvPlaceholder}
            inputMode="numeric"
            maxLength={4}
            value={values.cvv}
            onChange={(e) =>
              updateField("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            autoComplete="cc-csc"
            required
          />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="billing-info-heading">
        <h3
          id="billing-info-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.billingInfoHeading}
        </h3>

        <InputField
          id="billing-ein"
          label="Company EIN"
          placeholder={stepConfig.einPlaceholder}
          value={values.companyEin}
          onChange={(e) => updateField("companyEin", e.target.value)}
          required
        />

        <InputField
          id="billing-street-address"
          label="Street Address"
          placeholder={stepConfig.streetPlaceholder}
          value={values.streetAddress}
          onChange={(e) => updateField("streetAddress", e.target.value)}
          autoComplete="street-address"
          required
        />

        <div className={styles.rowThree}>
          <SelectField
            id="billing-city"
            label="City"
            value={values.city}
            options={config.cities}
            searchable
            onValueChange={(val) => updateField("city", val)}
          />
          <SelectField
            id="billing-state"
            label="State"
            value={values.state}
            options={config.states}
            searchable
            onValueChange={(val) => updateField("state", val)}
          />
          <InputField
            id="billing-postal-code"
            label="ZIP/Postal"
            placeholder={stepConfig.postalPlaceholder}
            value={values.postalCode}
            onChange={(e) => updateField("postalCode", e.target.value)}
            autoComplete="postal-code"
            required
          />
        </div>

        <InfoNote className={styles.securityNote}>
          {stepConfig.securityNoteLead}
          <Link href="#" onClick={(event) => event.preventDefault()}>
            {stepConfig.billingDetailsLinkLabel}
          </Link>
          {stepConfig.securityNoteTail}
        </InfoNote>
      </section>
    </OnboardingStepShell>
  );
}
