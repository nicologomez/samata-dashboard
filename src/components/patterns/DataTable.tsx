"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Icon } from "@/components/ui/Icon";
import { IconAction } from "@/components/ui/IconAction";
import styles from "./DataTable.module.css";

export type SortDirection = "asc" | "desc";

export interface DataTableColumn<T = unknown, K extends string = string> {
  readonly key: K;
  readonly label: string;
  readonly width?: string;
  /** Relative track weight (fr) for CSS Grid column sizing. */
  readonly weight?: number;
  readonly sortable?: boolean;
  readonly sortValue?: (row: T) => string | number | undefined;
}

type SortState<K extends string> = {
  key: K;
  direction: SortDirection;
} | null;

function compareSortValues(
  aVal: string | number | undefined,
  bVal: string | number | undefined,
  direction: SortDirection,
): number {
  if (aVal === undefined && bVal === undefined) return 0;
  if (aVal === undefined) return 1;
  if (bVal === undefined) return -1;

  const base =
    typeof aVal === "number" && typeof bVal === "number"
      ? aVal - bVal
      : String(aVal).localeCompare(String(bVal), undefined, {
          numeric: true,
          sensitivity: "base",
        });

  return direction === "asc" ? base : -base;
}

type Props<T, K extends string> = {
  tableLabel: string;
  columns: readonly DataTableColumn<T, K>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  getRowLabel?: (row: T) => string;
  renderCell: (row: T, columnKey: K) => ReactNode;
  selectable?: boolean;
  selectedKeys?: ReadonlySet<string>;
  onSelectionChange?: (next: Set<string>) => void;
  hasRowAction?: boolean;
  twoRowActions?: boolean;
  actionColumnWidth?: string;
  showActionHeaderLabel?: boolean;
  actionHeaderLabel?: string;
  renderRowAction?: (row: T) => ReactNode;
  renderSecondaryRowAction?: (row: T) => ReactNode;
  /** Built-in pagination & Show All / Show Less root support. */
  pageSize?: number;
  totalCount?: number;
  entityLabel?: string;
  emptySummary?: string;
  footerSummary?: string;
  showAll?: boolean;
  fillHeight?: boolean;
  showAllLabel?: string;
  onShowAll?: () => void;
  onPrevPage?: () => void;
  onNextPage?: () => void;
  onRowClick?: (row: T) => void;
  className?: string;
};

