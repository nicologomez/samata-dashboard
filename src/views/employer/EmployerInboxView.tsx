import { InboxFeed } from "@/features/inbox/InboxFeed";
import type { EmployerInboxData } from "@/types/employerInbox";
import styles from "./EmployerInboxView.module.css";

type Props = {
  data: EmployerInboxData;
};

export function EmployerInboxView({ data }: Props) {
  return (
    <div className={styles.inbox}>
      <InboxFeed initialNotifications={data.notifications} />
    </div>
  );
}
