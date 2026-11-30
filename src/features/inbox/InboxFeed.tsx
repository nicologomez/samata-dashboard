"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { DropdownOption } from "@/components/ui/DropdownMenu";
import { FilterMenu } from "@/components/ui/FilterMenu";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { Switcher, type SwitcherOption } from "@/components/ui/Switcher";
import {
  InboxFilterTab,
  InboxNotification,
  InboxSourceCategory,
} from "@/types/employerInbox";
import { InboxNotificationList } from "./InboxNotificationList";
import { useInboxNotifications } from "./useInboxNotifications";
import styles from "./InboxFeed.module.css";

type SourceFilter = "All" | InboxSourceCategory;

const sourceFilterOptions: readonly DropdownOption<SourceFilter>[] = [
  { value: "All", label: "All notifications", leftIcon: "inbox" },
  { value: "Employees", label: "Employees", leftIcon: "face-content" },
  { value: "Integration", label: "Integration", leftIcon: "integrations" },
  { value: "Analytics", label: "Analytics", leftIcon: "analytics" },
  { value: "Settings", label: "Settings", leftIcon: "settings-04" },
  { value: "Support", label: "Support", leftIcon: "help-circle" },
];

type Props = {
  initialNotifications: readonly InboxNotification[];
};

export function InboxFeed({ initialNotifications }: Props) {
  const { notifications, unreadCount, markAsRead, toggleRead, markAllAsRead } =
    useInboxNotifications(initialNotifications);
  const [activeTab, setActiveTab] = useState<InboxFilterTab>("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("All");

  const visibleNotifications = useMemo(
    () =>
      notifications.filter((item) => {
        if (activeTab === "unread" && !item.unread) return false;
        if (sourceFilter !== "All" && item.source !== sourceFilter) return false;
        return true;
      }),
    [notifications, activeTab, sourceFilter],
  );

  const switcherOptions = useMemo<readonly SwitcherOption<InboxFilterTab>[]>(
    () => [
      { value: "all", label: "All" },
      {
        value: "unread",
        label: "Unread",
        badge: unreadCount,
        showBadge: unreadCount > 0,
      },
    ],
    [unreadCount],
  );

  return (
    <section className={styles.section} aria-label="Inbox notifications">
      <div className={styles.toolbar}>
        <div className={styles.leftToolbar}>
          <Switcher
            variant="xs"
            options={switcherOptions}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Inbox message status"
          />
          {sourceFilter !== "All" && (
            <Button
              variant="pills"
              size="xs"
              showRightIcon
              rightIcon="close"
              onClick={() => setSourceFilter("All")}
            >
              {sourceFilter}
            </Button>
          )}
        </div>

        <div className={styles.rightToolbar}>
          <Button
            variant="pills"
            size="xs"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </Button>

          <FilterMenu
            mode="icon"
            triggerShape="rounded-rect"
            triggerState="transparent"
            leftIcon="filter-lines"
            showOptionLeftIcon
            options={sourceFilterOptions}
            value={sourceFilter}
            onSelect={setSourceFilter}
            ariaLabel="Filter notifications by source"
          />

          <RoundedRectangleButton
            icon="settings-02"
            size="md"
            state="transparent"
            href="/settings"
            aria-label="Notification settings"
          />
        </div>
      </div>

      {visibleNotifications.length > 0 ? (
        <InboxNotificationList
          notifications={visibleNotifications}
          onMarkAsRead={markAsRead}
          onToggleRead={toggleRead}
        />
      ) : (
        <div className={styles.empty}>
          <InitialsAvatar
            size="md"
            tone="subtle"
            showInitials={false}
            showIcon
            icon="inbox"
            name="Inbox empty"
          />
          <p className="type-label-medium-medium">All caught up</p>
          <p className={`${styles.emptyDetail} type-paragraph-small`}>
            {activeTab === "unread"
              ? "No unread notifications match the current view."
              : "No notifications match this filter."}
          </p>
        </div>
      )}
    </section>
  );
}
