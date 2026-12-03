"use client";

import { useEffect, useRef, useState, type WheelEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon, IconIllustration } from "@/components/ui/Icon";
import { TileButtonsBig } from "@/components/ui/TileButtonsBig";
import type {
  EmployeeOnboardingDraft,
  EmployerOnboardingDraft,
  SignupPageData,
  SignupPathOption,
  SignupRoleId,
  TherapistOnboardingDraft,
} from "@/types/signup";
import { EmployeeAboutStep } from "./EmployeeAboutStep";
import { EmployeeActivateStep } from "./EmployeeActivateStep";
import { EmployeeFocusStep } from "./EmployeeFocusStep";
import { EmployeeMatchesStep } from "./EmployeeMatchesStep";
import { EmployeePreferencesStep } from "./EmployeePreferencesStep";
import { EmployeeReviewStep } from "./EmployeeReviewStep";
import { EmployerAccountStep } from "./EmployerAccountStep";
import { EmployerBillingStep } from "./EmployerBillingStep";
import { EmployerCompanyStep } from "./EmployerCompanyStep";
import { EmployerInviteStep } from "./EmployerInviteStep";
import { EmployerPlanStep } from "./EmployerPlanStep";
import { EmployerReviewStep } from "./EmployerReviewStep";
import { OnboardingSidebar } from "./OnboardingSidebar";
import { TherapistFocusStep } from "./TherapistFocusStep";
import { TherapistIdentityStep } from "./TherapistIdentityStep";
import { TherapistLicensingStep } from "./TherapistLicensingStep";
import { TherapistPracticeStep } from "./TherapistPracticeStep";
import { TherapistPreferencesStep } from "./TherapistPreferencesStep";
import { TherapistReviewStep } from "./TherapistReviewStep";
import styles from "./SignupOnboardingFlow.module.css";

type ActiveOnboardingRole = "employer" | "employee" | "therapist";
type SignupStage = "select" | "onboarding" | "success";

function isActiveOnboardingRole(
  role: SignupRoleId | null,
): role is ActiveOnboardingRole {
  return role === "employer" || role === "employee" || role === "therapist";
}

type Props = {
  data: SignupPageData;
};

