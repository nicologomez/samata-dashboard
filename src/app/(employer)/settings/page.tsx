import type { Metadata } from "next";
import { getEmployerSettings } from "@/services/settingsService";
import { EmployerSettingsView } from "@/views/employer/EmployerSettingsView";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const data = await getEmployerSettings();
  return <EmployerSettingsView data={data} />;
}
