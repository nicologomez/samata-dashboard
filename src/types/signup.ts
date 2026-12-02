import type { IconIllustrationName, IconName } from "@/components/ui/Icon";
import type { PortalRole } from "@/types/auth";
import type { SelectOption } from "@/types/common";
import type {
  AddEmployeeFormOptions,
  BenefitAccessTiming,
  ReviewEmployeeRecord,
  ReviewEmployeeStatus,
  SamataEmployeeField,
} from "@/types/employerEmployees";

export type SignupRoleId = Extract<
  PortalRole,
  "employer" | "employee" | "therapist" | "group_practice_manager"
>;

export type TeamLocationMode =
  | "on-site"
  | "hybrid"
  | "fully-remote"
  | "multiple-countries";

export type EmployerPlanId = "starter" | "growth" | "enterprise";
export type BillingCycle = "monthly" | "annual";
export type EmployerPaymentMethod = "ach" | "card" | "invoice";
export type TeamInviteMethod = "hris" | "csv" | "manual" | "later";
export type CareModalityPreference = "virtual" | "in-person" | "either";

export type EligibilityCategoryKey =
  | "fullTime"
  | "partTime"
  | "contractors"
  | "contentModerators";

export interface SignupPathOption {
  readonly id: SignupRoleId;
  readonly title: string;
  readonly subtitle: string;
  readonly illustration: IconIllustrationName;
  readonly artworkSrc: string;
  readonly artworkAlt: string;
  readonly onboardingReady: boolean;
  readonly pendingMessage?: string;
}

export interface OnboardingStepItem {
  readonly stepNumber: number;
  readonly label: string;
  readonly stepTitle?: string;
}

export interface TeamLocationOption {
  readonly id: TeamLocationMode;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: IconName;
}

/** Employer Step 1: Company Details */
export interface EmployerCompanyFormValues {
  readonly companyName: string;
  readonly companySize: string;
  readonly industry: string;
  readonly companyWebsite: string;
  readonly city: string;
  readonly state: string;
  readonly postalCode: string;
  readonly teamLocation: TeamLocationMode | null;
}

/** Employer Step 2: Your Account */
export interface EmployerAccountFormValues {
  readonly firstName: string;
  readonly lastName: string;
  readonly workEmail: string;
  readonly jobTitle: string;
  readonly department: string;
  readonly location: string;
  readonly password: string;
  readonly confirmPassword: string;
}

export interface EmployerEligibilityAllowances {
  readonly fullTime: number;
  readonly partTime: number;
  readonly contractors: number;
  readonly contentModerators: number;
}

export interface EligibilityCategoryRule {
  readonly key: EligibilityCategoryKey;
  readonly label: string;
  readonly defaultSessions: number;
  readonly editable: boolean;
  readonly min: number;
  readonly max: number;
}

/** Employer Step 3: Choose a Plan */
export interface EmployerPlanOption {
  readonly id: EmployerPlanId;
  readonly overline: string;
  readonly name: string;
  readonly headline: string;
  readonly subline: string;
  readonly icon: IconName;
  readonly tagline: string;
  readonly monthlyPerEmployeeUsd: number;
  readonly annualPerEmployeeUsd: number;
  readonly sessionsIncludedPerYear: number;
  readonly recommended?: boolean;
  readonly highlights: readonly string[];
  readonly eligibilityRules: readonly EligibilityCategoryRule[];
}

export interface EmployerPlanSelectionValues {
  readonly planId: EmployerPlanId | null;
  readonly billingCycle: BillingCycle;
  readonly estimatedSeats: number;
  readonly eligibility: EmployerEligibilityAllowances;
}

/** Employer Step 4: Billing */
export interface EmployerBillingFormValues {
  readonly cardholderName: string;
  readonly cardNumber: string;
  readonly expirationDate: string;
  readonly cvv: string;
  readonly companyEin: string;
  readonly streetAddress: string;
  readonly city: string;
  readonly state: string;
  readonly postalCode: string;
}

export type HrisSyncSchedule = "daily" | "weekly" | "manual";

