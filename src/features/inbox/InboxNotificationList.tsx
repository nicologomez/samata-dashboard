"use client";

import Link from "next/link";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import type { InboxNotification } from "@/types/employerInbox";
import styles from "./InboxNotificationList.module.css";

type Props = {
  notifications: readonly InboxNotification[];
  compact?: boolean;
  onMarkAsRead: (id: string) => void;
  onToggleRead: (id: string) => void;
  onNavigate?: () => void;
};

/** Shared notification list used by both the /inbox full feed and the Sidebar Inbox modal. */
export function InboxNotificationList({
  notifications,
  compact = false,
  onMarkAsRead,
  onToggleRead,
  onNavigate,
}: Props) {
  return (
    <ul className={styles.feed} data-compact={compact ? "true" : undefined}>
      {notifications.map((item) => (
        <li
          key={item.id}
          data-unread={item.unread ? "true" : undefined}
          className={styles.row}
        >
          <div className={styles.rowMain}>
            <InitialsAvatar
              size="md"
              tone="subtle"
              showInitials={false}
              showIcon
              icon={item.icon}
              name={item.source}
              className={styles.rowAvatar}
            />

            <div className={styles.rowText}>
              <Link
                href={item.href}
                onClick={() => {
                  onMarkAsRead(item.id);
                  onNavigate?.();
                }}
                className={`${styles.titleLink} type-label-medium-medium`}
              >
                {item.title}
              </Link>
              <p className={`${styles.summary} type-paragraph-small`}>
                {item.summary}
              </p>
              <span className={`${styles.meta} type-paragraph-xsmall`}>
                {item.timestampLabel} &bull; {item.source}
              </span>
            </div>
          </div>

          <button
            type="button"
            className={styles.readToggle}
            onClick={() => onToggleRead(item.id)}
            aria-label={
              item.unread
                ? `Mark "${item.title}" as read`
                : `Mark "${item.title}" as unread`
            }
            title={item.unread ? "Mark as read" : "Mark as unread"}
          >
            {item.unread ? (
              <span className={styles.unreadDot} aria-hidden="true" />
            ) : (
              <span className={styles.readDot} aria-hidden="true" />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
