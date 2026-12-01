import { employerPrivacyFixture } from "@/data/employerPrivacy";
import type { EmployerPrivacySafeguardsData } from "@/types/employerPrivacy";

/** Payload for the dedicated Employer Privacy Safeguards route. */
export async function getEmployerPrivacySafeguards(): Promise<EmployerPrivacySafeguardsData> {
  return structuredClone(employerPrivacyFixture);
}