/** Employer Step 5: Invite Your Team */
export interface TeamInviteEntry {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly employmentType: string;
  readonly location: string;
  readonly status: ReviewEmployeeStatus;
  readonly issueMessage?: string;
}

export interface EmployerInviteFormValues {
  readonly inviteMethod: TeamInviteMethod | null;
  readonly hasCsvUpload?: boolean;
  readonly hrisProvider?: string;
  readonly hrisSyncSchedule?: HrisSyncSchedule;
  readonly benefitAccess?: BenefitAccessTiming;
  readonly invites: readonly TeamInviteEntry[];
  readonly sendWelcomeEmail: boolean;
}

export interface HrisProviderDirectoryItem {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly domainSuffix: string;
  readonly logoSrc: string;
  readonly logoFullBleed?: boolean;
}

export interface HrisFieldMappingItem {
  readonly id: string;
  readonly sourceField: string;
  readonly targetField: SamataEmployeeField;
}

export type AgreementSignatureMode = "draw" | "type" | "upload" | "saved";

/** Employer Step 6: Review & Sign */
export interface EmployerReviewSignValues {
  readonly authorizedSignerName: string;
  readonly authorizedSignerTitle: string;
  readonly companyAvatarDataUrl?: string;
  readonly adminAvatarDataUrl?: string;
  readonly agreementSigned: boolean;
  readonly agreementSignatureDataUrl?: string;
  readonly agreementSignedDateIso?: string;
  readonly agreedToServiceAgreement: boolean;
  readonly agreedToHipaaNotice: boolean;
  readonly agreedToAccuracy: boolean;
  readonly signedDateIso?: string;
}

/** Aggregate persistent draft covering all 6 Employer setup steps. */
export interface EmployerOnboardingDraft {
  readonly currentStep: 1 | 2 | 3 | 4 | 5 | 6;
  readonly company: EmployerCompanyFormValues;
  readonly account: EmployerAccountFormValues;
  readonly plan: EmployerPlanSelectionValues;
  readonly billing: EmployerBillingFormValues;
  readonly invite: EmployerInviteFormValues;
  readonly review: EmployerReviewSignValues;
}

export interface EmployerAccountStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly adminInfoHeading: string;
  readonly firstNamePlaceholder: string;
  readonly lastNamePlaceholder: string;
  readonly emailPlaceholder: string;
  readonly emailHelperText: string;
  readonly departmentPlaceholder: string;
  readonly passwordSectionHeading: string;
  readonly passwordPlaceholder: string;
  readonly passwordRequirementText: string;
  readonly confirmPasswordPlaceholder: string;
  readonly confirmPasswordHelperText: string;
  readonly roles: readonly SelectOption<string>[];
  readonly locations: readonly SelectOption<string>[];
}

export interface EmployerPlanStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly sectionHeading: string;
  readonly eligibilityHeading: string;
  readonly eligibilitySubheading: string;
  readonly footnote: string;
}

export interface EmployerBillingStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly paymentMethodHeading: string;
  readonly billingInfoHeading: string;
  readonly cardholderPlaceholder: string;
  readonly cardNumberPlaceholder: string;
  readonly expirationPlaceholder: string;
  readonly cvvPlaceholder: string;
  readonly einPlaceholder: string;
  readonly streetPlaceholder: string;
  readonly postalPlaceholder: string;
  readonly securityNoteLead: string;
  readonly billingDetailsLinkLabel: string;
  readonly securityNoteTail: string;
}

