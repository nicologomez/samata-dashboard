export type PaginationResult<T> = {
  readonly maxPage: number;
  readonly safePage: number;
  readonly visibleItems: readonly T[];
  readonly footerSummary: string;
};

/** Computes bounded page slice and standard table footer summary ("Showing X-Y of N ..."). */
export function paginateItems<T>(
  items: readonly T[],
  {
    page,
    pageSize,
    showAll,
    totalCountOverride,
    entityLabel,
    emptyLabel,
  }: {
    page: number;
    pageSize: number;
    showAll: boolean;
    totalCountOverride?: number;
    entityLabel: string;
    emptyLabel: string;
  },
): PaginationResult<T> {
  const maxPage = Math.max(0, Math.ceil(items.length / pageSize) - 1);
  const safePage = Math.min(page, maxPage);
  const visibleItems = showAll
    ? items
    : items.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const start =
    showAll || visibleItems.length === 0 ? 1 : safePage * pageSize + 1;
  const end = showAll
    ? visibleItems.length
    : safePage * pageSize + visibleItems.length;
  const total = totalCountOverride ?? items.length;

  const footerSummary =
    visibleItems.length === 0
      ? emptyLabel
      : `Showing ${start}-${end} of ${total} ${entityLabel}`;

  return { maxPage, safePage, visibleItems, footerSummary };
}
