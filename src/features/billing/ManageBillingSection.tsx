"use client";

import { useMemo, useState } from "react";
import { downloadCsv } from "@/lib/exportCsv";
import { paginateItems } from "@/lib/pagination";
import type {
  BillingTabId,
  ContractTermsSummary,
  InvoiceRecord,
  InvoiceStatus,
  PaymentMethodSummary,
} from "@/types/employerBilling";
import { Button } from "@/components/ui/Button";
import type { DropdownOption } from "@/components/ui/DropdownMenu";
import { FilterMenu } from "@/components/ui/FilterMenu";
import { HorizontalTabs } from "@/components/ui/HorizontalTabs";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { SearchInput } from "@/components/ui/SearchInput";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/patterns/DataTable";
import {
  BillingContractPanel,
  BillingPaymentPanel,
} from "./BillingSecondaryTabs";
import styles from "./ManageBillingSection.module.css";

type ColumnKey =
  | "invoiceNumber"
  | "period"
  | "seats"
  | "amount"
  | "status"
  | "date";

type StatusFilter = "all" | InvoiceStatus;

const PAGE_SIZE = 10;

const tabs: readonly { id: BillingTabId; label: string }[] = [
  { id: "invoices", label: "Invoices" },
  { id: "payment-method", label: "Payment Method" },
  { id: "contract", label: "Contract" },
];

const statusPillMap: Record<
  InvoiceStatus,
  { label: string; tone: PillTone }
> = {
  ongoing: { label: "Ongoing", tone: "info" },
  paid: { label: "Paid", tone: "success" },
  overdue: { label: "Overdue", tone: "error" },
};