export interface EmployerInviteStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly addEmployeesHeading: string;
  readonly uploadButtonLabel: string;
  readonly reuploadButtonLabel: string;
  readonly connectHrisButtonLabel: string;
  readonly syncAgainButtonLabel: string;
  readonly addEmployeeButtonLabel: string;
  readonly employeeListHeading: string;
  readonly emptyTitle: string;
  readonly emptySubtitle: string;
  readonly employmentTypes: readonly SelectOption<string>[];
  readonly locations: readonly SelectOption<string>[];
  readonly bulkImportOptions: AddEmployeeFormOptions;
  readonly hrisModalTitle: string;
  readonly hrisStepTitle: string;
  readonly hrisStepSubtitle: string;
  readonly hrisDirectory: readonly HrisProviderDirectoryItem[];
  readonly hrisMissingPrompt: string;
  readonly hrisRequestLinkLabel: string;
  readonly hrisMissingTail: string;
  readonly hrisStep2Subtitle: string;
  readonly hrisStep2RequestedData: readonly string[];
  readonly hrisStep2InfoCopy: string;
  readonly hrisStep3Title: string;
  readonly hrisStep3Subtitle: string;
  readonly hrisStep3EligibilityTypes: readonly SelectOption<string>[];
  readonly hrisStep3SyncSchedules: readonly SelectOption<HrisSyncSchedule>[];
  readonly hrisStep3DefaultMappings: readonly HrisFieldMappingItem[];
  readonly hrisSampleRoster: readonly ReviewEmployeeRecord[];
}

export interface EmployerReviewStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly companyProfileHeading: string;
  readonly billingDetailsHeading: string;
  readonly adminProfileHeading: string;
  readonly adminRoleBadgeLabel: string;
  readonly inviteSummaryHeading: string;
  readonly resolveButtonLabel: string;
  readonly reviewButtonLabel: string;
  readonly agreementHeading: string;
  readonly agreementSubheading: string;
  readonly agreementDocTitle: string;
  readonly agreementDocSubtitle: string;
  readonly previewSignButtonLabel: string;
  readonly agreementSignedTitle: string;
  readonly agreementSignedSubtitle: string;
  readonly agreementRequiredNote: string;
  readonly agreementModalTitle: string;
  readonly confirmationTitle: string;
  readonly confirmationSubtitle: string;
  readonly submitButtonLabel: string;
  readonly successHeading: string;
  readonly successSubheading: string;
  readonly successPrimaryLabel: string;
  readonly successSecondaryLabel: string;
  readonly successIllustration: IconIllustrationName;
  readonly successArtworkSrc: string;
}

export interface EmployerOnboardingConfig {
  readonly flowOverline: string;
  readonly stepTitle: string;
  readonly totalSteps: number;
  readonly steps: readonly OnboardingStepItem[];
  readonly companyDetailsOverline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly basicInfoHeading: string;
  readonly teamBasedHeading: string;
  readonly companyNamePlaceholder: string;
  readonly websitePlaceholder: string;
  readonly postalCodePlaceholder: string;
  readonly companySizes: readonly SelectOption<string>[];
  readonly industries: readonly SelectOption<string>[];
  readonly cities: readonly SelectOption<string>[];
  readonly states: readonly SelectOption<string>[];
  readonly teamLocations: readonly TeamLocationOption[];
  readonly accountStep: EmployerAccountStepConfig;
  readonly planStep: EmployerPlanStepConfig;
  readonly billingStep: EmployerBillingStepConfig;
  readonly inviteStep: EmployerInviteStepConfig;
  readonly reviewStep: EmployerReviewStepConfig;
  readonly plans: readonly EmployerPlanOption[];
  readonly paymentMethods: readonly SelectOption<EmployerPaymentMethod>[];
  readonly hrisProviders: readonly SelectOption<string>[];
}

/** Shared onboarding rail configuration contract usable across all roles. */
export interface RoleOnboardingConfig {
  readonly role: SignupRoleId;
  readonly flowOverline: string;
  readonly defaultTitle: string;
  readonly totalSteps: number;
  readonly steps: readonly OnboardingStepItem[];
}

/** Future Employee onboarding multi-step draft. */
export interface EmployeeOnboardingDraft {
  readonly currentStep: 1 | 2 | 3 | 4;
  readonly invite: {
    readonly workEmail: string;
    readonly inviteCode: string;
  };
  readonly account: {
    readonly firstName: string;
    readonly lastName: string;
    readonly preferredName?: string;
    readonly password: string;
  };
  readonly preferences: {
    readonly focusAreas: readonly string[];
    readonly modality: CareModalityPreference;
    readonly language: string;
  };
  readonly consent: {
    readonly acknowledgedPrivacyNotice: boolean;
    readonly agreedToTerms: boolean;
  };
}

