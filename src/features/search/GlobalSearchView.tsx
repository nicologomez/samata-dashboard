"use client";

import { useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  HorizontalTabs,
  type HorizontalTabItem,
} from "@/components/ui/HorizontalTabs";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import type { PortalSearchCategory, PortalSearchItem } from "@/types/search";
import styles from "./GlobalSearchView.module.css";

const SEARCH_TABS: readonly HorizontalTabItem[] = [
  { id: "All", label: "All" },
  { id: "Analytics", label: "Analytics" },
  { id: "Employees", label: "Employees" },
  { id: "Integrations", label: "Integrations" },
  { id: "Billing", label: "Billing" },
  { id: "Support", label: "Support" },
  { id: "Settings", label: "Settings" },
];

type Props = {
  query: string;
  activeTab: PortalSearchCategory;
  onTabChange: (tab: PortalSearchCategory) => void;
  items: readonly PortalSearchItem[];
  onClearSearch: () => void;
  onCloseSearch: () => void;
};

function renderHighlightedText(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={`${part}-${idx}`} className={styles.highlight}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** Seamless in-canvas Global Search view (Figma 663:7745 empty state + 663:8099 seamless results). */
export function GlobalSearchView({
  query,
  activeTab,
  onTabChange,
  items,
  onClearSearch,
  onCloseSearch,
}: Props) {
  const router = useRouter();
  const trimmedQuery = query.trim();

  const results = useMemo(() => {
    if (!trimmedQuery) return [];
    const lower = trimmedQuery.toLowerCase();
    return items.filter((item) => {
      if (activeTab !== "All" && item.category !== activeTab) return false;
      const haystack =
        `${item.title} ${item.subtitle ?? ""} ${item.code ?? ""} ${item.category}`.toLowerCase();
      return haystack.includes(lower);
    });
  }, [items, trimmedQuery, activeTab]);

  function handleNavigate(href: string) {
    onCloseSearch();
    router.push(href);
  }

  return (
    <main className={styles.canvas} aria-label="Search results workspace">
      <div className={styles.tabsRow}>
        <HorizontalTabs
          tabs={SEARCH_TABS}
          value={activeTab}
          onChange={(id) => onTabChange(id as PortalSearchCategory)}
          ariaLabel="Search categories"
        />
      </div>

      {!trimmedQuery ? (
        <div className={styles.emptyState}>
          <Image
            src="/images/search-empty.png"
            alt=""
            width={70}
            height={70}
            aria-hidden="true"
          />
          <div className={styles.emptyCopy}>
            <p className="type-paragraph-large">Find everything within Samata.</p>
            <p className={`${styles.emptySub} type-paragraph-large`}>
              Type to begin search.
            </p>
          </div>
        </div>
      ) : (
        <section className={styles.resultsSection} aria-label="Search matches">
          <div className={styles.resultsHeader}>
            <span className="type-label-medium-large">Results</span>
            <button
              type="button"
              className={`${styles.clearLink} type-link-12`}
              onClick={onClearSearch}
            >
              Clear Results
            </button>
          </div>

          {results.length > 0 ? (
            <ul className={styles.resultList}>
              {results.map((item) => (
                <li key={item.id} className={styles.resultRow}>
                  <div className={styles.resultMain}>
                    <InitialsAvatar
                      size="md"
                      tone={item.avatarTone ?? "blue"}
                      name={item.title}
                      initials={item.initials}
                    />
                    <div className={styles.resultText}>
                      <p className={styles.resultTitleLine}>
                        <span className={`${styles.resultTitle} type-label-medium-large`}>
                          {renderHighlightedText(item.title, trimmedQuery)}
                        </span>
                        {item.code && (
                          <span className={`${styles.resultCode} type-label-medium-medium`}>
                            {renderHighlightedText(item.code, trimmedQuery)}
                          </span>
                        )}
                      </p>
                      <p className={`${styles.resultSubtitle} type-paragraph-xsmall`}>
                        {item.category}
                        {item.subtitle ? " · " : ""}
                        {item.subtitle
                          ? renderHighlightedText(item.subtitle, trimmedQuery)
                          : null}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="pills"
                    size="xs"
                    showRightIcon
                    rightIcon="chevron-right"
                    onClick={() => handleNavigate(item.href)}
                  >
                    Show in Source
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.noMatches}>
              <p className="type-heading-h7">No matching records</p>
              <p className={`${styles.resultSubtitle} type-paragraph-small`}>
                Try another keyword or switch category filters.
              </p>
            </div>
          )}

          <p className={`${styles.resultsCount} type-paragraph-xsmall`}>
            {results.length} {results.length === 1 ? "result" : "results"} found
          </p>
        </section>
      )}
    </main>
  );
}
