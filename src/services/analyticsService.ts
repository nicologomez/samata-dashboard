import { employerAnalyticsFixture } from "@/data/employerAnalytics";
import type { EmployerAnalyticsData } from "@/types/employerAnalytics";

/** Full payload for the Employer Analytics route (including all Benefit Health metric detail sheets). */
export async function getEmployerAnalytics(): Promise<EmployerAnalyticsData> {
  return structuredClone(employerAnalyticsFixture);
}