/** Future Therapist onboarding multi-step draft. */
export interface TherapistOnboardingDraft {
  readonly currentStep: 1 | 2 | 3 | 4 | 5;
  readonly licensure: {
    readonly firstName: string;
    readonly lastName: string;
    readonly email: string;
    readonly licenseType: string;
    readonly licenseNumber: string;
    readonly licensedStates: readonly string[];
  };
  readonly clinical: {
    readonly specialties: readonly string[];
    readonly modalities: readonly string[];
    readonly clientAgeGroups: readonly string[];
  };
  readonly availability: {
    readonly weeklyCapacityHours: number;
    readonly sessionRateUsd: number;
    readonly acceptsSelfPay: boolean;
  };
  readonly payouts: {
    readonly taxClassification: string;
    readonly payoutMethod: "ach";
    readonly malpracticeCarrier: string;
  };
  readonly agreement: {
    readonly attestedCredentials: boolean;
    readonly agreedToProviderTerms: boolean;
    readonly signedName: string;
  };
}

/** Future Practice Manager onboarding multi-step draft. */
export interface PracticeManagerOnboardingDraft {
  readonly currentStep: 1 | 2 | 3 | 4 | 5;
  readonly practice: {
    readonly practiceName: string;
    readonly practiceSize: string;
    readonly npiNumber: string;
    readonly city: string;
    readonly state: string;
  };
  readonly adminAccount: {
    readonly firstName: string;
    readonly lastName: string;
    readonly workEmail: string;
    readonly roleTitle: string;
  };
  readonly roster: {
    readonly setupMode: "csv" | "manual" | "later";
    readonly initialClinicianCount: number;
  };
  readonly billing: {
    readonly payoutAccountName: string;
    readonly billingEmail: string;
  };
  readonly agreement: {
    readonly authorizedOfficerName: string;
    readonly agreedToPracticeAgreement: boolean;
  };
}

export type RoleOnboardingDraftMap = {
  readonly employer: EmployerOnboardingDraft;
  readonly employee: EmployeeOnboardingDraft;
  readonly therapist: TherapistOnboardingDraft;
  readonly group_practice_manager: PracticeManagerOnboardingDraft;
};

export interface SignupPageData {
  readonly brandLogoSrc: string;
  readonly brandLogoAlt: string;
  readonly backdropImageSrc: string;
  readonly loginLabel: string;
  readonly loginHref: string;
  readonly helpLabel: string;
  readonly helpHref: string;
  readonly heroTitleLead: string;
  readonly heroTitleAccent: string;
  readonly heroSubtitle: string;
  readonly scrollCueLabel: string;
  readonly paths: readonly SignupPathOption[];
  readonly copyrightText: string;
  readonly privacyLabel: string;
  readonly privacyHref: string;
  readonly termsLabel: string;
  readonly termsHref: string;
  readonly initialEmployerCompanyDraft: EmployerCompanyFormValues;
  readonly initialDrafts: RoleOnboardingDraftMap;
  readonly roleFlows: Record<SignupRoleId, RoleOnboardingConfig>;
  readonly employerSetup: EmployerOnboardingConfig;
  readonly employeeOptions: {
    readonly focusAreas: readonly SelectOption<string>[];
    readonly languages: readonly SelectOption<string>[];
  };
  readonly therapistOptions: {
    readonly licenseTypes: readonly SelectOption<string>[];
    readonly specialties: readonly SelectOption<string>[];
  };
  readonly practiceOptions: {
    readonly practiceSizes: readonly SelectOption<string>[];
  };
}

export interface SaveEmployerStepResult<T> {
  readonly ok: boolean;
  readonly message: string;
  readonly savedDraft?: T;
}

export type SaveEmployerCompanyResult =
  SaveEmployerStepResult<EmployerCompanyFormValues>;

export interface OnboardingSubmissionResult {
  readonly ok: boolean;
  readonly role: SignupRoleId;
  readonly redirectPath?: string;
  readonly message: string;
}
