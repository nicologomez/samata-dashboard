"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type {
  SettingsGroupId,
  SettingsNavItemId,
} from "@/types/employerSettings";

type SettingsContextValue = {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeGroup: SettingsGroupId;
  activeItem: SettingsNavItemId;
  selectNavItem: (group: SettingsGroupId, item: SettingsNavItemId) => void;
  selectGroup: (group: SettingsGroupId, firstItem: SettingsNavItemId) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGroup, setActiveGroup] =
    useState<SettingsGroupId>("organization");
  const [activeItem, setActiveItem] =
    useState<SettingsNavItemId>("org-profile");

  function selectNavItem(group: SettingsGroupId, item: SettingsNavItemId) {
    setActiveGroup(group);
    setActiveItem(item);
    window.requestAnimationFrame(() => {
      document
        .getElementById(item)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function selectGroup(group: SettingsGroupId, firstItem: SettingsNavItemId) {
    setActiveGroup(group);
    setActiveItem(firstItem);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <SettingsContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        activeGroup,
        activeItem,
        selectNavItem,
        selectGroup,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsContext(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettingsContext must be used inside SettingsProvider");
  }
  return ctx;
}
