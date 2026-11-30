import { employerSettingsFixture } from "@/data/employerSettings";
import type { EmployerSettingsData } from "@/types/employerSettings";

export async function getEmployerSettings(): Promise<EmployerSettingsData> {
  return structuredClone(employerSettingsFixture);
}
