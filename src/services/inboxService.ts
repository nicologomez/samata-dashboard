import { employerInboxFixture } from "@/data/employerInbox";
import type { EmployerInboxData } from "@/types/employerInbox";

export async function getEmployerInboxData(): Promise<EmployerInboxData> {
  return structuredClone(employerInboxFixture);
}