const statusFilterOptions: readonly DropdownOption<StatusFilter>[] = [
  { value: "all", label: "All Invoices" },
  { value: "ongoing", label: "Ongoing" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
];

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

const columns: readonly DataTableColumn<InvoiceRecord, ColumnKey>[] = [
  {
    key: "invoiceNumber",
    label: "Invoice",
    weight: 1.05,
    sortable: true,
    sortValue: (row) => row.invoiceNumber,
  },
  {
    key: "period",
    label: "Period",
    weight: 1.05,
    sortable: true,
    sortValue: (row) => Date.parse(row.date),
  },
  {
    key: "seats",
    label: "Seats",
    weight: 0.9,
    sortable: true,
    sortValue: (row) => row.seats,
  },
  {
    key: "amount",
    label: "Amount",
    weight: 0.95,
    sortable: true,
    sortValue: (row) => row.amount,
  },
  {
    key: "status",
    label: "Status",
    width: "140px",
    sortable: true,
    sortValue: (row) => statusPillMap[row.status].label,
  },
  {
    key: "date",
    label: "Date",
    weight: 1,
    sortable: true,
    sortValue: (row) => Date.parse(row.date),
  },
];

function renderInvoiceCell(row: InvoiceRecord, columnKey: ColumnKey) {
  switch (columnKey) {
    case "invoiceNumber":
      return (
        <span className={`${styles.strongCell} type-label-medium-medium`}>
          {row.invoiceNumber}
        </span>
      );
    case "period":
      return <span className="type-paragraph-small">{row.period}</span>;
    case "seats":
      return (
        <span className={`${styles.numeric} type-paragraph-small`}>
          {row.seats}
        </span>
      );
    case "amount":
      return (
        <span className={`${styles.strongCell} ${styles.numeric} type-label-medium-medium`}>
          {formatCurrency(row.amount)}
        </span>
      );
    case "status": {
      const config = statusPillMap[row.status];
      return (
        <Pill
          variant="display"
          tone={config.tone}
          showLeftIcon
          showRightIcon={false}
        >
          {config.label}
        </Pill>
      );
    }
    case "date":
      return <span className="type-paragraph-small">{row.date}</span>;
  }
}

type Props = {
  invoices: readonly InvoiceRecord[];
  totalInvoices: number;
  paymentMethod: PaymentMethodSummary;
  contractTerms: ContractTermsSummary;
};

/** Full-width tabbed Manage Billing & Contract band housing Invoice History and contract/payment settings. */
export function ManageBillingSection({
  invoices,
  totalInvoices,
  paymentMethod,
  contractTerms,
}: Props) {
  const [activeTab, setActiveTab] = useState<BillingTabId>("invoices");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(0);

  const filteredInvoices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.period.toLowerCase().includes(q) ||
        inv.date.toLowerCase().includes(q)
      );
    });
  }, [invoices, query, statusFilter]);

  const totalCount =
    query.trim() || statusFilter !== "all"
      ? filteredInvoices.length
      : totalInvoices;

  const {
    maxPage,
    visibleItems: visibleInvoices,
    footerSummary,
  } = useMemo(
    () =>
      paginateItems(filteredInvoices, {
        page,
        pageSize: PAGE_SIZE,
        showAll,
        totalCountOverride: totalCount,
        entityLabel: "Invoices History",
        emptyLabel: "No matching invoices",
      }),
    [filteredInvoices, page, showAll, totalCount],
  );

  function exportCsv(rows: readonly InvoiceRecord[]) {
    downloadCsv(
      "samata-invoices.csv",
      "Invoice,Period,Seats,Amount,Status,Date",
      rows.map(
        (r) =>
          `${r.invoiceNumber},"${r.period}",${r.seats},${r.amount},${statusPillMap[r.status].label},"${r.date}"`,
      ),
    );
  }

  return (
    <section
      id="manage-billing"
      aria-labelledby="manage-billing-heading"
      className={styles.section}
    >
      <div className={styles.headerBlock}>
        <SectionHeader
          id="manage-billing-heading"
          icon="doc-fill"
          title="Manage Billing & Contract"
        />

        <HorizontalTabs
          tabs={tabs}
          value={activeTab}
          onChange={(id) => setActiveTab(id as BillingTabId)}
        />
      </div>

      {activeTab === "invoices" && (
        <div className={styles.invoicesWrap}>
          <div className={styles.toolbar}>
            <h3 className="type-heading-h5">Invoice History</h3>

            <div className={styles.controls}>
              <SearchInput
                label="Search invoices"
                placeholder="Search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(0);
                }}
                className={styles.searchField}
              />
              <FilterMenu
                ariaLabel="Filter invoices by status"
                label={
                  statusFilter === "all"
                    ? "Filter"
                    : statusPillMap[statusFilter].label
                }
                options={statusFilterOptions}
                value={statusFilter}
                onSelect={(next) => {
                  setStatusFilter(next);
                  setPage(0);
                }}
              />
              <Button
                variant="primary"
                size="xs"
                showLeftIcon
                leftIcon="download-01"
                onClick={() => exportCsv(filteredInvoices)}
              >
                Export CSV
              </Button>
            </div>
          </div>

          <DataTable
            tableLabel="Invoice history"
            columns={columns}
            rows={visibleInvoices}
            getRowKey={(row) => row.id}
            getRowLabel={(row) => row.invoiceNumber}
            renderCell={renderInvoiceCell}
            selectable
            hasRowAction
            twoRowActions
            showActionHeaderLabel
            actionHeaderLabel="Actions"
            renderRowAction={(row) => (
              <Button
                variant="basic"
                state="transparent"
                size="sm"
                mode="icon"
                leftIcon="download-01"
                aria-label={`Download ${row.invoiceNumber}`}
                onClick={() => exportCsv([row])}
              />
            )}
            renderSecondaryRowAction={(row) => (
              <Button
                variant="basic"
                state="transparent"
                size="sm"
                mode="icon"
                leftIcon="three-dot"
                aria-label={`More actions for ${row.invoiceNumber}`}
              />
            )}
            footerSummary={footerSummary}
            showAllLabel={showAll ? "Show Page" : "Show All"}
            onShowAll={() => setShowAll((prev) => !prev)}
            onPrevPage={() => {
              setShowAll(false);
              setPage((prev) => Math.max(0, prev - 1));
            }}
            onNextPage={() => {
              setShowAll(false);
              setPage((prev) => Math.min(maxPage, prev + 1));
            }}
          />
        </div>
      )}

      {activeTab === "payment-method" && (
        <BillingPaymentPanel paymentMethod={paymentMethod} />
      )}

      {activeTab === "contract" && (
        <BillingContractPanel contractTerms={contractTerms} />
      )}
    </section>
  );
}
