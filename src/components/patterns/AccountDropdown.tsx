"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { Pill } from "@/components/ui/Pill";
import styles from "./AccountDropdown.module.css";

export type AccountMenuLink = {
  readonly label: string;
  readonly icon: IconName;
  readonly href: string;
};

export type AccountFooterLink = {
  readonly label: string;
  readonly href: string;
};

type Props = {
  name: string;
  email?: string;
  role: string;
  badge?: string;
  avatarSrc?: string;
  menuItems: readonly AccountMenuLink[];
  footerLinks: readonly AccountFooterLink[];
  logoutHref: string;
  logoutLabel?: string;
  onNavigate?: () => void;
  className?: string;
};

/** Canonical Profile Dropdown card Molecule (Figma 666:9476) shared by portal top-nav profile triggers. */
export function AccountDropdown({
  name,
  email,
  role,
  badge,
  avatarSrc,
  menuItems,
  footerLinks,
  logoutHref,
  logoutLabel = "Log Out",
  onNavigate,
  className = "",
}: Props) {
  return (
    <div
      className={`${styles.card} ${className}`}
      role="menu"
      aria-label="Account menu"
    >
      <div className={styles.headerSection}>
        <div className={styles.identityRow}>
          {avatarSrc ? (
            <Avatar src={avatarSrc} name={name} size="lg" />
          ) : (
            <InitialsAvatar name={name} size="lg" />
          )}
          <div className={styles.identityText}>
            <strong className="type-heading-h7">{name}</strong>
            {email && <small className="type-label-medium-small">{email}</small>}
          </div>
        </div>

        <div className={styles.roleBox}>
          <span className="type-label-medium-small">{role}</span>
          {badge && (
            <Pill variant="display" tone="success" showLeftIcon={false}>
              {badge}
            </Pill>
          )}
        </div>
      </div>

      <div className={styles.menuList}>
        {menuItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            role="menuitem"
            className={`${styles.menuItem} type-paragraph-small`}
            onClick={onNavigate}
          >
            <Icon name={item.icon} size={18} className={styles.menuIcon} />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>

      <div className={styles.footerSection}>
        <Button
          variant="secondary"
          size="sm"
          href={logoutHref}
          className={styles.logoutButton}
          onClick={onNavigate}
        >
          {logoutLabel}
        </Button>

        {footerLinks.length > 0 && (
          <div className={styles.legalRow}>
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="type-paragraph-xsmall"
                onClick={onNavigate}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
