import { getEmployerInboxData } from "@/services/inboxService";
import { EmployerInboxView } from "@/views/employer/EmployerInboxView";

export default async function InboxPage() {
  const data = await getEmployerInboxData();
  return <EmployerInboxView data={data} />;
}
