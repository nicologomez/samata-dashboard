/** Supported Samata portal roles resolved server-side after authentication. */
export type PortalRole =
  | "employer"
  | "employee"
  | "therapist"
  | "group_practice_manager"
  | "admin";

/** Canonical landing route for each role returned by the backend auth service. */
export const PORTAL_ROLE_ROUTES: Record<PortalRole, string> = {
  employer: "/",
  employee: "/employee",
  therapist: "/therapist",
  group_practice_manager: "/practice",
  admin: "/admin",
};

/** Runtime type guard validating backend role strings against the PortalRole contract. */
export function isPortalRole(value: unknown): value is PortalRole {
  return (
    value === "employer" ||
    value === "employee" ||
    value === "therapist" ||
    value === "group_practice_manager" ||
    value === "admin"
  );
}

/** Credentials submitted from the universal /login form. */
export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
  readonly rememberMe: boolean;
  readonly returnTo?: string;
}

/** Authenticated session user identity detected by the backend. */
export interface AuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly role: PortalRole;
}

/** Successful authentication payload with backend-resolved role and redirect path. */
export interface LoginSuccessResponse {
  readonly authenticated: true;
  readonly role: PortalRole;
  readonly redirectPath: string;
  readonly user: AuthenticatedUser;
}

export type LoginErrorCode =
  | "invalid_credentials"
  | "validation_error"
  | "account_locked"
  | "auth_service_unavailable"
  | "network_error";

/** Typed login outcome returned by the auth service seam. */
export type LoginResult =
  | { readonly ok: true; readonly data: LoginSuccessResponse }
  | {
      readonly ok: false;
      readonly code: LoginErrorCode;
      readonly message: string;
    };

export interface AuthFeaturePoint {
  readonly id: string;
  readonly text: string;
}

export interface AuthLinksContract {
  readonly forgotPasswordHref: string;
  readonly createAccountHref: string;
  readonly termsHref: string;
  readonly privacyHref: string;
}

/** Presentation and routing contract for the universal /login page. */
export interface LoginPageData {
  readonly brandLogoSrc: string;
  readonly brandLogoAlt: string;
  readonly backdropSvgSrc: string;
  readonly heroImageSrc: string;
  readonly heroImageAlt: string;
  readonly heroTitleLead: string;
  readonly heroTitleAccent: string;
  readonly heroSubtitle: string;
  readonly heroFeatures: readonly AuthFeaturePoint[];
  readonly formTitle: string;
  readonly emailLabel: string;
  readonly passwordLabel: string;
  readonly rememberLabel: string;
  readonly forgotPasswordLabel: string;
  readonly submitLabel: string;
  readonly submittingLabel: string;
  readonly createAccountPrompt: string;
  readonly createAccountLabel: string;
  readonly legalPrefix: string;
  readonly termsLabel: string;
  readonly legalMiddle: string;
  readonly privacyLabel: string;
  readonly legalSuffix: string;
  readonly links: AuthLinksContract;
}
