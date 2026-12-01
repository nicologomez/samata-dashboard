"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DropdownMenu, type DropdownOption } from "@/components/ui/DropdownMenu";
import { Modal, ModalTitle } from "@/components/ui/Modal";
import { ScrollArea } from "@/components/ui/ScrollArea";
import type { InboxNotification } from "@/types/employerInbox";
import { InboxNotificationList } from "./InboxNotificationList";
import styles from "./InboxModal.module.css";

type InboxMenuAction = "view-all" | "filter" | "manage";

type Props = {
  open: boolean;
  onClose: () => void;
  notifications: readonly InboxNotification[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onMarkAsRead: (id: string) => void;
  onToggleRead: (id: string) => void;
};

/** Figma Inbox Modal (684:10185) opened from Sidebar Inbox click before optionally viewing full /inbox page. */
export function InboxModal({
  open,
  onClose,
  notifications,
  unreadCount,
  onMarkAllRead,
  onMarkAsRead,
  onToggleRead,
}: Props) {
  const router = useRouter();
  const [unreadOnly, setUnreadOnly] = useState(false);

  const visibleNotifications = unreadOnly
    ? notifications.filter((item) => item.unread)
    : notifications;

  const menuOptions: readonly DropdownOption<InboxMenuAction>[] = [
    { value: "view-all", label: "View all", leftIcon: "inbox" },
    {
      value: "filter",
      label: unreadOnly ? "Filter: Unread" : "Filter",
      leftIcon: "filter-lines",
    },
    { value: "manage", label: "Manage", leftIcon: "settings-04" },
  ];

  function handleMenuSelect(action: InboxMenuAction, closeMenu: () => void) {
    closeMenu();
    if (action === "view-all") {
      onClose();
      router.push("/inbox");
      return;
    }
    if (action === "filter") {
      setUnreadOnly((prev) => !prev);
      return;
    }
    if (action === "manage") {
      onClose();
      router.push("/settings");
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="inbox-modal-title"
      placement="sidebar-adjacent"
      size="sm"
      backdrop="transparent"
    >
      <ModalTitle
        title="Inbox"
        titleId="inbox-modal-title"
        actionLabel="Mark all as read"
        actionDisabled={unreadCount === 0}
        onAction={onMarkAllRead}
        showMoreButton
        moreAriaLabel="Inbox actions"
        renderMoreMenu={(closeMenu) => (
          <DropdownMenu
            ariaLabel="Inbox modal options"
            options={menuOptions}
            showLeftIcon
            onSelect={(action) => handleMenuSelect(action, closeMenu)}
          />
        )}
        onClose={onClose}
        closeAriaLabel="Close inbox"
      />

      <ScrollArea className={styles.scrollBody}>
        {visibleNotifications.length > 0 ? (
          <InboxNotificationList
            notifications={visibleNotifications}
            compact
            onMarkAsRead={onMarkAsRead}
            onToggleRead={onToggleRead}
            onNavigate={onClose}
          />
        ) : (
          <p className={`${styles.emptyMessage} type-paragraph-small`}>
            {unreadOnly
              ? "No unread notifications left."
              : "No notifications yet."}
          </p>
        )}
        <p className={`${styles.caughtUp} type-paragraph-xsmall`}>
          You&apos;re all caught up!
        </p>
      </ScrollArea>
    </Modal>
  );
}
