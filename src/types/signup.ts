import type { IconIllustrationName, IconName } from "@/components/ui/Icon";
import type { SessionModality } from "@/components/ui/ModalityPill";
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

/** Employee onboarding option & domain contracts matching Figma Employee Setup Steps 1–6. */
export type EmployeeSupportStyleId = "talk" | "tools" | "mix";
export type EmployeeTherapistGenderId =
  | "woman"
  | "man"
  | "non-binary"
  | "no-preference";
export type EmployeeSessionFormatId =
  | "virtual-video"
  | "virtual-call"
  | "in-person"
  | "all-formats";
export type TherapistModalityKey = SessionModality;

export interface EmployeeSupportOption {
  readonly id: EmployeeSupportStyleId;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: IconName;
}

export interface EmployeeSessionFormatOption {
  readonly id: EmployeeSessionFormatId;
  readonly title: string;
  readonly icon: IconName;
}

export interface EmployeeBenefitRecord {
  readonly fullName: string;
  readonly benefitStatus: string;
  readonly companyEmail: string;
  readonly companyName: string;
  readonly employmentType: string;
  readonly location: string;
}

export interface EmployeeInvitedRecord extends EmployeeBenefitRecord {
  readonly invitationCode: string;
}

export interface EmployeeTherapistMatch {
  readonly id: string;
  readonly name: string;
  readonly credentials: string;
  readonly avatarSrc?: string;
  readonly nextAvailable: string;
  readonly specialties: readonly string[];
  readonly modalities: readonly TherapistModalityKey[];
  readonly gender: Exclude<EmployeeTherapistGenderId, "no-preference">;
  readonly languages: readonly string[];
  readonly preferredTimes: readonly string[];
  readonly bio: string;
  readonly yearsExperience: number;
  readonly availableSlots: readonly string[];
}

/** Employee Step 1: Activate account */
export interface EmployeeActivateFormValues {
  readonly companyEmail: string;
  readonly invitationCode: string;
  readonly verifiedBenefit: EmployeeBenefitRecord | null;
  readonly password: string;
  readonly confirmPassword: string;
}

/** Employee Step 2: About you */
export interface EmployeeAboutFormValues {
  readonly pronouns: string | null;
  readonly feeling: string | null;
  readonly shortBio: string;
  readonly therapistNote: string;
}

/** Employee Step 3: What you're looking for */
export interface EmployeeFocusFormValues {
  readonly focusAreas: readonly string[];
  readonly otherFocusArea: string;
  readonly supportStyles: readonly EmployeeSupportStyleId[];
}

/** Employee Step 4: Your therapist preferences */
export interface EmployeePreferencesFormValues {
  readonly therapistGender: EmployeeTherapistGenderId | null;
  readonly languages: readonly string[];
  readonly preferredTimes: readonly string[];
  readonly sessionFormat: EmployeeSessionFormatId | null;
}

/** Employee Step 5: Your matches */
export interface EmployeeMatchSelectionValues {
  readonly bookedTherapistId: string | null;
  readonly bookedSlot: string | null;
}

/** Employee Step 6: Review & submit */
export interface EmployeeReviewSubmitValues {
  readonly avatarDataUrl?: string;
  readonly agreedToAccuracy: boolean;
  readonly submittedAtIso?: string;
}

/** Aggregate persistent draft covering all 6 Employee setup steps. */
export interface EmployeeOnboardingDraft {
  readonly currentStep: 1 | 2 | 3 | 4 | 5 | 6;
  readonly activate: EmployeeActivateFormValues;
  readonly about: EmployeeAboutFormValues;
  readonly focus: EmployeeFocusFormValues;
  readonly preferences: EmployeePreferencesFormValues;
  readonly matches: EmployeeMatchSelectionValues;
  readonly review: EmployeeReviewSubmitValues;
}

