"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { PortalSearchCategory, PortalSearchItem } from "@/types/search";
import { GlobalSearchView } from "@/features/search/GlobalSearchView";
import { Header, type HeaderAction, type PortalProfile } from "./Header";
import { Sidebar, type PortalNavItem, type PortalWorkspace } from "./Sidebar";
import styles from "./EmployerShell.module.css";

export type PortalNavGroup = {
  readonly title: string;
  readonly items: readonly PortalNavItem[];
};

const FILTER_CYCLE: readonly PortalSearchCategory[] = [
  "All",
  "Analytics",
  "Employees",
  "Integrations",
  "Billing",
  "Support",
  "Settings",
];

type Props = {
  homeHref?: string;
  workspace?: PortalWorkspace;
  topItem?: PortalNavItem;
  topItemActive?: boolean;
  onTopItemClick?: () => void;
  groups: readonly PortalNavGroup[];
  footerGroup?: PortalNavGroup;
  quotaCard?: ReactNode;
  navItems: readonly Pick<PortalNavItem, "href" | "label">[];
  profile: PortalProfile;
  primaryAction?: HeaderAction;
  secondaryAction?: HeaderAction;
  searchItems?: readonly PortalSearchItem[];
  onSearchClick?: () => void;
  children: ReactNode;
};

/** Universal portal layout shell combining sticky Sidebar, adaptive Header/Search bar, and page canvas slot. */
export function PortalShell({
  homeHref = "/",
  workspace,
  topItem,
  topItemActive,
  onTopItemClick,
  groups,
  footerGroup,
  quotaCard,
  navItems,
  profile,
  primaryAction,
  secondaryAction,
  searchItems,
  onSearchClick,
  children,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchTab, setSearchTab] = useState<PortalSearchCategory>("All");

  useEffect(() => {
    if (!searchOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen]);

  function openSearch() {
    if (onSearchClick) {
      onSearchClick();
      return;
    }
    if (searchItems) {
      setSearchOpen(true);
    }
  }

  function closeSearch() {
    setSearchOpen(false);
  }

  function handleSearchSubmit() {
    if (!searchItems || !searchQuery.trim()) return;
    const lower = searchQuery.trim().toLowerCase();
    const matches = searchItems.filter((item) => {
      if (searchTab !== "All" && item.category !== searchTab) return false;
      const haystack =
        `${item.title} ${item.subtitle ?? ""} ${item.code ?? ""} ${item.category}`.toLowerCase();
      return haystack.includes(lower);
    });
    if (matches.length === 1 && matches[0]) {
      setSearchOpen(false);
      router.push(matches[0].href);
    }
  }

  function cycleSearchFilter() {
    const nextIdx = (FILTER_CYCLE.indexOf(searchTab) + 1) % FILTER_CYCLE.length;
    setSearchTab(FILTER_CYCLE[nextIdx] ?? "All");
  }

  return (
    <div className={styles.shell}>
      <Sidebar
        homeHref={homeHref}
        workspace={workspace}
        topItem={topItem}
        topItemActive={topItemActive}
        onTopItemClick={onTopItemClick}
        groups={groups}
        footerGroup={footerGroup}
        quotaCard={quotaCard}
        open={open}
        onClose={() => setOpen(false)}
        onAnyNavClick={closeSearch}
      />
      <div className={styles.main}>
        <Header
          navItems={navItems}
          profile={profile}
          primaryAction={primaryAction}
          secondaryAction={secondaryAction}
          searchActive={searchOpen}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onSearchFilterToggle={cycleSearchFilter}
          onSearchClick={searchItems || onSearchClick ? openSearch : undefined}
          onSearchClose={closeSearch}
          onOpenMenu={() => setOpen(true)}
        />
        {searchOpen && searchItems ? (
          <GlobalSearchView
            query={searchQuery}
            activeTab={searchTab}
            onTabChange={setSearchTab}
            items={searchItems}
            onClearSearch={() => setSearchQuery("")}
            onCloseSearch={closeSearch}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
