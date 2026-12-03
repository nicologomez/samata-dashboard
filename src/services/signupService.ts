import { signupPageFixture } from "@/data/signup";
import {
  applyDuplicateEmailStatuses,
  evaluateReviewEmployee,
} from "@/services/bulkImportService";
import { PORTAL_ROLE_ROUTES } from "@/types/auth";
import type { ReviewEmployeeRecord } from "@/types/employerEmployees";
import type {
  EmployeeAboutFormValues,
  EmployeeActivateFormValues,
  EmployeeBenefitRecord,
  EmployeeFocusFormValues,
  EmployeeInvitedRecord,
  EmployeePreferencesFormValues,
  EmployeeReviewSubmitValues,
  EmployeeTherapistMatch,
  EmployerAccountFormValues,
  EmployerBillingFormValues,
  EmployerCompanyFormValues,
  EmployerEligibilityAllowances,
  EmployerInviteFormValues,
  EmployerOnboardingDraft,
  EmployerPlanOption,
  EmployerPlanSelectionValues,
  EmployerReviewSignValues,
  OnboardingSubmissionResult,
  RoleOnboardingDraftMap,
  SaveEmployerCompanyResult,
  SaveEmployerStepResult,
  SignupPageData,
  SignupRoleId,
  TeamInviteEntry,
  TherapistFocusFormValues,
  TherapistIdentityFormValues,
  TherapistLicensingFormValues,
  TherapistModalityKey,
  TherapistPracticeFormValues,
  TherapistPreferencesFormValues,
  TherapistReviewFormValues,
} from "@/types/signup";

const EMPLOYER_DRAFT_KEY = "samata_employer_signup_company_draft";
const ROLE_DRAFT_KEY_PREFIX = "samata_onboarding_draft_";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface PasswordStrengthSummary {
  readonly score: 0 | 1 | 2 | 3 | 4;
  readonly hasMinLength: boolean;
  readonly hasUppercase: boolean;
  readonly hasLowercase: boolean;
  readonly hasNumber: boolean;
  readonly hasSymbol: boolean;
  readonly isValid: boolean;
}

export async function getSignupPageData(): Promise<SignupPageData> {
  // Future live API integration point:
  // const res = await fetch(`${process.env.API_URL}/onboarding/config`, { cache: "no-store" });
  return structuredClone(signupPageFixture);
}

export function normalizeWebsiteUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** Client-side UI strength evaluation mirroring the 4-bar indicator in Figma Step 2. */
export function evaluatePasswordStrength(
  password: string,
): PasswordStrengthSummary {
  const hasMinLength = password.length >= 10;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const checks = [
    hasMinLength,
    hasUppercase && hasLowercase,
    hasNumber,
    hasSymbol,
  ].filter(Boolean).length;

  return {
    score: checks as 0 | 1 | 2 | 3 | 4,
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSymbol,
    isValid:
      hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSymbol,
  };
}

export function buildDefaultEligibilityForPlan(
  plan: EmployerPlanOption,
): EmployerEligibilityAllowances {
  const map: Record<string, number> = {
    fullTime: 12,
    partTime: 6,
    contractors: 0,
    contentModerators: 0,
  };
  for (const rule of plan.eligibilityRules) {
    map[rule.key] = rule.defaultSessions;
  }
  return {
    fullTime: map.fullTime,
    partTime: map.partTime,
    contractors: map.contractors,
    contentModerators: map.contentModerators,
  };
}

export function isEmployerCompanyStepValid(
  values: EmployerCompanyFormValues,
): boolean {
  return (
    values.companyName.trim().length > 1 &&
    values.companySize.trim().length > 0 &&
    values.industry.trim().length > 0 &&
    values.city.trim().length > 0 &&
    values.state.trim().length > 0 &&
    values.postalCode.trim().length >= 3 &&
    values.teamLocation !== null
  );
}

export function isEmployerAccountStepValid(
  values: EmployerAccountFormValues,
): boolean {
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    values.workEmail.trim(),
  );
  const strength = evaluatePasswordStrength(values.password);
  return (
    values.firstName.trim().length > 0 &&
    values.lastName.trim().length > 0 &&
    emailValid &&
    values.jobTitle.trim().length > 0 &&
    values.department.trim().length > 0 &&
    values.location.trim().length > 0 &&
    strength.isValid &&
    values.password === values.confirmPassword
  );
}

