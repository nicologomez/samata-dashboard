"use client";

import Link from "next/link";
import { useMemo, type FormEvent } from "react";
import { TherapistCard } from "@/components/patterns/TherapistCard";
import { InfoNote } from "@/components/ui/InfoNote";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { matchTherapistsForEmployee } from "@/services/signupService";
import type {
  EmployeeFocusFormValues,
  EmployeeOnboardingConfig,
  EmployeePreferencesFormValues,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployeeSignupSteps.module.css";

type Props = {
  config: EmployeeOnboardingConfig;
  focus: EmployeeFocusFormValues;
  preferences: EmployeePreferencesFormValues;
  onBack: () => void;
  onContinue: () => void;
};

/** Employee Setup Step 5 of 6 ("Your matches") matching Figma 1918:140603 & 2443:17551. */
export function EmployeeMatchesStep({
  config,
  focus,
  preferences,
  onBack,
  onContinue,
}: Props) {
  const stepConfig = config.matchesStep;

  const matchedTherapists = useMemo(
    () =>
      matchTherapistsForEmployee(config.therapists, focus, preferences),
    [config.therapists, focus, preferences],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onContinue();
  }

  const countLabel = `${matchedTherapists.length} ${
    matchedTherapists.length === 1 ? "Therapist" : "Therapists"
  } Found`;

  return (
    <OnboardingStepShell
      overline={stepConfig.overline}
      heading={stepConfig.heading}
      subheading={stepConfig.subheading}
      canContinue
      continueLabel={stepConfig.continueDefaultLabel}
      continueVariant="secondary"
      onBack={onBack}
      onSubmit={handleSubmit}
    >
      <section className={styles.section} aria-labelledby="employee-matches">
        <h3
          id="employee-matches"
          className={`${styles.matchesCount} type-label-medium-medium`}
        >
          {countLabel}
        </h3>

        <div className={styles.matchesFrame}>
          <ScrollArea maxHeight={448}>
            <div className={styles.matchesList}>
              {matchedTherapists.map((therapist) => (
                <TherapistCard
                  key={therapist.id}
                  name={therapist.name}
                  subtitle={therapist.credentials}
                  avatarSrc={therapist.avatarSrc}
                  nextAvailable={therapist.nextAvailable}
                  tags={therapist.specialties}
                  modalities={therapist.modalities}
                  viewLabel={stepConfig.viewButtonLabel}
                  bookLabel={stepConfig.bookButtonLabel}
                  onView={() => {}}
                  onBook={() => {}}
                />
              ))}
            </div>
          </ScrollArea>
        </div>

        <InfoNote>
          {stepConfig.infoNotePrefix}
          <Link
            href="#"
            onClick={(event) => event.preventDefault()}
            className={styles.inlineLink}
          >
            {stepConfig.infoNoteLinkLabel}
          </Link>
          .
        </InfoNote>
      </section>
    </OnboardingStepShell>
  );
}
