import { signupPageFixture } from "@/data/signup";
import type {
  EmployerCompanyFormValues,
  SaveEmployerCompanyResult,
  SignupPageData,
} from "@/types/signup";

const EMPLOYER_DRAFT_KEY = "samata_employer_signup_company_draft";

export async function getSignupPageData(): Promise<SignupPageData> {
  // Future live API integration point:
  // const res = await fetch(`${process.env.API_URL}/onboarding/config`, { cache: "no-store" });
  return structuredClone(signupPageFixture);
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

export function normalizeWebsiteUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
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

  // Future live API integration point:
  // const res = await fetch("/api/onboarding/employer/company", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(normalized),
  // });

  return {
    ok: true,
    message: `Company details saved for ${normalized.companyName}. Step 2 (Your Account) is up next.`,
    savedDraft: normalized,
  };
}
