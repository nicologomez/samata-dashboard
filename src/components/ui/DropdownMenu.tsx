"use client";

import { useMemo, useState } from "react";
import { Icon, type IconName } from "./Icon";
import { InputField } from "./InputField";
import { ScrollArea } from "./ScrollArea";
import styles from "./DropdownMenu.module.css";

export type DropdownOption<T extends string = string> = {
  readonly value: T;
  readonly label: string;
  readonly leftIcon?: IconName;
  readonly rightIcon?: IconName;
  readonly disabled?: boolean;
};

type Props<T extends string = string> = {
  options: readonly (string | DropdownOption<T>)[];
  value?: T;
  values?: readonly T[];
  onSelect?: (value: T) => void;
  ariaLabel?: string;
  showLeftIcon?: boolean;
  leftIcon?: IconName;
  showRightIcon?: boolean;
  rightIcon?: IconName;
  showSearch?: boolean;
  searchLabel?: string;
  showSearchLabel?: boolean;
  searchPlaceholder?: string;
  showSearchLeftIcon?: boolean;
  searchLeftIcon?: IconName;
  emptyText?: string;
  maxHeight?: number;
  className?: string;
};

/** Figma Dropdown Menu / List (node 1358:28407) with optional InputField search, icons, and ScrollArea. */
export function DropdownMenu<T extends string = string>({
  options,
  value,
  values,
  onSelect,
  ariaLabel = "Options",
  showLeftIcon = false,
  leftIcon = "circle-hollow",
  showRightIcon = false,
  rightIcon = "chevron-right",
  showSearch = false,
  searchLabel = "Search",
  showSearchLabel = false,
  searchPlaceholder = "Search",
  showSearchLeftIcon = false,
  searchLeftIcon = "search",
  emptyText = "No matching options",
  maxHeight = 220,
  className = "",
}: Props<T>) {
  const [query, setQuery] = useState("");

  const normalizedOptions = useMemo<readonly DropdownOption<T>[]>(
    () =>
      options.map((opt) =>
        typeof opt === "string"
          ? { value: opt as T, label: opt }
          : opt,
      ),
    [options],
  );

  const visibleOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!showSearch || !q) return normalizedOptions;
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q),
    );
  }, [normalizedOptions, query, showSearch]);

  return (
    <div
      className={`${styles.menu} ${className}`}
      role="listbox"
      aria-label={ariaLabel}
    >
      {showSearch && (
        <div className={styles.searchHeader}>
          <InputField
            id={`${ariaLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-search`}
            label={searchLabel}
            showLabel={showSearchLabel}
            size="small"
            showLeftIcon={showSearchLeftIcon}
            leftIcon={searchLeftIcon}
            placeholder={searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      )}

      <ScrollArea maxHeight={maxHeight} className={styles.list}>
        {visibleOptions.length === 0 ? (
          <div className={`${styles.empty} type-paragraph-small`}>
            {emptyText}
          </div>
        ) : (
          visibleOptions.map((option) => {
            const selected =
              values !== undefined
                ? values.includes(option.value)
                : value !== undefined && option.value === value;
            const resolvedLeftIcon = option.leftIcon ?? leftIcon;
            const resolvedRightIcon = option.rightIcon ?? rightIcon;
            const hasLeft = Boolean(
              option.leftIcon || (showLeftIcon && resolvedLeftIcon),
            );
            const hasRight = Boolean(
              option.rightIcon || (showRightIcon && resolvedRightIcon),
            );

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={option.disabled}
                className={styles.item}
                onClick={() => {
                  if (!option.disabled) {
                    onSelect?.(option.value);
                  }
                }}
              >
                {hasLeft && (
                  <Icon
                    name={resolvedLeftIcon}
                    size={20}
                    className={styles.itemIcon}
                  />
                )}
                <span className={`${styles.itemLabel} type-paragraph-small`}>
                  {option.label}
                </span>
                {hasRight && (
                  <Icon
                    name={resolvedRightIcon}
                    size={20}
                    className={styles.itemIcon}
                  />
                )}
              </button>
            );
          })
        )}
      </ScrollArea>
    </div>
  );
}