export interface EmployeeActivateStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly basicInfoHeading: string;
  readonly emailLabel: string;
  readonly emailPlaceholder: string;
  readonly codeLabel: string;
  readonly codePlaceholder: string;
  readonly codeHelperText: string;
  readonly verifyPromptTitle: string;
  readonly verifyPromptSubtitle: string;
  readonly verifiedTitle: string;
  readonly verifiedSubtitle: string;
  readonly supportPrompt: string;
  readonly supportLinkLabel: string;
  readonly supportHref: string;
  readonly passwordSectionHeading: string;
  readonly passwordPlaceholder: string;
  readonly passwordRequirementText: string;
  readonly confirmPasswordPlaceholder: string;
  readonly confirmPasswordHelperText: string;
  readonly confirmPasswordMatchedText: string;
  readonly privacyTitle: string;
  readonly privacyDescription: string;
}

export interface EmployeeAboutStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly pronounsLabel: string;
  readonly pronounsOptions: readonly SelectOption<string>[];
  readonly feelingLabel: string;
  readonly feelingOptions: readonly SelectOption<string>[];
  readonly bioLabel: string;
  readonly bioPlaceholder: string;
  readonly bioHelperText: string;
  readonly bioMaxLength: number;
  readonly noteLabel: string;
  readonly notePlaceholder: string;
  readonly noteHelperText: string;
  readonly noteMaxLength: number;
}

export interface EmployeeFocusStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly focusAreasLabel: string;
  readonly focusAreaOptions: readonly SelectOption<string>[];
  readonly otherPlaceholder: string;
  readonly supportStyleLabel: string;
  readonly supportOptions: readonly EmployeeSupportOption[];
}

export interface EmployeePreferencesStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly genderLabel: string;
  readonly genderOptions: readonly SelectOption<EmployeeTherapistGenderId>[];
  readonly sessionPreferencesHeading: string;
  readonly languagesLabel: string;
  readonly languagesPlaceholder: string;
  readonly languageOptions: readonly SelectOption<string>[];
  readonly preferredTimesLabel: string;
  readonly preferredTimesPlaceholder: string;
  readonly preferredTimeOptions: readonly SelectOption<string>[];
  readonly sessionFormatLabel: string;
  readonly sessionFormatOptions: readonly EmployeeSessionFormatOption[];
}

export interface EmployeeMatchesStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly infoNotePrefix: string;
  readonly infoNoteLinkLabel: string;
  readonly viewButtonLabel: string;
  readonly bookButtonLabel: string;
  readonly bookedButtonLabel: string;
  readonly continueDefaultLabel: string;
  readonly continueBookedLabel: string;
}

export interface EmployeeReviewStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly profileCardHeading: string;
  readonly roleSubtitle: string;
  readonly benefitDetailsHeading: string;
  readonly confirmationTitle: string;
  readonly confirmationSubtitle: string;
  readonly submitButtonLabel: string;
  readonly successHeading: string;
  readonly successSubheading: string;
  readonly successPrimaryLabel: string;
  readonly successSecondaryLabel: string;
  readonly successIllustration: IconIllustrationName;
}

export interface EmployeeOnboardingConfig {
  readonly flowOverline: string;
  readonly stepTitle: string;
  readonly totalSteps: number;
  readonly steps: readonly OnboardingStepItem[];
  readonly activateStep: EmployeeActivateStepConfig;
  readonly aboutStep: EmployeeAboutStepConfig;
  readonly focusStep: EmployeeFocusStepConfig;
  readonly preferencesStep: EmployeePreferencesStepConfig;
  readonly matchesStep: EmployeeMatchesStepConfig;
  readonly reviewStep: EmployeeReviewStepConfig;
  readonly invitedRecords: readonly EmployeeInvitedRecord[];
  readonly therapists: readonly EmployeeTherapistMatch[];
}

/** Therapist practice arrangement (Step 1). */
export type TherapistPracticeType = "independent" | "group";

/** Therapist client populations (Step 3). */
export type TherapistClientTypeId = "individual-adults" | "couples" | "families";

/** Therapist session format tiles (Step 5). */
export type TherapistSessionFormatId = "video" | "call" | "in-person" | "all";

/** Therapist new client capacity options (Step 5). */
export type TherapistClientCapacityId = "1-3" | "4-8" | "8+" | "waitlist";

