"use client";

import type { KeyboardEvent } from "react";
import { TabButton, type TabButtonSize } from "./TabButton";
import styles from "./HorizontalTabs.module.css";

export type HorizontalTabItem = {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
};

type Props = {
  tabs: readonly HorizontalTabItem[];
  value: string;
  onChange: (id: string) => void;
  size?: TabButtonSize;
  ariaLabel?: string;
  className?: string;
};

/** Dynamic Figma Horizontal Tabs strip (3119:104162) composing TabButton items for any tab count. */
export function HorizontalTabs({
  tabs,
  value,
  onChange,
  size = "regular",
  ariaLabel = "Section tabs",
  className = "",
}: Props) {
  function moveFocus(currentIndex: number, step: number) {
    if (tabs.length === 0) return;
    let next = (currentIndex + step + tabs.length) % tabs.length;
    let guard = 0;
    while (tabs[next]?.disabled && guard < tabs.length) {
      next = (next + step + tabs.length) % tabs.length;
      guard += 1;
    }
    const target = tabs[next];
    if (!target || target.disabled) return;
    onChange(target.id);
    const parent = document.activeElement?.parentElement;
    const buttons =
      parent?.querySelectorAll<HTMLButtonElement>("button[role='tab']");
    buttons?.[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(tabs.length - 1, 1);
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(0, -1);
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${styles.tabs} ${className}`}
    >
      {tabs.map((tab, index) => {
        const active = value === tab.id;
        return (
          <TabButton
            key={tab.id}
            size={size}
            active={active}
            tabIndex={active ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => {
              if (!tab.disabled) onChange(tab.id);
            }}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {tab.label}
          </TabButton>
        );
      })}
    </div>
  );
}
