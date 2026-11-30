"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import {
  AccountDropdown,
  type AccountFooterLink,
  type AccountMenuLink,
} from "@/components/patterns/AccountDropdown";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import type { PortalNavItem } from "./Sidebar";
import styles from "./Header.module.css";

export type PortalProfile = {
  readonly user: string;
  readonly role: string;
  readonly email?: string;
  readonly badge?: string;
  readonly avatarSrc?: string;
};

export type HeaderAction = {
  readonly label: string;
  readonly icon?: IconName;
  readonly badge?: number;
  readonly onClick: () => void;
};

const ACCOUNT_MENU_LINKS: readonly AccountMenuLink[] = [
  {
    label: "Give Feedback",
    icon: "annotation-info",
    href: "/support#support-tickets",
  },
  {
    label: "Help Center",
    icon: "help-circle",
    href: "/support",
  },
  {
    label: "Chat With Us",
    icon: "message-dots-square",
    href: "/support#csm-rail",
  },
];

const ACCOUNT_FOOTER_LINKS: readonly AccountFooterLink[] = [
  { label: "Terms", href: "/settings" },
  { label: "Privacy", href: "/settings" },
  { label: "Blog", href: "/support" },
];

type Props = {
  navItems: readonly Pick<PortalNavItem, "href" | "label">[];
  profile: PortalProfile;
  primaryAction?: HeaderAction;
  secondaryAction?: HeaderAction;
  searchActive?: boolean;
  searchQuery?: string;
  onSearchQueryChange?: (nextQuery: string) => void;
  onSearchSubmit?: () => void;
  onSearchFilterToggle?: () => void;
  onSearchClick?: () => void;
  onSearchClose?: () => void;
  onOpenMenu: () => void;
};

/** Portal-agnostic sticky top navigation bar aligned with Figma 950:38345, Search mode 663:7745, and AccountDropdown 666:9476. */
export function Header({
  navItems,
  profile,
  primaryAction,
  secondaryAction,
  searchActive = false,
  searchQuery = "",
  onSearchQueryChange,
  onSearchSubmit,
  onSearchFilterToggle,
  onSearchClick,
  onSearchClose,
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

  function handleSearchFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearchSubmit?.();
  }

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        {searchActive ? (
          <div className={styles.searchBarCluster}>
            <RoundedRectangleButton
              icon="menu"
              size="md"
              state="transparent"
              className={styles.mobileMenu}
              aria-label="Open navigation"
              onClick={onOpenMenu}
            />
            <form
              onSubmit={handleSearchFormSubmit}
              className={styles.searchForm}
            >
              <label className={styles.searchInputWrap}>
                <Icon
                  name="search"
                  size={20}
                  className={styles.searchLeadIcon}
                />
                <input
                  type="search"
                  value={searchQuery}
                  autoFocus
                  onChange={(event) => onSearchQueryChange?.(event.target.value)}
                  placeholder="Search across Samata Health"
                  aria-label="Search across Samata Health"
                  className={`${styles.searchInput} type-paragraph-small`}
                />
                {searchQuery.trim().length > 0 && (
                  <button
                    type="button"
                    className={styles.searchInlineAction}
                    aria-label="Clear search query"
                    onClick={() => onSearchQueryChange?.("")}
                  >
                    <Icon name="close" size={16} />
                  </button>
                )}
                {onSearchFilterToggle && (
                  <button
                    type="button"
                    className={styles.searchInlineAction}
                    aria-label="Toggle search filters"
                    onClick={onSearchFilterToggle}
                  >
                    <Icon name="settings-04" size={20} />
                  </button>
                )}
              </label>

              <Button type="submit" variant="primary" size="sm">
                Search
              </Button>
            </form>
            <RoundedRectangleButton
              icon="close"
              size="md"
              state="transparent"
              aria-label="Close search"
              onClick={onSearchClose}
            />
          </div>
        ) : (
          <>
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
          </>
        )}

        <div className={styles.rightCluster}>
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
              <div className={styles.popupAnchor}>
                <AccountDropdown
                  name={profile.user}
                  email={profile.email}
                  role={profile.role}
                  badge={profile.badge}
                  avatarSrc={profile.avatarSrc}
                  menuItems={ACCOUNT_MENU_LINKS}
                  footerLinks={ACCOUNT_FOOTER_LINKS}
                  logoutHref="/login"
                  onNavigate={() => {
                    setMenuOpen(false);
                    onSearchClose?.();
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