/** Simulated file upload status for credential documents (Step 2). */
export type TherapistUploadStatus = "uploading" | "completed";

export interface TherapistUploadedDoc {
  readonly fileName: string;
  readonly fileSizeBytes: number;
  readonly uploadedBytes: number;
  readonly status: TherapistUploadStatus;
}

export interface TherapistPracticeFormValues {
  readonly practiceType: TherapistPracticeType;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly dateOfBirth: string;
  readonly city: string;
  readonly state: string;
  readonly postalCode: string;
  readonly pronouns: string;
  readonly headline: string;
  readonly bio: string;
  readonly password: string;
  readonly confirmPassword: string;
}

export interface TherapistLicensingFormValues {
  readonly highestDegree: string;
  readonly licenseType: string;
  readonly licenseState: string;
  readonly licenseNumber: string;
  readonly licenseStatus: string;
  readonly npiNumber: string;
  readonly licenseCertificate: TherapistUploadedDoc | null;
  readonly malpracticeInsurance: TherapistUploadedDoc | null;
}

export interface TherapistFocusFormValues {
  readonly specialties: readonly string[];
  readonly otherSpecialty: string;
  readonly therapeuticApproaches: readonly string[];
  readonly otherApproach: string;
  readonly clientTypes: readonly TherapistClientTypeId[];
}

export interface TherapistIdentityFormValues {
  readonly languages: readonly string[];
  readonly culturalIdentities: readonly string[];
  readonly supportedCommunities: readonly string[];
}

export interface TherapistPreferencesFormValues {
  readonly sessionFormats: readonly TherapistSessionFormatId[];
  readonly availabilitySummary: string;
  readonly sessionRateUsd: number;
  readonly clientCapacity: TherapistClientCapacityId | "";
}

export interface TherapistReviewFormValues {
  readonly avatarDataUrl?: string;
  readonly agreedToAccuracy: boolean;
  readonly submittedAtIso?: string;
}

/** Active 6-step Therapist onboarding multi-step draft. */
export interface TherapistOnboardingDraft {
  readonly currentStep: 1 | 2 | 3 | 4 | 5 | 6;
  readonly practice: TherapistPracticeFormValues;
  readonly licensing: TherapistLicensingFormValues;
  readonly focus: TherapistFocusFormValues;
  readonly identity: TherapistIdentityFormValues;
  readonly preferences: TherapistPreferencesFormValues;
  readonly review: TherapistReviewFormValues;
}

export interface TherapistPracticeOption {
  readonly id: TherapistPracticeType;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: IconName;
  readonly available: boolean;
}

export interface TherapistTileOption<T extends string> {
  readonly id: T;
  readonly title: string;
  readonly icon: IconName;
}

export interface TherapistPracticeStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly practiceTypeLabel: string;
  readonly practiceOptions: readonly TherapistPracticeOption[];
  readonly groupPracticeComingSoonNote: string;
  readonly basicInfoHeading: string;
  readonly firstNamePlaceholder: string;
  readonly lastNamePlaceholder: string;
  readonly emailPlaceholder: string;
  readonly dobPlaceholder: string;
  readonly cityPlaceholder: string;
  readonly statePlaceholder: string;
  readonly postalCodePlaceholder: string;
  readonly pronounsLabel: string;
  readonly pronounsOptions: readonly SelectOption<string>[];
  readonly headlineLabel: string;
  readonly headlinePlaceholder: string;
  readonly headlineHelperText: string;
  readonly headlineMaxLength: number;
  readonly bioLabel: string;
  readonly bioPlaceholder: string;
  readonly bioHelperText: string;
  readonly bioMaxLength: number;
  readonly passwordSectionHeading: string;
  readonly passwordPlaceholder: string;
  readonly passwordRequirementText: string;
  readonly confirmPasswordPlaceholder: string;
  readonly confirmPasswordHelperText: string;
  readonly confirmPasswordMatchedText: string;
  readonly cities: readonly SelectOption<string>[];
  readonly states: readonly SelectOption<string>[];
}

