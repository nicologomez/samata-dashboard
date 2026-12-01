import type {
  EmployerCompanyFormValues,
  SignupPageData,
} from "@/types/signup";

export const initialEmployerCompanyDraft: EmployerCompanyFormValues = {
  companyName: "",
  companySize: "1-10",
  industry: "technology",
  companyWebsite: "",
  city: "san-francisco",
  state: "california",
  postalCode: "",
  teamLocation: null,
};

/**
 * Presentation copy, universal path options, and Employer Step 1 of 6 setup metadata for /signup.
 */
export const signupPageFixture: SignupPageData = {
  brandLogoSrc: "/images/samata-logo.svg",
  brandLogoAlt: "Samata Health",
  backdropImageSrc: "/images/auth/signup-bg-flower.png",
  loginLabel: "Log In",
  loginHref: "/login",
  helpLabel: "Need help?",
  helpHref: "/support",
  heroTitleLead: "Choose your path",
  heroTitleAccent: "into care",
  heroSubtitle:
    "Create your account so Samata can guide you toward care, coverage, or the right workspace.",
  scrollCueLabel: "Select & scroll to continue",
  paths: [
    {
      id: "employer",
      title: "I'm an employer",
      subtitle: "Offer mental health care your team can easily use.",
      artworkSrc: "/icons/Flower-2.svg",
      artworkAlt: "",
      onboardingReady: true,
    },
    {
      id: "employee",
      title: "I'm an employee",
      subtitle: "Use your company invite to create your care account.",
      artworkSrc: "/icons/Flower-5.svg",
      artworkAlt: "",
      onboardingReady: false,
      pendingMessage:
        "Employee onboarding is coming soon. Employer setup is active below.",
    },
    {
      id: "therapist",
      title: "I'm a therapist",
      subtitle: "Join Samata with flexible scheduling, rates, and clients.",
      artworkSrc: "/icons/Flower-3.svg",
      artworkAlt: "",
      onboardingReady: false,
      pendingMessage:
        "Therapist onboarding is coming soon. Employer setup is active below.",
    },
    {
      id: "group_practice_manager",
      title: "I'm a practice manager",
      subtitle: "Manage practice accounts for your team of therapists.",
      artworkSrc: "/icons/Flower-4.svg",
      artworkAlt: "",
      onboardingReady: false,
      pendingMessage:
        "Practice manager onboarding is coming soon. Employer setup is active below.",
    },
  ],
  copyrightText: "Copyright © 2026 Samata Health",
  privacyLabel: "Privacy Policy",
  privacyHref: "/privacy-safeguards",
  termsLabel: "Terms of Service",
  termsHref: "/terms",
  initialEmployerCompanyDraft,
  employerSetup: {
    flowOverline: "EMPLOYER SETUP",
    stepTitle: "Tell us about your company",
    totalSteps: 6,
    steps: [
      { stepNumber: 1, label: "Company Details" },
      { stepNumber: 2, label: "Your Account" },
      { stepNumber: 3, label: "Choose a plan" },
      { stepNumber: 4, label: "Billing" },
      { stepNumber: 5, label: "Invite your team" },
      { stepNumber: 6, label: "Review & sign" },
    ],
    companyDetailsOverline: "COMPANY DETAILS",
    heading: "Let's start with the basics.",
    subheading:
      "A few details about your organization so we can configure your benefit properly.",
    basicInfoHeading: "Basic Information",
    teamBasedHeading: "Where is your team based?",
    companyNamePlaceholder: "Acme Inc.",
    websitePlaceholder: "https://",
    postalCodePlaceholder: "94103",
    companySizes: [
      { value: "1-10", label: "1-10 employees" },
      { value: "11-50", label: "11-50 employees" },
      { value: "51-200", label: "51-200 employees" },
      { value: "201-500", label: "201-500 employees" },
      { value: "501+", label: "500+ employees" },
    ],
    industries: [
      { value: "technology", label: "Technology" },
      { value: "healthcare", label: "Healthcare" },
      { value: "finance", label: "Financial Services" },
      { value: "education", label: "Education" },
      { value: "retail", label: "Retail & Hospitality" },
      { value: "nonprofit", label: "Nonprofit" },
      { value: "other", label: "Other" },
    ],
    cities: [
      { value: "san-francisco", label: "San Francisco" },
      { value: "new-york", label: "New York" },
      { value: "austin", label: "Austin" },
      { value: "chicago", label: "Chicago" },
      { value: "seattle", label: "Seattle" },
      { value: "boston", label: "Boston" },
      { value: "denver", label: "Denver" },
    ],
    states: [
      { value: "california", label: "California" },
      { value: "new-york", label: "New York" },
      { value: "texas", label: "Texas" },
      { value: "illinois", label: "Illinois" },
      { value: "washington", label: "Washington" },
      { value: "massachusetts", label: "Massachusetts" },
      { value: "colorado", label: "Colorado" },
    ],
    teamLocations: [
      {
        id: "on-site",
        title: "On-Site",
        subtitle: "Everyone in office",
        icon: "building-07",
      },
      {
        id: "hybrid",
        title: "Hybrid",
        subtitle: "Office & remote mix",
        icon: "briefcase-02",
      },
      {
        id: "fully-remote",
        title: "Fully Remote",
        subtitle: "Work anywhere",
        icon: "laptop-01",
      },
      {
        id: "multiple-countries",
        title: "Multiple Countries",
        subtitle: "Global team",
        icon: "globe-04",
      },
    ],
  },
};
