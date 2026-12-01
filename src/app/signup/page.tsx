import type { Metadata } from "next";
import { getSignupPageData } from "@/services/signupService";
import { SignupView } from "@/views/auth/SignupView";

export const metadata: Metadata = {
  title: "Create Your Account",
  description:
    "Choose your path into care and set up your Samata Health employer, employee, therapist, or practice manager workspace.",
};

export default async function SignupPage() {
  const data = await getSignupPageData();
  return <SignupView data={data} />;
}
