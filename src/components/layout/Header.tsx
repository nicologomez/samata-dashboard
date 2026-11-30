"use client";

import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import type { PortalNavItem } from "./Sidebar";
import styles from "./Header.module.css";

export type PortalProfile = {
  readonly user: string;
  readonly role: string;
  readonly avatarSrc?: string;
  readonly menuNote?: string;
};

type Props = {
  navItems: readonly Pick<PortalNavItem, "href" | "label">[];
  profile: PortalProfile;
  primaryAction?: {
    readonly label: string;
    readonly icon?: IconName;
    readonly onClick: () => void;
  };
  onOpenMenu: () => void;
};

/** Portal-agnostic sticky header with route title, search action, primary CTA, and profile display. */
export function Header({
  navItems,
  profile,
  primaryAction,
  onOpenMenu,
}: Props) {
  const pathname = usePathname();
  const pageTitle =
    navItems.find((item) => item.href === pathname)?.label ??
    (pathname === "/inbox" ? "Inbox" : "Home");

  return (
    <header className={styles.header}>
      <div className={styles.title}>
        <button
          type="button"
          className={styles.mobileMenu}
          aria-label="Open navigation"
          onClick={onOpenMenu}
        >
          <Icon name="menu" size={20} />
        </button>
        <h1 className="type-heading-h5">{pageTitle}</h1>
      </div>

      <div className={styles.actions}>
        {primaryAction && (
          <Button
            size="sm"
            showLeftIcon={Boolean(primaryAction.icon)}
            leftIcon={primaryAction.icon}
            onClick={primaryAction.onClick}
          >
            {primaryAction.label}
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          showLeftIcon
          leftIcon="search"
        >
          Search
        </Button>

        <div className={styles.profile}>
          <button type="button" aria-label={profile.user}>
            {profile.avatarSrc ? (
              <Avatar src={profile.avatarSrc} name={profile.user} size="md" />
            ) : (
              <InitialsAvatar name={profile.user} size="md" />
            )}
            <span>
              <strong className="type-heading-h7">{profile.user}</strong>
              <small className="type-label-medium-medium">
                {profile.role}
              </small>
            </span>
            <Icon name="chevron-down" size={16} className={styles.chevron} />
          </button>
        </div>
      </div>
    </header>
  );
}