export function isEmployerPlanStepValid(
  values: EmployerPlanSelectionValues,
): boolean {
  return values.planId !== null && values.estimatedSeats > 0;
}

export function isEmployerBillingStepValid(
  values: EmployerBillingFormValues,
): boolean {
  const digits = values.cardNumber.replace(/\D/g, "");
  const expValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(
    values.expirationDate.trim(),
  );
  const cvvValid = /^\d{3,4}$/.test(values.cvv.trim());
  return (
    values.cardholderName.trim().length > 1 &&
    digits.length >= 13 &&
    expValid &&
    cvvValid &&
    values.companyEin.trim().length >= 5 &&
    values.streetAddress.trim().length > 3 &&
    values.city.trim().length > 0 &&
    values.state.trim().length > 0 &&
    values.postalCode.trim().length >= 3
  );
}

export function isEmployerInviteStepValid(
  values: EmployerInviteFormValues,
): boolean {
  return values.invites.length > 0 || Boolean(values.hrisProvider);
}

export function createTeamInviteEntry(input: {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  employmentType: string;
  location: string;
}): TeamInviteEntry {
  const evaluated = evaluateReviewEmployee({
    id:
      input.id ??
      `invite-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    employment: input.employmentType,
    location: input.location,
  });

  return {
    id: evaluated.id,
    firstName: evaluated.firstName,
    lastName: evaluated.lastName,
    email: evaluated.email,
    employmentType: evaluated.employment ?? "",
    location: evaluated.location ?? "",
    status: evaluated.status,
    issueMessage: evaluated.issueMessage,
  };
}

/** Converts ReviewEmployeeRecord rows (Bulk Upload / HRIS Sync / Sheet Edit) into canonical TeamInviteEntry rows. */
export function reviewRecordsToTeamInvites(
  records: readonly ReviewEmployeeRecord[],
): readonly TeamInviteEntry[] {
  return records.map((record) => ({
    id: record.id,
    firstName: record.firstName,
    lastName: record.lastName,
    email: record.email,
    employmentType: record.employment ?? "",
    location: record.location ?? "",
    status: record.status,
    issueMessage: record.issueMessage,
  }));
}

/** Projects Step 5 TeamInviteEntry rows into ReviewEmployeeRecord rows for InviteSummaryModal / ReviewEmployeesSheet. */
export function teamInvitesToReviewRecords(
  invites: readonly TeamInviteEntry[],
): readonly ReviewEmployeeRecord[] {
  return applyDuplicateEmailStatuses(
    invites.map((item) => ({
      id: item.id,
      firstName: item.firstName,
      lastName: item.lastName,
      email: item.email,
      employment: item.employmentType,
      location: item.location,
      status: item.status,
      issueMessage: item.issueMessage,
    })),
  );
}

/** Re-evaluates all Step 5 rows so repeated email addresses are consistently tagged "Duplicate" and deletions/edits heal cleanly. */
export function reconcileTeamInvites(
  invites: readonly TeamInviteEntry[],
): readonly TeamInviteEntry[] {
  return reviewRecordsToTeamInvites(teamInvitesToReviewRecords(invites));
}

/** Appends incoming CSV / HRIS / Manual rows without overwriting existing entries, assigning collision-safe IDs and marking duplicate emails. */
export function appendTeamInvites(
  existing: readonly TeamInviteEntry[],
  incoming: readonly TeamInviteEntry[],
): readonly TeamInviteEntry[] {
  const usedIds = new Set(existing.map((item) => item.id));
  const stamp = Date.now();
  const dedupedIdIncoming = incoming.map((item, idx) => {
    let nextId = item.id;
    if (usedIds.has(nextId)) {
      nextId = `${item.id}-${stamp}-${idx}`;
    }
    usedIds.add(nextId);
    return nextId === item.id ? item : { ...item, id: nextId };
  });

  return reconcileTeamInvites([...existing, ...dedupedIdIncoming]);
}

/** Filters sample HRIS synced roster by selected eligible worker employment types while preserving issue rows when their type matches or is unspecified. */
export function buildHrisSyncRoster(
  roster: readonly ReviewEmployeeRecord[],
  includedEmploymentTypes: readonly string[],
): readonly ReviewEmployeeRecord[] {
  const allowed = new Set(
    includedEmploymentTypes.map((type) => type.toLowerCase()),
  );
  return roster.filter(
    (row) => !row.employment || allowed.has(row.employment.toLowerCase()),
  );
}

export function isEmployerReviewStepValid(
  values: EmployerReviewSignValues,
): boolean {
  return Boolean(values.agreementSigned && values.agreedToAccuracy);
}

export function isEmployerStepValid(
  step: EmployerOnboardingDraft["currentStep"],
  draft: EmployerOnboardingDraft,
): boolean {
  switch (step) {
    case 1:
      return isEmployerCompanyStepValid(draft.company);
    case 2:
      return isEmployerAccountStepValid(draft.account);
    case 3:
      return isEmployerPlanStepValid(draft.plan);
    case 4:
      return isEmployerBillingStepValid(draft.billing);
    case 5:
      return isEmployerInviteStepValid(draft.invite);
    case 6:
      return isEmployerReviewStepValid(draft.review);
  }
}

export function loadRoleOnboardingDraft<R extends SignupRoleId>(
  role: R,
  fallback: RoleOnboardingDraftMap[R],
): RoleOnboardingDraftMap[R] {
  if (typeof window === "undefined") return structuredClone(fallback);
  try {
    const raw = window.sessionStorage.getItem(`${ROLE_DRAFT_KEY_PREFIX}${role}`);
    if (!raw) return structuredClone(fallback);
    return { ...structuredClone(fallback), ...JSON.parse(raw) };
  } catch {
    return structuredClone(fallback);
  }
}

export function saveRoleOnboardingDraft<R extends SignupRoleId>(
  role: R,
  draft: RoleOnboardingDraftMap[R],
): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      `${ROLE_DRAFT_KEY_PREFIX}${role}`,
      JSON.stringify(draft),
    );
  } catch {
    // Ignore sessionStorage quota restrictions cleanly.
  }
}

export async function saveEmployerCompanyStep(
  values: EmployerCompanyFormValues,
): Promise<SaveEmployerCompanyResult> {
  if (!isEmployerCompanyStepValid(values)) {
    return {
      ok: false,
      message:
        "Please complete Company Name, location, and where your team is based before continuing.",
    };
  }

  const normalized: EmployerCompanyFormValues = {
    ...values,
    companyName: values.companyName.trim(),
    companyWebsite: normalizeWebsiteUrl(values.companyWebsite),
    postalCode: values.postalCode.trim(),
  };

  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(
      EMPLOYER_DRAFT_KEY,
      JSON.stringify(normalized),
    );
  }

  return {
    ok: true,
    message: `Company details saved for ${normalized.companyName}.`,
    savedDraft: normalized,
  };
}

export async function saveEmployerAccountStep(
  values: EmployerAccountFormValues,
): Promise<SaveEmployerStepResult<EmployerAccountFormValues>> {
  if (!isEmployerAccountStepValid(values)) {
    return {
      ok: false,
      message:
        "Please complete all admin fields and satisfy the password requirements before continuing.",
    };
  }

  const normalized: EmployerAccountFormValues = {
    ...values,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    workEmail: values.workEmail.trim(),
    department: values.department.trim(),
  };

  return {
    ok: true,
    message: `Admin account configured for ${normalized.workEmail}.`,
    savedDraft: normalized,
  };
}

export async function saveEmployerPlanStep(
  values: EmployerPlanSelectionValues,
): Promise<SaveEmployerStepResult<EmployerPlanSelectionValues>> {
  if (!isEmployerPlanStepValid(values)) {
    return {
      ok: false,
      message: "Please pick a session plan before continuing.",
    };
  }

  return {
    ok: true,
    message: `Selected ${values.planId} plan with custom eligibility settings.`,
    savedDraft: values,
  };
}

export async function saveEmployerBillingStep(
  values: EmployerBillingFormValues,
): Promise<SaveEmployerStepResult<EmployerBillingFormValues>> {
  if (!isEmployerBillingStepValid(values)) {
    return {
      ok: false,
      message:
        "Please complete cardholder, card details, EIN, and billing address before continuing.",
    };
  }

  return {
    ok: true,
    message: "Billing payment method and organization info saved.",
    savedDraft: {
      ...values,
      cardholderName: values.cardholderName.trim(),
      companyEin: values.companyEin.trim(),
      streetAddress: values.streetAddress.trim(),
      postalCode: values.postalCode.trim(),
    },
  };
}

export async function saveEmployerInviteStep(
  values: EmployerInviteFormValues,
): Promise<SaveEmployerStepResult<EmployerInviteFormValues>> {
  if (!isEmployerInviteStepValid(values)) {
    return {
      ok: false,
      message:
        "Please add at least one team member or connect an HRIS provider before continuing.",
    };
  }

  return {
    ok: true,
    message: values.hrisProvider
      ? `Prepared team sync via ${values.hrisProvider}.`
      : `Prepared ${values.invites.length} team invite(s).`,
    savedDraft: values,
  };
}

/** Verifies employee email + invitation code against known company invites or canonical SAMATA-ORG-#### pattern. */
export function verifyEmployeeBenefitInvite(
  companyEmail: string,
  invitationCode: string,
  invitedRecords: readonly EmployeeInvitedRecord[],
): EmployeeBenefitRecord | null {
  const email = companyEmail.trim().toLowerCase();
  const code = invitationCode.trim().toUpperCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !code) {
    return null;
  }

  const matched = invitedRecords.find(
    (record) =>
      record.companyEmail.toLowerCase() === email &&
      record.invitationCode.toUpperCase() === code,
  );
  if (matched) {
    return {
      fullName: matched.fullName,
      benefitStatus: matched.benefitStatus,
      companyEmail: matched.companyEmail,
      companyName: matched.companyName,
      employmentType: matched.employmentType,
      location: matched.location,
    };
  }

  const patternMatch = code.match(/^SAMATA-([A-Z0-9]{2,})-(\d{4})$/);
  if (!patternMatch) {
    return null;
  }

  const localPart = email.split("@")[0] ?? "Employee";
  const fullName = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
  const orgToken = patternMatch[1];
  const companyName = `${orgToken[0]}${orgToken.slice(1).toLowerCase()} Corp.`;

  return {
    fullName: fullName || "Employee Member",
    benefitStatus: "Active",
    companyEmail: email,
    companyName,
    employmentType: "Full-time",
    location: "San Francisco, California, 94103",
  };
}

export function isEmployeeActivateStepValid(
  values: EmployeeActivateFormValues,
): boolean {
  const strength = evaluatePasswordStrength(values.password);
  return (
    values.verifiedBenefit !== null &&
    strength.isValid &&
    values.password === values.confirmPassword
  );
}

export function isEmployeeAboutStepValid(
  values: EmployeeAboutFormValues,
): boolean {
  return values.pronouns !== null && values.feeling !== null;
}

export function isEmployeeFocusStepValid(
  values: EmployeeFocusFormValues,
): boolean {
  const hasOtherText =
    !values.focusAreas.includes("other") ||
    values.otherFocusArea.trim().length > 0;
  return (
    values.focusAreas.length > 0 &&
    values.supportStyles.length > 0 &&
    hasOtherText
  );
}

export function isEmployeePreferencesStepValid(
  values: EmployeePreferencesFormValues,
): boolean {
  return (
    values.languages.length > 0 &&
    values.preferredTimes.length > 0 &&
    values.sessionFormat !== null
  );
}

export function isEmployeeReviewStepValid(
  values: EmployeeReviewSubmitValues,
): boolean {
  return values.agreedToAccuracy;
}

const FORMAT_TO_MODALITY: Record<
  Exclude<NonNullable<EmployeePreferencesFormValues["sessionFormat"]>, "all-formats">,
  TherapistModalityKey
> = {
  "virtual-video": "video",
  "virtual-call": "call",
  "in-person": "in-person",
};

/** Ranks and optionally filters matched therapists by employee focus areas, gender, languages, times, and format. */
export function matchTherapistsForEmployee(
  therapists: readonly EmployeeTherapistMatch[],
  focus: EmployeeFocusFormValues,
  preferences: EmployeePreferencesFormValues,
  showAll = false,
): readonly EmployeeTherapistMatch[] {
  if (showAll) return therapists;

  const requestedModality =
    preferences.sessionFormat && preferences.sessionFormat !== "all-formats"
      ? FORMAT_TO_MODALITY[preferences.sessionFormat]
      : null;

  const formatFiltered = requestedModality
    ? therapists.filter((t) => t.modalities.includes(requestedModality))
    : therapists;

  const pool = formatFiltered.length > 0 ? formatFiltered : therapists;

  return [...pool].sort((a, b) => {
    const scoreTherapist = (therapist: EmployeeTherapistMatch): number => {
      let score = 0;
      if (
        preferences.therapistGender &&
        preferences.therapistGender !== "no-preference" &&
        therapist.gender === preferences.therapistGender
      ) {
        score += 3;
      }
      for (const lang of preferences.languages) {
        if (therapist.languages.includes(lang)) score += 2;
      }
      for (const time of preferences.preferredTimes) {
        if (therapist.preferredTimes.includes(time)) score += 2;
      }
      for (const area of focus.focusAreas) {
        const normalized = area.replace(/-/g, " ");
        if (
          therapist.specialties.some((spec) =>
            spec.toLowerCase().includes(normalized),
          )
        ) {
          score += 2;
        }
      }
      return score;
    };

    return scoreTherapist(b) - scoreTherapist(a);
  });
}

export async function saveEmployeeActivateStep(
  values: EmployeeActivateFormValues,
): Promise<SaveEmployerStepResult<EmployeeActivateFormValues>> {
  if (!isEmployeeActivateStepValid(values)) {
    return {
      ok: false,
      message:
        "Please verify your company invitation and complete a valid matching password.",
    };
  }
  return {
    ok: true,
    message: "Benefit access verified and password configured.",
    savedDraft: {
      ...values,
      companyEmail: values.companyEmail.trim().toLowerCase(),
      invitationCode: values.invitationCode.trim().toUpperCase(),
    },
  };
}

export async function saveEmployeeAboutStep(
  values: EmployeeAboutFormValues,
): Promise<SaveEmployerStepResult<EmployeeAboutFormValues>> {
  if (!isEmployeeAboutStepValid(values)) {
    return {
      ok: false,
      message:
        "Please select your preferred pronouns and how you have been feeling lately.",
    };
  }
  return {
    ok: true,
    message: "Personal intro saved.",
    savedDraft: {
      ...values,
      shortBio: values.shortBio.trim(),
      therapistNote: values.therapistNote.trim(),
    },
  };
}

export async function saveEmployeeFocusStep(
  values: EmployeeFocusFormValues,
): Promise<SaveEmployerStepResult<EmployeeFocusFormValues>> {
  if (!isEmployeeFocusStepValid(values)) {
    return {
      ok: false,
      message:
        "Please choose at least one focus area and preferred support style.",
    };
  }
  return {
    ok: true,
    message: "Therapy focus areas saved.",
    savedDraft: {
      ...values,
      otherFocusArea: values.otherFocusArea.trim(),
    },
  };
}

export async function saveEmployeePreferencesStep(
  values: EmployeePreferencesFormValues,
): Promise<SaveEmployerStepResult<EmployeePreferencesFormValues>> {
  if (!isEmployeePreferencesStepValid(values)) {
    return {
      ok: false,
      message:
        "Please select languages, preferred times, and a session format.",
    };
  }
  return {
    ok: true,
    message: "Therapist preferences saved.",
    savedDraft: values,
  };
}

export function isTherapistPracticeStepValid(
  values: TherapistPracticeFormValues,
): boolean {
  const emailValid = EMAIL_PATTERN.test(values.email.trim());
  const strength = evaluatePasswordStrength(values.password);
  return (
    values.practiceType === "independent" &&
    values.firstName.trim().length > 0 &&
    values.lastName.trim().length > 0 &&
    emailValid &&
    values.dateOfBirth.trim().length > 0 &&
    values.city.trim().length > 0 &&
    values.state.trim().length > 0 &&
    values.postalCode.trim().length >= 3 &&
    values.pronouns.trim().length > 0 &&
    values.headline.trim().length > 0 &&
    values.bio.trim().length > 0 &&
    strength.isValid &&
    values.password === values.confirmPassword
  );
}

export function isTherapistLicensingStepValid(
  values: TherapistLicensingFormValues,
): boolean {
  return (
    values.highestDegree.trim().length > 0 &&
    values.licenseType.trim().length > 0 &&
    values.licenseState.trim().length > 0 &&
    values.licenseNumber.trim().length > 0 &&
    values.licenseStatus.trim().length > 0 &&
    values.licenseCertificate?.status === "completed" &&
    values.malpracticeInsurance?.status === "completed"
  );
}

export function isTherapistFocusStepValid(
  values: TherapistFocusFormValues,
): boolean {
  const hasOtherSpecialty = values.specialties.includes("other");
  const hasOtherApproach = values.therapeuticApproaches.includes("other");
  return (
    values.specialties.length > 0 &&
    values.therapeuticApproaches.length > 0 &&
    values.clientTypes.length > 0 &&
    (!hasOtherSpecialty || values.otherSpecialty.trim().length > 0) &&
    (!hasOtherApproach || values.otherApproach.trim().length > 0)
  );
}

export function isTherapistIdentityStepValid(
  values: TherapistIdentityFormValues,
): boolean {
  void values;
  return true;
}

export function isTherapistPreferencesStepValid(
  values: TherapistPreferencesFormValues,
): boolean {
  return (
    values.sessionFormats.length > 0 &&
    values.clientCapacity.trim().length > 0
  );
}

export function isTherapistReviewStepValid(
  values: TherapistReviewFormValues,
): boolean {
  return values.agreedToAccuracy;
}

export async function saveTherapistPracticeStep(
  values: TherapistPracticeFormValues,
): Promise<SaveEmployerStepResult<TherapistPracticeFormValues>> {
  if (!isTherapistPracticeStepValid(values)) {
    return {
      ok: false,
      message:
        "Please complete your profile details, bio, and a valid matching password.",
    };
  }
  return {
    ok: true,
    message: "Practice details saved.",
    savedDraft: {
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim().toLowerCase(),
      postalCode: values.postalCode.trim(),
      headline: values.headline.trim(),
      bio: values.bio.trim(),
    },
  };
}

export async function saveTherapistLicensingStep(
  values: TherapistLicensingFormValues,
): Promise<SaveEmployerStepResult<TherapistLicensingFormValues>> {
  if (!isTherapistLicensingStepValid(values)) {
    return {
      ok: false,
      message:
        "Please enter your license information and finish uploading both required documents.",
    };
  }
  return {
    ok: true,
    message: "Licensing and documents saved.",
    savedDraft: {
      ...values,
      licenseNumber: values.licenseNumber.trim(),
      npiNumber: values.npiNumber.trim(),
    },
  };
}

export async function saveTherapistFocusStep(
  values: TherapistFocusFormValues,
): Promise<SaveEmployerStepResult<TherapistFocusFormValues>> {
  if (!isTherapistFocusStepValid(values)) {
    return {
      ok: false,
      message:
        "Please select at least one specialty, therapeutic approach, and client type.",
    };
  }
  return {
    ok: true,
    message: "Clinical focus areas saved.",
    savedDraft: {
      ...values,
      otherSpecialty: values.otherSpecialty.trim(),
      otherApproach: values.otherApproach.trim(),
    },
  };
}

export async function saveTherapistIdentityStep(
  values: TherapistIdentityFormValues,
): Promise<SaveEmployerStepResult<TherapistIdentityFormValues>> {
  return {
    ok: true,
    message: "Profile identity preferences saved.",
    savedDraft: values,
  };
}

export async function saveTherapistPreferencesStep(
  values: TherapistPreferencesFormValues,
): Promise<SaveEmployerStepResult<TherapistPreferencesFormValues>> {
  if (!isTherapistPreferencesStepValid(values)) {
    return {
      ok: false,
      message:
        "Please select at least one session format and your new client availability.",
    };
  }
  return {
    ok: true,
    message: "Session preferences saved.",
    savedDraft: values,
  };
}

/** Backend submission seam shared across Employer (Steps 1–6), Employee, Therapist, and Practice Manager flows. */
export async function submitRoleOnboarding<R extends SignupRoleId>(
  role: R,
  draft: RoleOnboardingDraftMap[R],
): Promise<OnboardingSubmissionResult> {
  saveRoleOnboardingDraft(role, draft);

  // Future live API integration point:
  // const res = await fetch(`/api/onboarding/${role}`, { ... });

  return {
    ok: true,
    role,
    redirectPath: PORTAL_ROLE_ROUTES[role],
    message: `Onboarding payload prepared for ${role}. Backend endpoint /api/onboarding/${role} will issue the session.`,
  };
}