/** Domain-blind ARIA Grid table supporting Select-All/Dash, direct chevron sorting, sticky header, built-in pagination + Show All/Show Less, and fixed footer. */
export function DataTable<T, K extends string>({
  tableLabel,
  columns,
  rows,
  getRowKey,
  getRowLabel,
  renderCell,
  selectable = false,
  selectedKeys: controlledSelectedKeys,
  onSelectionChange,
  hasRowAction = false,
  twoRowActions = false,
  actionColumnWidth,
  showActionHeaderLabel = false,
  actionHeaderLabel = "Actions",
  renderRowAction,
  renderSecondaryRowAction,
  pageSize,
  totalCount,
  entityLabel,
  emptySummary = "No matching rows",
  footerSummary,
  showAll = false,
  fillHeight = false,
  showAllLabel,
  onShowAll,
  onPrevPage,
  onNextPage,
  onRowClick,
  className = "",
}: Props<T, K>) {
  const [internalSelectedKeys, setInternalSelectedKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const [sortState, setSortState] = useState<SortState<K>>(null);
  const [internalPage, setInternalPage] = useState(0);
  const [internalShowAll, setInternalShowAll] = useState(false);

  const activeSelectedKeys = controlledSelectedKeys ?? internalSelectedKeys;
  const isExpanded = pageSize !== undefined ? internalShowAll : showAll;

  function commitSelection(next: Set<string>) {
    if (onSelectionChange) {
      onSelectionChange(next);
    } else {
      setInternalSelectedKeys(next);
    }
  }

  const sortedRows = useMemo(() => {
    if (!sortState) return rows;
    const col = columns.find((item) => item.key === sortState.key);
    if (!col?.sortValue) return rows;
    const extract = col.sortValue;
    return [...rows].sort((a, b) =>
      compareSortValues(extract(a), extract(b), sortState.direction),
    );
  }, [columns, rows, sortState]);

  const totalPages = pageSize
    ? Math.max(1, Math.ceil(sortedRows.length / pageSize))
    : 1;
  const safePage = pageSize ? Math.min(internalPage, totalPages - 1) : 0;

  const displayedRows = useMemo(() => {
    if (!pageSize || isExpanded) return sortedRows;
    const start = safePage * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, pageSize, isExpanded, safePage]);

  const rowKeys = useMemo(
    () => sortedRows.map((row) => getRowKey(row)),
    [sortedRows, getRowKey],
  );

  const selectedCount = rowKeys.filter((k) => activeSelectedKeys.has(k)).length;
  const allChecked = rowKeys.length > 0 && selectedCount === rowKeys.length;
  const someChecked = selectedCount > 0 && selectedCount < rowKeys.length;

  const resolvedActionWidth =
    actionColumnWidth ?? (twoRowActions ? "96px" : "48px");

  const gridTemplate = [
    selectable ? "48px" : null,
    ...columns.map((col) => {
      if (col.weight !== undefined) return `minmax(0, ${col.weight}fr)`;
      return col.width ? col.width : "minmax(0, 1fr)";
    }),
    hasRowAction ? resolvedActionWidth : null,
  ]
    .filter(Boolean)
    .join(" ");

  function toggleAll() {
    if (allChecked || someChecked) {
      commitSelection(new Set());
      return;
    }
    commitSelection(new Set(rowKeys));
  }

  function toggleRow(key: string) {
    const next = new Set(activeSelectedKeys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    commitSelection(next);
  }

  function toggleSort(key: K) {
    setSortState((prev) => {
      if (prev?.key === key) {
        return { key, direction: prev.direction === "desc" ? "asc" : "desc" };
      }
      return { key, direction: "desc" };
    });
  }

  const canBuiltInPaginate =
    pageSize !== undefined && sortedRows.length > pageSize;

  const resolvedSummary = useMemo(() => {
    if (footerSummary !== undefined) return footerSummary;
    if (pageSize === undefined) return undefined;
    if (sortedRows.length === 0) return emptySummary;
    const startIdx = isExpanded ? 1 : safePage * pageSize + 1;
    const endIdx = isExpanded
      ? sortedRows.length
      : Math.min(sortedRows.length, (safePage + 1) * pageSize);
    const denominator = totalCount ?? sortedRows.length;
    return `Showing ${startIdx}-${endIdx} of ${denominator}${entityLabel ? ` ${entityLabel}` : ""}`;
  }, [
    footerSummary,
    pageSize,
    sortedRows.length,
    emptySummary,
    isExpanded,
    safePage,
    totalCount,
    entityLabel,
  ]);

  const resolvedShowAllLabel =
    showAllLabel ??
    (canBuiltInPaginate || onShowAll
      ? isExpanded
        ? "Show Less"
        : "Show All"
      : undefined);

  const handleToggleShowAll = canBuiltInPaginate
    ? () => {
        setInternalShowAll((prev) => !prev);
        setInternalPage(0);
      }
    : onShowAll;

  const handlePrevPage = pageSize
    ? () => {
        setInternalShowAll(false);
        setInternalPage((p) => Math.max(0, Math.min(p, totalPages - 1) - 1));
      }
    : onPrevPage;

  const handleNextPage = pageSize
    ? () => {
        setInternalShowAll(false);
        setInternalPage((p) => Math.min(totalPages - 1, p + 1));
      }
    : onNextPage;

  const prevDisabled = pageSize ? isExpanded || safePage <= 0 : false;
  const nextDisabled = pageSize
    ? isExpanded || safePage >= totalPages - 1
    : false;

  return (
    <div
      className={`${styles.frame} ${className}`}
      data-expanded={isExpanded ? "true" : undefined}
      data-fill-height={fillHeight ? "true" : undefined}
    >
      <div className={styles.scrollArea}>
        <div
          role="table"
          className={styles.table}
          aria-label={tableLabel}
          style={{ "--table-cols": gridTemplate } as CSSProperties}
        >
          <div role="rowgroup" className={styles.thead}>
            <div role="row" className={styles.headerRow}>
              {selectable && (
                <div role="columnheader" className={`${styles.th} ${styles.checkCol}`}>
                  <div className={styles.centerCell}>
                    <Checkbox
                      size="sm"
                      checked={allChecked}
                      indeterminate={someChecked}
                      onChange={toggleAll}
                      label={`Select all in ${tableLabel}`}
                    />
                  </div>
                </div>
              )}
              {columns.map((col) => {
                const isSorted = sortState?.key === col.key;
                const isDesc = isSorted && sortState.direction === "desc";
                const ariaSort = isSorted
                  ? sortState.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : col.sortable
                    ? "none"
                    : undefined;

                return (
                  <div
                    key={col.key}
                    role="columnheader"
                    aria-sort={ariaSort}
                    className={styles.th}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        className={`${styles.sortTrigger} type-label-medium-small`}
                        onClick={() => toggleSort(col.key)}
                        aria-label={`Sort ${col.label} ${isDesc ? "ascending" : "descending"}`}
                      >
                        <span>{col.label}</span>
                        <Icon
                          name={isDesc ? "chevron-up" : "chevron-down"}
                          size={12}
                          className={styles.sortChevron}
                        />
                      </button>
                    ) : (
                      <span
                        className={`${styles.headerLabel} type-label-medium-small`}
                      >
                        {col.label}
                      </span>
                    )}
                  </div>
                );
              })}
              {hasRowAction && (
                <div
                  role="columnheader"
                  className={`${styles.th} ${
                    showActionHeaderLabel ? styles.actionHeaderLabeled : styles.actionCol
                  }`}
                >
                  {showActionHeaderLabel ? (
                    <span className={`${styles.headerLabel} type-label-medium-small`}>
                      {actionHeaderLabel}
                    </span>
                  ) : (
                    <span className={styles.visuallyHidden}>{actionHeaderLabel}</span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div role="rowgroup" className={styles.tbody}>
            {displayedRows.map((row) => {
              const key = getRowKey(row);
              const rowLabel = getRowLabel?.(row) ?? key;
              const isChecked = activeSelectedKeys.has(key);

              return (
                <div
                  key={key}
                  role="row"
                  className={styles.bodyRow}
                  data-selected={isChecked ? "true" : undefined}
                  data-clickable={onRowClick ? "true" : undefined}
                  onClick={
                    onRowClick
                      ? (event) => {
                          if (
                            (event.target as HTMLElement).closest(
                              'button, a, input, label, [role="checkbox"]',
                            )
                          ) {
                            return;
                          }
                          onRowClick(row);
                        }
                      : undefined
                  }
                >
                  {selectable && (
                    <div role="cell" className={`${styles.td} ${styles.checkCol}`}>
                      <div className={styles.centerCell}>
                        <Checkbox
                          size="sm"
                          checked={isChecked}
                          onChange={() => toggleRow(key)}
                          label={`Select ${rowLabel}`}
                        />
                      </div>
                    </div>
                  )}
                  {columns.map((col) => (
                    <div key={col.key} role="cell" className={styles.td}>
                      {renderCell(row, col.key)}
                    </div>
                  ))}
                  {hasRowAction && (
                    <div role="cell" className={`${styles.td} ${styles.actionCol}`}>
                      {twoRowActions ? (
                        <div className={styles.actionSplit}>
                          <div className={styles.actionSlot}>
                            {renderRowAction?.(row)}
                          </div>
                          <span className={styles.actionDivider} aria-hidden="true" />
                          <div className={styles.actionSlot}>
                            {renderSecondaryRowAction?.(row)}
                          </div>
                        </div>
                      ) : (
                        <div className={styles.centerCell}>
                          {renderRowAction?.(row)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {(resolvedSummary || onPrevPage || onNextPage || canBuiltInPaginate) && (
        <div className={styles.footer}>
          <div className={`${styles.footerMeta} type-label-medium-small`}>
            {resolvedSummary && <span>{resolvedSummary}</span>}
            {resolvedShowAllLabel && (
              <button
                type="button"
                className={`${styles.showAllBtn} type-label-medium-small`}
                onClick={handleToggleShowAll}
              >
                {resolvedShowAllLabel}
              </button>
            )}
          </div>
          {(canBuiltInPaginate || onPrevPage || onNextPage) && (
            <div className={styles.footerPager}>
              <IconAction
                icon="chevron-left"
                size="lg"
                className={styles.pagerBtn}
                aria-label="Previous page"
                disabled={prevDisabled}
                onClick={handlePrevPage}
              />
              <IconAction
                icon="chevron-right"
                size="lg"
                className={styles.pagerBtn}
                aria-label="Next page"
                disabled={nextDisabled}
                onClick={handleNextPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
