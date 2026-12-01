import type { Metadata } from "next";
import { getEmployerPrivacySafeguards } from "@/services/privacyService";
import { EmployerPrivacyView } from "@/views/employer/EmployerPrivacyView";

export const metadata: Metadata = { title: "Privacy Safeguards" };

export default async function PrivacySafeguardsPage() {
  const data = await getEmployerPrivacySafeguards();
  return <EmployerPrivacyView data={data} />;
}
