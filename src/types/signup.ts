import type { IconName } from "@/components/ui/Icon";
import type { SelectOption } from "@/types/common";
import type { PortalRole } from "@/types/auth";

export type SignupRoleId = Extract<
  PortalRole,
  "employer" | "employee" | "therapist" | "group_practice_manager"
>;

export type TeamLocationMode =
  | "on-site"
  | "hybrid"
  | "fully-remote"
  | "multiple-countries";

export interface SignupPathOption {
  readonly id: SignupRoleId;
  readonly title: string;
  readonly subtitle: string;
  readonly artworkSrc: string;
  readonly artworkAlt: string;
  readonly onboardingReady: boolean;
  readonly pendingMessage?: string;
}

export interface OnboardingStepItem {
  readonly stepNumber: number;
  readonly label: string;
}

export interface TeamLocationOption {
  readonly id: TeamLocationMode;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: IconName;
}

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
}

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
  readonly employerSetup: EmployerOnboardingConfig;
}

export interface SaveEmployerCompanyResult {
  readonly ok: boolean;
  readonly message: string;
  readonly savedDraft?: EmployerCompanyFormValues;
}
