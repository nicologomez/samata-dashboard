import { signupPageFixture } from "@/data/signup";
import {
  applyDuplicateEmailStatuses,
  evaluateReviewEmployee,
} from "@/services/bulkImportService";
import { PORTAL_ROLE_ROUTES } from "@/types/auth";
import type { ReviewEmployeeRecord } from "@/types/employerEmployees";
import type {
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
} from "@/types/signup";

const EMPLOYER_DRAFT_KEY = "samata_employer_signup_company_draft";
const ROLE_DRAFT_KEY_PREFIX = "samata_onboarding_draft_";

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
