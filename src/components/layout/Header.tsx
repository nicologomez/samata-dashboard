"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import type { IconName } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import type { PortalNavItem } from "./Sidebar";
import styles from "./Header.module.css";

export type PortalProfile = {
  readonly user: string;
  readonly role: string;
  readonly avatarSrc?: string;
  readonly menuNote?: string;
};

export type HeaderAction = {
  readonly label: string;
  readonly icon?: IconName;
  readonly badge?: number;
  readonly onClick: () => void;
};

type Props = {
  navItems: readonly Pick<PortalNavItem, "href" | "label">[];
  profile: PortalProfile;
  primaryAction?: HeaderAction;
  secondaryAction?: HeaderAction;
  onSearchClick?: () => void;
  onOpenMenu: () => void;
};

/** Portal-agnostic sticky top navigation bar aligned with Figma 950:38345. */
export function Header({
  navItems,
  profile,
  primaryAction,
  secondaryAction,
  onSearchClick,
  onOpenMenu,
}: Props) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const pageTitle =
    navItems.find((item) => item.href === pathname)?.label ??
    (pathname === "/inbox" ? "Inbox" : "Home");

  useEffect(() => {
    if (!menuOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <div className={styles.title}>
          <RoundedRectangleButton
            icon="menu"
            size="md"
            state="transparent"
            className={styles.mobileMenu}
            aria-label="Open navigation"
            onClick={onOpenMenu}
          />
          <h1 className="type-heading-h5">{pageTitle}</h1>
        </div>

        <div className={styles.actions}>
          <div className={styles.buttonGroup}>
            {primaryAction && (
              <div className={styles.badgedWrap}>
                <Button
                  size="sm"
                  showLeftIcon={Boolean(primaryAction.icon)}
                  leftIcon={primaryAction.icon}
                  onClick={primaryAction.onClick}
                >
                  {primaryAction.label}
                </Button>
                {primaryAction.badge !== undefined && primaryAction.badge > 0 && (
                  <span
                    className={`${styles.actionBadge} type-label-medium-small`}
                    aria-label={`${primaryAction.badge} notifications`}
                  >
                    {primaryAction.badge}
                  </span>
                )}
              </div>
            )}

            {secondaryAction && (
              <Button
                variant="basic"
                size="sm"
                showLeftIcon={Boolean(secondaryAction.icon)}
                leftIcon={secondaryAction.icon}
                onClick={secondaryAction.onClick}
              >
                {secondaryAction.label}
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              showLeftIcon
              leftIcon="search"
              onClick={onSearchClick}
            >
              Search
            </Button>
          </div>

          <span className={styles.divider} aria-hidden="true" />

          <div ref={profileRef} className={styles.profile}>
            {profile.avatarSrc ? (
              <Avatar src={profile.avatarSrc} name={profile.user} size="md" />
            ) : (
              <InitialsAvatar name={profile.user} size="md" />
            )}
            <div className={styles.profileMeta}>
              <strong className="type-heading-h7">{profile.user}</strong>
              <small className="type-label-medium-medium">{profile.role}</small>
            </div>
            <RoundedRectangleButton
              icon={menuOpen ? "chevron-up" : "chevron-down"}
              size="md"
              state="transparent"
              aria-label={`${profile.user} account menu`}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((prev) => !prev)}
            />

            {menuOpen && (
              <div
                className={styles.popup}
                role="menu"
                aria-label="Account menu"
              >
                <Link
                  href="/settings"
                  role="menuitem"
                  className={`${styles.popupItem} type-label-medium-small`}
                  onClick={() => setMenuOpen(false)}
                >
                  Settings
                </Link>
                <Link
                  href="/login"
                  role="menuitem"
                  className={`${styles.popupItem} type-label-medium-small`}
                  onClick={() => setMenuOpen(false)}
                >
                  Log out
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
