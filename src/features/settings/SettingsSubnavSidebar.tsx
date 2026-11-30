"use client";

import type { SettingsNavGroup } from "@/types/employerSettings";
import { SearchInput } from "@/components/ui/SearchInput";
import { useSettingsContext } from "./SettingsContext";
import styles from "./SettingsSubnavSidebar.module.css";

type Props = {
  groups: readonly SettingsNavGroup[];
};

/** Left Settings category rail with live search filter and group anchors. */
export function SettingsSubnavSidebar({ groups }: Props) {
  const { searchQuery, setSearchQuery, activeItem, selectNavItem } =
    useSettingsContext();

  const normalized = searchQuery.trim().toLowerCase();

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: normalized
        ? group.items.filter(
            (item) =>
              item.label.toLowerCase().includes(normalized) ||
              group.label.toLowerCase().includes(normalized),
          )
        : group.items,
    }))
    .filter((group) => group.items.length > 0);

  return (
    <aside aria-label="Settings sections" className={styles.sidebar}>
      <SearchInput
        label="Search settings"
        placeholder="Search Settings"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        className={styles.searchBox}
      />

      <nav className={styles.navGroups}>
        {visibleGroups.map((group) => (
          <div key={group.id} className={styles.group}>
            <span className={`${styles.groupHeading} type-overline-small`}>
              {group.label}
            </span>
            <ul className={styles.itemList}>
              {group.items.map((item) => {
                const isActive = activeItem === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`${styles.navBtn} type-label-medium-medium`}
                      data-active={isActive ? "true" : "false"}
                      data-danger={item.danger ? "true" : "false"}
                      aria-current={isActive ? "true" : undefined}
                      onClick={() => selectNavItem(group.id, item.id)}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
