import type { LoginPageData } from "@/types/auth";

/**
 * Presentation copy and static asset paths for the universal /login page.
 * Intentionally excludes sample credentials — authentication and role detection happen on the backend.
 */
export const loginPageFixture: LoginPageData = {
  brandLogoSrc: "/images/samata-logo.svg",
  brandLogoAlt: "Samata Health",
  backdropSvgSrc: "/images/auth/login-bg-diagonal.svg",
  heroImageSrc: "/images/auth/login-hero.png",
  heroImageAlt:
    "Smiling Samata Health member sitting at a bright desk holding a ceramic mug during a conversation",
  heroTitleLead: "Your space",
  heroTitleAccent: "is ready.",
  heroSubtitle: "Confidential, secure, and thoughtfully built around your needs",
  heroFeatures: [
    { id: "identity", text: "Matched to your life and identity" },
    { id: "practice", text: "Your practice, always your terms" },
    { id: "transparency", text: "Real usage, transparent every step" },
  ],
  formTitle: "Welcome back!",
  emailLabel: "Email",
  passwordLabel: "Password",
  rememberLabel: "Remember me",
  forgotPasswordLabel: "Forgot Password?",
  submitLabel: "Log In",
  submittingLabel: "Logging In...",
  createAccountPrompt: "New to Samata Health?",
  createAccountLabel: "Create your account",
  legalPrefix: "By signing in, you accept our",
  termsLabel: "Terms of Service",
  legalMiddle: "and",
  privacyLabel: "Privacy Policy",
  legalSuffix:
    ". This secure login supports employers, employees, and therapists and will direct you to your account.",
  links: {
    forgotPasswordHref: "/forgot-password",
    createAccountHref: "/signup",
    termsHref: "/terms",
    privacyHref: "/privacy",
  },
};
