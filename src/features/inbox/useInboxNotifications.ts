"use client";

import { useCallback, useMemo, useState } from "react";
import type { InboxNotification } from "@/types/employerInbox";

/** Shared notification state controller used by both EmployerShell (InboxModal) and InboxFeed (/inbox). */
export function useInboxNotifications(
  initialNotifications: readonly InboxNotification[],
) {
  const [notifications, setNotifications] = useState<
    readonly InboxNotification[]
  >(initialNotifications);

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications],
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id && item.unread ? { ...item, unread: false } : item,
      ),
    );
  }, []);

  const toggleRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, unread: !item.unread } : item,
      ),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((item) => (item.unread ? { ...item, unread: false } : item)),
    );
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    toggleRead,
    markAllAsRead,
  };
}
