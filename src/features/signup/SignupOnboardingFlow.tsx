"use client";

import { useState, type WheelEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { TileButtonsBig } from "@/components/ui/TileButtonsBig";
import type {
  EmployerCompanyFormValues,
  SignupPageData,
  SignupPathOption,
  SignupRoleId,
} from "@/types/signup";
import { EmployerCompanyStep } from "./EmployerCompanyStep";
import { OnboardingSidebar } from "./OnboardingSidebar";
import styles from "./SignupOnboardingFlow.module.css";

type SignupStage = "select" | "employer-step-1";

type Props = {
  data: SignupPageData;
};

/** Interactive two-phase Create Account landing and seamless GPU-composited onboarding sheet. */
export function SignupOnboardingFlow({ data }: Props) {
  const [selectedRole, setSelectedRole] = useState<SignupRoleId | null>(null);
  const [stage, setStage] = useState<SignupStage>("select");
  const [notice, setNotice] = useState<string | null>(null);
  const [companyValues, setCompanyValues] =
    useState<EmployerCompanyFormValues>(() => ({
      ...data.initialEmployerCompanyDraft,
    }));

  const isExpanded = stage === "employer-step-1";

  function handleSelectPath(path: SignupPathOption) {
    setSelectedRole(path.id);

    if (path.id === "employer" && path.onboardingReady) {
      setNotice(null);
      setStage("employer-step-1");
      return;
    }

    setNotice(path.pendingMessage ?? null);
  }

  function handleExpandFromCue() {
    if (selectedRole === "employer") {
      setNotice(null);
      setStage("employer-step-1");
      return;
    }

    const active = data.paths.find((p) => p.id === selectedRole);
    setNotice(
      active?.pendingMessage ??
        "Select I'm an employer above to begin Step 1 of 6.",
    );
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (!isExpanded && selectedRole === "employer" && event.deltaY > 24) {
      setStage("employer-step-1");
    }
  }

  return (
    <div className={styles.workspace} onWheel={handleWheel}>
      <div
        className={styles.stage}
        data-expanded={isExpanded ? "true" : "false"}
      >
        <section
          className={styles.heroSection}
          aria-labelledby="signup-hero-title"
          aria-hidden={isExpanded}
          inert={isExpanded ? true : undefined}
        >
          <div className={styles.heroMain}>
            <div className={styles.heroHeader}>
              <h1 id="signup-hero-title" className={styles.heroTitle}>
                <span className="type-display-small">
                  {data.heroTitleLead}{" "}
                </span>
                <em className={`${styles.heroAccent} type-display-alt-small`}>
                  {data.heroTitleAccent}
                </em>
              </h1>
              <p className={`${styles.heroSubtitle} type-paragraph-large`}>
                {data.heroSubtitle}
              </p>
            </div>

            <div
              className={styles.pathGrid}
              role="group"
              aria-label="Account role options"
            >
              {data.paths.map((path) => (
                <TileButtonsBig
                  key={path.id}
                  title={path.title}
                  subtitle={path.subtitle}
                  artworkSrc={path.artworkSrc}
                  artworkAlt={path.artworkAlt}
                  selected={selectedRole === path.id}
                  onClick={() => handleSelectPath(path)}
                />
              ))}
            </div>
          </div>

          <div className={styles.scrollArea}>
            {notice && (
              <p
                role="status"
                className={`${styles.pendingNotice} type-paragraph-small`}
              >
                {notice}
              </p>
            )}
            <button
              type="button"
              className={styles.scrollCue}
              onClick={handleExpandFromCue}
            >
              <span className="type-label-medium-medium">
                {data.scrollCueLabel}
              </span>
              <Icon name="mouse" size={20} className={styles.scrollCueIcon} />
            </button>
          </div>
        </section>

        <section
          className={styles.sheet}
          aria-label="Account onboarding setup"
          aria-hidden={!isExpanded}
        >
          {!isExpanded && (
            <div className={styles.sheetHandleArea}>
              <button
                type="button"
                className={styles.sheetHandleButton}
                aria-label="Continue to onboarding step"
                onClick={handleExpandFromCue}
              >
                <span className={styles.sheetHandle} aria-hidden="true" />
              </button>
            </div>
          )}

          <div
            className={styles.sheetBody}
            inert={!isExpanded ? true : undefined}
          >
            <OnboardingSidebar
              flowOverline={data.employerSetup.flowOverline}
              currentStep={1}
              totalSteps={data.employerSetup.totalSteps}
              stepTitle={data.employerSetup.stepTitle}
              steps={data.employerSetup.steps}
              copyrightText={data.copyrightText}
              privacyLabel={data.privacyLabel}
              privacyHref={data.privacyHref}
              termsLabel={data.termsLabel}
              termsHref={data.termsHref}
            />

            <div className={styles.mainPane}>
              <EmployerCompanyStep
                config={data.employerSetup}
                values={companyValues}
                onChange={setCompanyValues}
                onBack={() => setStage("select")}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