export interface TherapistLicensingStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly licenseInfoHeading: string;
  readonly highestDegreeLabel: string;
  readonly highestDegreeOptions: readonly SelectOption<string>[];
  readonly licenseTypeLabel: string;
  readonly licenseTypeOptions: readonly SelectOption<string>[];
  readonly licenseStateLabel: string;
  readonly licenseStateOptions: readonly SelectOption<string>[];
  readonly licenseNumberLabel: string;
  readonly licenseNumberPlaceholder: string;
  readonly licenseStatusLabel: string;
  readonly licenseStatusOptions: readonly SelectOption<string>[];
  readonly npiLabel: string;
  readonly npiPlaceholder: string;
  readonly uploadHeading: string;
  readonly licenseCertLabel: string;
  readonly malpracticeLabel: string;
  readonly dropzoneTitle: string;
  readonly dropzoneSubtitle: string;
}

export interface TherapistFocusStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly specialtiesLabel: string;
  readonly specialtyOptions: readonly SelectOption<string>[];
  readonly approachesLabel: string;
  readonly approachOptions: readonly SelectOption<string>[];
  readonly otherPlaceholder: string;
  readonly clientTypesLabel: string;
  readonly clientTypeOptions: readonly TherapistTileOption<TherapistClientTypeId>[];
}

export interface TherapistIdentityStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly privacyNotice: string;
  readonly profileIdentityHeading: string;
  readonly languagesLabel: string;
  readonly languagesPlaceholder: string;
  readonly languageOptions: readonly SelectOption<string>[];
  readonly culturalIdentityLabel: string;
  readonly culturalIdentityPlaceholder: string;
  readonly culturalIdentityOptions: readonly SelectOption<string>[];
  readonly supportedCommunitiesLabel: string;
  readonly supportedCommunitiesPlaceholder: string;
  readonly supportedCommunityOptions: readonly SelectOption<string>[];
}

export interface TherapistPreferencesStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly sessionFormatLabel: string;
  readonly sessionFormatOptions: readonly TherapistTileOption<TherapistSessionFormatId>[];
  readonly availabilityHeading: string;
  readonly setAvailabilityLabel: string;
  readonly rateHeading: string;
  readonly rateUnitLabel: string;
  readonly ratePayoutNote: string;
  readonly clientCapacityHeading: string;
  readonly clientCapacityOptions: readonly TherapistTileOption<TherapistClientCapacityId>[];
  readonly clientCapacityHelperText: string;
  readonly continueLabel: string;
}

export interface TherapistReviewStepConfig {
  readonly overline: string;
  readonly heading: string;
  readonly subheading: string;
  readonly profileCardHeading: string;
  readonly roleSubtitle: string;
  readonly basicInfoHeading: string;
  readonly licenseInfoHeading: string;
  readonly documentsHeading: string;
  readonly sessionSetupHeading: string;
  readonly fullAvailabilityLinkLabel: string;
  readonly pandaDocNotice: string;
  readonly confirmationTitle: string;
  readonly confirmationSubtitle: string;
  readonly submitButtonLabel: string;
  readonly successHeading: string;
  readonly successSubheading: string;
  readonly successPrimaryLabel: string;
  readonly successSecondaryLabel: string;
  readonly successIllustration: IconIllustrationName;
}

export interface TherapistOnboardingConfig {
  readonly flowOverline: string;
  readonly stepTitle: string;
  readonly totalSteps: number;
  readonly steps: readonly OnboardingStepItem[];
  readonly practiceStep: TherapistPracticeStepConfig;
  readonly licensingStep: TherapistLicensingStepConfig;
  readonly focusStep: TherapistFocusStepConfig;
  readonly identityStep: TherapistIdentityStepConfig;
  readonly preferencesStep: TherapistPreferencesStepConfig;
  readonly reviewStep: TherapistReviewStepConfig;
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
  readonly employeeSetup: EmployeeOnboardingConfig;
  readonly therapistSetup: TherapistOnboardingConfig;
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
