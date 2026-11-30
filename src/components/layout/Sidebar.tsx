"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { WorkspaceCard } from "@/components/patterns/WorkspaceCard";
import { type IconName } from "@/components/ui/Icon";
import { NavButton } from "@/components/ui/NavButton";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import styles from "./Sidebar.module.css";

export type PortalNavItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: IconName;
  readonly badge?: string | number;
};

export type PortalWorkspace = {
  readonly label: string;
  readonly name: string;
  readonly subtitle: string;
  readonly logoSrc?: string;
  readonly avatarSrc?: string;
};

type NavSection = {
  readonly title: string;
  readonly items: readonly PortalNavItem[];
};

type Props = {
  homeHref?: string;
  workspace?: PortalWorkspace;
  topItem?: PortalNavItem;
  topItemActive?: boolean;
  onTopItemClick?: () => void;
  groups: readonly NavSection[];
  footerGroup?: NavSection;
  quotaCard?: ReactNode;
  open: boolean;
  onClose: () => void;
  onAnyNavClick?: () => void;
};

/** Portal-agnostic sticky navigation rail composing WorkspaceCard, NavButton groups, and QuotaCard slot. */
export function Sidebar({
  homeHref = "/",
  workspace,
  topItem,
  topItemActive,
  onTopItemClick,
  groups,
  footerGroup,
  quotaCard,
  open,
  onClose,
  onAnyNavClick,
}: Props) {
  function handleRouteNavigate() {
    onClose();
    onAnyNavClick?.();
  }

  function renderNavItem(item: PortalNavItem) {
    return (
      <NavButton
        key={item.href}
        href={item.href}
        icon={item.icon}
        label={item.label}
        badge={item.badge}
        onNavigate={handleRouteNavigate}
      />
    );
  }

  return (
    <aside
      className={`${styles.sidebar} ${open ? styles.open : ""}`}
      aria-label="Primary navigation"
    >
      <div className={styles.brand}>
        <Link href={homeHref} aria-label="Go to Home" onClick={handleRouteNavigate}>
          <Image
            src="/images/samata-logo.svg"
            alt="Samata Health"
            width={192}
            height={40}
            loading="eager"
            className={styles.logo}
          />
        </Link>
        <RoundedRectangleButton
          icon="close"
          size="md"
          state="transparent"
          className={styles.close}
          onClick={onClose}
          aria-label="Close navigation"
        />
      </div>

      {workspace && (
        <div className={styles.organization}>
          <span className={`${styles.groupLabel} type-overlines-small`}>
            {workspace.label}
          </span>
          <WorkspaceCard
            name={workspace.name}
            subtitle={workspace.subtitle}
            logoSrc={workspace.logoSrc}
            avatarSrc={workspace.avatarSrc}
          />
        </div>
      )}

      {topItem && (
        <nav aria-label={topItem.label} className={styles.inbox}>
          {onTopItemClick ? (
            <NavButton
              icon={topItem.icon}
              label={topItem.label}
              badge={topItem.badge}
              active={topItemActive}
              onClick={() => {
                onClose();
                onAnyNavClick?.();
                onTopItemClick();
              }}
            />
          ) : (
            renderNavItem(topItem)
          )}
        </nav>
      )}

      {groups.map((group) => (
        <nav className={styles.links} aria-label={group.title} key={group.title}>
          <h2 className="type-overlines-small">{group.title}</h2>
          {group.items.map(renderNavItem)}
        </nav>
      ))}

      {(quotaCard || footerGroup) && (
        <div className={styles.bottom}>
          {quotaCard}
          {footerGroup && (
            <nav aria-label={footerGroup.title} className={styles.links}>
              <h2 className="type-overlines-small">{footerGroup.title}</h2>
              {footerGroup.items.map(renderNavItem)}
            </nav>
          )}
        </div>
      )}
    </aside>
  );
}