/** Interactive Create Account landing and pinned-sidebar multi-step onboarding drawer. */
export function SignupOnboardingFlow({ data }: Props) {
  const [selectedRole, setSelectedRole] = useState<SignupRoleId | null>(null);
  const [activeRole, setActiveRole] =
    useState<ActiveOnboardingRole>("employer");
  const [stage, setStage] = useState<SignupStage>("select");
  const [successRedirectHref, setSuccessRedirectHref] = useState("/");
  const [employerDraft, setEmployerDraft] = useState<EmployerOnboardingDraft>(
    () => ({
      ...data.initialDrafts.employer,
    }),
  );
  const [employeeDraft, setEmployeeDraft] = useState<EmployeeOnboardingDraft>(
    () => ({
      ...data.initialDrafts.employee,
    }),
  );
  const [therapistDraft, setTherapistDraft] =
    useState<TherapistOnboardingDraft>(() => ({
      ...data.initialDrafts.therapist,
    }));

  const mainPaneRef = useRef<HTMLDivElement>(null);
  const isExpanded = stage === "onboarding";
  const currentStep =
    activeRole === "employee"
      ? employeeDraft.currentStep
      : activeRole === "therapist"
        ? therapistDraft.currentStep
        : employerDraft.currentStep;

  useEffect(() => {
    if (isExpanded && mainPaneRef.current) {
      mainPaneRef.current.scrollTop = 0;
    }
  }, [currentStep, isExpanded, activeRole]);

  function openRoleOnboarding(role: ActiveOnboardingRole) {
    setActiveRole(role);
    setStage("onboarding");
  }

  function handleSelectPath(path: SignupPathOption) {
    setSelectedRole(path.id);

    if (path.onboardingReady && isActiveOnboardingRole(path.id)) {
      openRoleOnboarding(path.id);
    }
  }

  function handleExpandFromCue() {
    if (isActiveOnboardingRole(selectedRole)) {
      openRoleOnboarding(selectedRole);
    }
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (
      !isExpanded &&
      isActiveOnboardingRole(selectedRole) &&
      event.deltaY > 24
    ) {
      openRoleOnboarding(selectedRole);
    }
  }

  function goToEmployerStep(step: EmployerOnboardingDraft["currentStep"]) {
    setEmployerDraft((prev) => ({ ...prev, currentStep: step }));
  }

  function goToEmployeeStep(step: EmployeeOnboardingDraft["currentStep"]) {
    setEmployeeDraft((prev) => ({ ...prev, currentStep: step }));
  }

  function goToTherapistStep(step: TherapistOnboardingDraft["currentStep"]) {
    setTherapistDraft((prev) => ({ ...prev, currentStep: step }));
  }

  const sidebarSetup =
    activeRole === "employee"
      ? data.employeeSetup
      : activeRole === "therapist"
        ? data.therapistSetup
        : data.employerSetup;
  const activeStepMeta =
    sidebarSetup.steps.find((s) => s.stepNumber === currentStep) ??
    sidebarSetup.steps[0];

  if (stage === "success") {
    const reviewStepConfig =
      activeRole === "employee"
        ? data.employeeSetup.reviewStep
        : activeRole === "therapist"
          ? data.therapistSetup.reviewStep
          : data.employerSetup.reviewStep;
    const primaryHref =
      activeRole === "therapist" ? "/" : successRedirectHref;
    const secondaryHref =
      activeRole === "employee" ? successRedirectHref : "/support";

    return (
      <div className={styles.workspace}>
        <section
          className={styles.successStage}
          aria-labelledby="signup-success-heading"
        >
          <div className={styles.successCard}>
            <div className={styles.successHero}>
              <IconIllustration
                name={reviewStepConfig.successIllustration}
                size={172}
              />
              <div className={styles.successCopy}>
                <h1
                  id="signup-success-heading"
                  className={`${styles.successTitle} type-heading-alt-regular-h2`}
                >
                  {reviewStepConfig.successHeading}
                </h1>
                <p className={`${styles.successSubtitle} type-paragraph-medium`}>
                  {reviewStepConfig.successSubheading}
                </p>
              </div>
            </div>

            <div className={styles.successActions}>
              <Button href={primaryHref} variant="primary" size="md">
                {reviewStepConfig.successPrimaryLabel}
              </Button>
              <Button href={secondaryHref} variant="secondary" size="md">
                {reviewStepConfig.successSecondaryLabel}
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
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
                  illustration={path.illustration}
                  selected={selectedRole === path.id}
                  onClick={() => handleSelectPath(path)}
                />
              ))}
            </div>
          </div>

          <div className={styles.scrollArea}>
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
              flowOverline={sidebarSetup.flowOverline}
              currentStep={currentStep}
              totalSteps={sidebarSetup.totalSteps}
              stepTitle={activeStepMeta?.stepTitle ?? sidebarSetup.stepTitle}
              steps={sidebarSetup.steps}
              copyrightText={data.copyrightText}
              privacyLabel={data.privacyLabel}
              privacyHref={data.privacyHref}
              termsLabel={data.termsLabel}
              termsHref={data.termsHref}
            />

            <div ref={mainPaneRef} className={styles.mainPane}>
              {activeRole === "employer" && (
                <>
                  {currentStep === 1 && (
                    <EmployerCompanyStep
                      config={data.employerSetup}
                      values={employerDraft.company}
                      onChange={(company) =>
                        setEmployerDraft((prev) => ({ ...prev, company }))
                      }
                      onBack={() => setStage("select")}
                      onContinue={() => goToEmployerStep(2)}
                    />
                  )}

                  {currentStep === 2 && (
                    <EmployerAccountStep
                      config={data.employerSetup}
                      values={employerDraft.account}
                      onChange={(account) =>
                        setEmployerDraft((prev) => ({ ...prev, account }))
                      }
                      onBack={() => goToEmployerStep(1)}
                      onContinue={() => goToEmployerStep(3)}
                    />
                  )}

                  {currentStep === 3 && (
                    <EmployerPlanStep
                      config={data.employerSetup}
                      values={employerDraft.plan}
                      onChange={(plan) =>
                        setEmployerDraft((prev) => ({ ...prev, plan }))
                      }
                      onBack={() => goToEmployerStep(2)}
                      onContinue={() => goToEmployerStep(4)}
                    />
                  )}

                  {currentStep === 4 && (
                    <EmployerBillingStep
                      config={data.employerSetup}
                      values={employerDraft.billing}
                      onChange={(billing) =>
                        setEmployerDraft((prev) => ({ ...prev, billing }))
                      }
                      onBack={() => goToEmployerStep(3)}
                      onContinue={() => goToEmployerStep(5)}
                    />
                  )}

                  {currentStep === 5 && (
                    <EmployerInviteStep
                      config={data.employerSetup}
                      values={employerDraft.invite}
                      onChange={(invite) =>
                        setEmployerDraft((prev) => ({ ...prev, invite }))
                      }
                      onBack={() => goToEmployerStep(4)}
                      onContinue={() => goToEmployerStep(6)}
                    />
                  )}

                  {currentStep === 6 && (
                    <EmployerReviewStep
                      config={data.employerSetup}
                      draft={employerDraft}
                      onChange={setEmployerDraft}
                      onBack={() => goToEmployerStep(5)}
                      onEditInvites={() => goToEmployerStep(5)}
                      onSuccess={(redirectPath) => {
                        setSuccessRedirectHref(redirectPath);
                        setStage("success");
                      }}
                    />
                  )}
                </>
              )}

              {activeRole === "employee" && (
                <>
                  {currentStep === 1 && (
                    <EmployeeActivateStep
                      config={data.employeeSetup}
                      values={employeeDraft.activate}
                      onChange={(activate) =>
                        setEmployeeDraft((prev) => ({ ...prev, activate }))
                      }
                      onBack={() => setStage("select")}
                      onContinue={() => goToEmployeeStep(2)}
                    />
                  )}

                  {currentStep === 2 && (
                    <EmployeeAboutStep
                      config={data.employeeSetup}
                      values={employeeDraft.about}
                      onChange={(about) =>
                        setEmployeeDraft((prev) => ({ ...prev, about }))
                      }
                      onBack={() => goToEmployeeStep(1)}
                      onContinue={() => goToEmployeeStep(3)}
                    />
                  )}

                  {currentStep === 3 && (
                    <EmployeeFocusStep
                      config={data.employeeSetup}
                      values={employeeDraft.focus}
                      onChange={(focus) =>
                        setEmployeeDraft((prev) => ({ ...prev, focus }))
                      }
                      onBack={() => goToEmployeeStep(2)}
                      onContinue={() => goToEmployeeStep(4)}
                    />
                  )}

                  {currentStep === 4 && (
                    <EmployeePreferencesStep
                      config={data.employeeSetup}
                      values={employeeDraft.preferences}
                      onChange={(preferences) =>
                        setEmployeeDraft((prev) => ({ ...prev, preferences }))
                      }
                      onBack={() => goToEmployeeStep(3)}
                      onContinue={() => goToEmployeeStep(5)}
                    />
                  )}

                  {currentStep === 5 && (
                    <EmployeeMatchesStep
                      config={data.employeeSetup}
                      focus={employeeDraft.focus}
                      preferences={employeeDraft.preferences}
                      onBack={() => goToEmployeeStep(4)}
                      onContinue={() => goToEmployeeStep(6)}
                    />
                  )}

                  {currentStep === 6 && (
                    <EmployeeReviewStep
                      config={data.employeeSetup}
                      draft={employeeDraft}
                      onChange={setEmployeeDraft}
                      onBack={() => goToEmployeeStep(5)}
                      onSuccess={(redirectPath) => {
                        setSuccessRedirectHref(redirectPath);
                        setStage("success");
                      }}
                    />
                  )}
                </>
              )}

              {activeRole === "therapist" && (
                <>
                  {currentStep === 1 && (
                    <TherapistPracticeStep
                      config={data.therapistSetup}
                      values={therapistDraft.practice}
                      onChange={(practice) =>
                        setTherapistDraft((prev) => ({ ...prev, practice }))
                      }
                      onBack={() => setStage("select")}
                      onContinue={() => goToTherapistStep(2)}
                    />
                  )}

                  {currentStep === 2 && (
                    <TherapistLicensingStep
                      config={data.therapistSetup}
                      values={therapistDraft.licensing}
                      onChange={(licensing) =>
                        setTherapistDraft((prev) => ({ ...prev, licensing }))
                      }
                      onBack={() => goToTherapistStep(1)}
                      onContinue={() => goToTherapistStep(3)}
                    />
                  )}

                  {currentStep === 3 && (
                    <TherapistFocusStep
                      config={data.therapistSetup}
                      values={therapistDraft.focus}
                      onChange={(focus) =>
                        setTherapistDraft((prev) => ({ ...prev, focus }))
                      }
                      onBack={() => goToTherapistStep(2)}
                      onContinue={() => goToTherapistStep(4)}
                    />
                  )}

                  {currentStep === 4 && (
                    <TherapistIdentityStep
                      config={data.therapistSetup}
                      values={therapistDraft.identity}
                      onChange={(identity) =>
                        setTherapistDraft((prev) => ({ ...prev, identity }))
                      }
                      onBack={() => goToTherapistStep(3)}
                      onContinue={() => goToTherapistStep(5)}
                    />
                  )}

                  {currentStep === 5 && (
                    <TherapistPreferencesStep
                      config={data.therapistSetup}
                      values={therapistDraft.preferences}
                      onChange={(preferences) =>
                        setTherapistDraft((prev) => ({ ...prev, preferences }))
                      }
                      onBack={() => goToTherapistStep(4)}
                      onContinue={() => goToTherapistStep(6)}
                    />
                  )}

                  {currentStep === 6 && (
                    <TherapistReviewStep
                      config={data.therapistSetup}
                      draft={therapistDraft}
                      onChange={setTherapistDraft}
                      onBack={() => goToTherapistStep(5)}
                      onSuccess={(redirectPath) => {
                        setSuccessRedirectHref(redirectPath);
                        setStage("success");
                      }}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
