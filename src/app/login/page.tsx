import type { Metadata } from "next";
import { getLoginPageData } from "@/services/authService";
import { LoginView } from "@/views/auth/LoginView";

export const metadata: Metadata = {
  title: "Log In",
  description:
    "Sign in to your Samata Health employer, employee, therapist, group practice, or admin portal.",
};

export default async function LoginPage() {
  const data = await getLoginPageData();
  return <LoginView data={data} />;
}
