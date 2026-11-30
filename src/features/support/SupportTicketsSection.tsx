"use client";

import { useMemo, useState, type FormEvent } from "react";
import { paginateItems } from "@/lib/pagination";
import type {
  SupportTicketRecord,
  TicketPriority,
  TicketStatus,
  TicketTabId,
} from "@/types/employerSupport";
import { Button } from "@/components/ui/Button";
import type { DropdownOption } from "@/components/ui/DropdownMenu";
import { FilterMenu } from "@/components/ui/FilterMenu";
import {
  InsetSelectField,
  InsetTextField,
} from "@/components/ui/FormControls";
import { HorizontalTabs } from "@/components/ui/HorizontalTabs";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { SearchInput } from "@/components/ui/SearchInput";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/patterns/DataTable";
import { useSupportContext } from "./SupportContext";
import styles from "./SupportTicketsSection.module.css";

type ColumnKey = "overview" | "ticket" | "status";
type PriorityFilter = "all" | TicketPriority;

const PAGE_SIZE = 6;

const tabs: readonly { id: TicketTabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "pending", label: "Pending" },
  { id: "resolved", label: "Resolved" },
];

const tabHeadingMap: Record<TicketTabId, string> = {
  all: "All Tickets",
  open: "Open Tickets",
  pending: "Pending Tickets",
  resolved: "Resolved Tickets",
};

const statusPillMap: Record<TicketStatus, { label: string; tone: PillTone }> = {
  open: { label: "Open", tone: "info" },
  pending: { label: "Pending", tone: "warning" },
  resolved: { label: "Resolved", tone: "success" },
};

const priorityPillMap: Record<
  TicketPriority,
  { label: string; tone: PillTone }
> = {
  high: { label: "High", tone: "error" },
  medium: { label: "Medium", tone: "info" },
  low: { label: "Low", tone: "plain" },
};

const priorityFilterOptions: readonly DropdownOption<PriorityFilter>[] = [
  { value: "all", label: "All Priorities" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const columns: readonly DataTableColumn<SupportTicketRecord, ColumnKey>[] = [
  {
    key: "overview",
    label: "Ticket Overview",
    weight: 3.1,
  },
  {
    key: "ticket",
    label: "Ticket",
    width: "150px",
  },
  {
    key: "status",
    label: "Status",
    width: "150px",
  },
];

function renderTicketCell(row: SupportTicketRecord, columnKey: ColumnKey) {
  switch (columnKey) {
    case "overview": {
      const priorityConfig = priorityPillMap[row.priority];
      return (
        <div className={styles.overviewCell}>
          <div className={styles.overviewText}>
            <strong className={`${styles.subject} type-label-medium-medium`}>
              {row.subject}
            </strong>
            <p className={`${styles.reply} type-paragraph-xsmall`}>
              {row.latestReply}
            </p>
          </div>
          <div className={styles.metaRow}>
            <Pill
              variant="display"
              tone={priorityConfig.tone}
              showLeftIcon={false}
              showRightIcon={false}
            >
              {priorityConfig.label}
            </Pill>
            <Pill
              variant="display"
              tone={row.categoryTone}
              showLeftIcon={false}
              showRightIcon={false}
            >
              {row.category}
            </Pill>
            <span className={`${styles.timestamp} type-label-medium-xsmall`}>
              {row.updatedAtLabel}
            </span>
          </div>
        </div>
      );
    }
    case "ticket":
      return (
        <Pill variant="hash" showLeftIcon={false} showRightIcon={false}>
          {row.ticketCode}
        </Pill>
      );
    case "status": {
      const statusConfig = statusPillMap[row.status];
      return (
        <Pill
          variant="display"
          tone={statusConfig.tone}
          showLeftIcon
          showRightIcon={false}
        >
          {statusConfig.label}
        </Pill>
      );
    }
  }
}

type Props = {
  tickets: readonly SupportTicketRecord[];
  totalTickets: number;
};

/** Interactive tabbed Support Tickets table connected to global Support search and ticket submission. */
export function SupportTicketsSection({ tickets, totalTickets }: Props) {
  const { globalQuery, newTicketOpen, setNewTicketOpen } = useSupportContext();
  const [ticketList, setTicketList] =
    useState<readonly SupportTicketRecord[]>(tickets);
  const [activeTab, setActiveTab] = useState<TicketTabId>("all");
  const [localQuery, setLocalQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(0);

  const [draftSubject, setDraftSubject] = useState("");
  const [draftCategory, setDraftCategory] = useState("HRIS Integration");
  const [draftPriority, setDraftPriority] = useState<TicketPriority>("medium");

  const effectiveQuery = (localQuery || globalQuery).trim().toLowerCase();

  const filteredTickets = useMemo(() => {
    return ticketList.filter((item) => {
      if (activeTab !== "all" && item.status !== activeTab) return false;
      if (priorityFilter !== "all" && item.priority !== priorityFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      return (
        item.subject.toLowerCase().includes(effectiveQuery) ||
        item.latestReply.toLowerCase().includes(effectiveQuery) ||
        item.ticketCode.toLowerCase().includes(effectiveQuery) ||
        item.category.toLowerCase().includes(effectiveQuery)
      );
    });
  }, [ticketList, activeTab, priorityFilter, effectiveQuery]);

  const countDenominator =
    activeTab === "all" && priorityFilter === "all" && !effectiveQuery
      ? totalTickets + (ticketList.length - tickets.length)
      : filteredTickets.length;

  const {
    maxPage,
    visibleItems: visibleTickets,
    footerSummary,
  } = useMemo(
    () =>
      paginateItems(filteredTickets, {
        page,
        pageSize: PAGE_SIZE,
        showAll,
        totalCountOverride: countDenominator,
        entityLabel: "Tickets",
        emptyLabel: "No matching support tickets",
      }),
    [filteredTickets, page, showAll, countDenominator],
  );

  function handleCreateTicket(event: FormEvent) {
    event.preventDefault();
    const subject = draftSubject.trim();
    if (!subject) return;
    const nextNum = 41 + (ticketList.length - tickets.length);
    const categoryToneMap: Record<string, PillTone> = {
      "HRIS Integration": "info",
      Billing: "success",
      Security: "warning",
      "Employee Management": "success",
      "Technical Issue": "info",
    };
    const created: SupportTicketRecord = {
      id: `tkt-2026-0${nextNum}`,
      ticketCode: `#TKT-2026-0${nextNum}`,
      subject,
      latestReply:
        "You opened this ticket · Assigned to Helena Ramirez (CSM).",
      priority: draftPriority,
      category: draftCategory,
      categoryTone: categoryToneMap[draftCategory] ?? "info",
      updatedAtLabel: "Just now",
      status: "open",
    };
    setTicketList((prev) => [created, ...prev]);
    setDraftSubject("");
    setActiveTab("all");
    setPage(0);
    setNewTicketOpen(false);
  }

  return (
    <section
      id="support-tickets"
      aria-labelledby="support-tickets-heading"
      className={styles.section}
    >
      <div className={styles.headerBlock}>
        <SectionHeader
          id="support-tickets-heading"
          icon="doc-fill"
          title="Tickets"
        />

        <HorizontalTabs
          tabs={tabs}
          value={activeTab}
          onChange={(id) => {
            setActiveTab(id as TicketTabId);
            setPage(0);
          }}
        />
      </div>

      <div className={styles.ticketsBody}>
        <div className={styles.toolbar}>
          <h3 className="type-heading-h5">{tabHeadingMap[activeTab]}</h3>

          <div className={styles.controls}>
            <SearchInput
              label="Search support tickets"
              placeholder="Search"
              value={localQuery}
              onChange={(event) => {
                setLocalQuery(event.target.value);
                setPage(0);
              }}
              className={styles.searchField}
            />
            <FilterMenu
              ariaLabel="Filter tickets by priority"
              label={
                priorityFilter === "all"
                  ? "Filter"
                  : priorityPillMap[priorityFilter].label
              }
              options={priorityFilterOptions}
              value={priorityFilter}
              onSelect={(next) => {
                setPriorityFilter(next);
                setPage(0);
              }}
            />
            <Button
              variant="primary"
              size="xs"
              showLeftIcon
              leftIcon="plus"
              onClick={() => setNewTicketOpen(!newTicketOpen)}
            >
              New ticket
            </Button>
          </div>
        </div>

        {newTicketOpen && (
          <form onSubmit={handleCreateTicket} className={styles.newTicketBox}>
            <div className={styles.newTicketHeader}>
              <strong className="type-label-medium-medium">
                Submit New Support Ticket
              </strong>
              <RoundedRectangleButton
                icon="close"
                size="sm"
                state="transparent"
                aria-label="Close new ticket form"
                onClick={() => setNewTicketOpen(false)}
              />
            </div>
            <div className={styles.newTicketFields}>
              <InsetTextField
                id="support-ticket-subject"
                label="Issue or Question"
                size="small"
                required
                placeholder="Describe your issue or question..."
                value={draftSubject}
                onChange={(event) => setDraftSubject(event.target.value)}
                className={styles.ticketSubjectField}
              />
              <InsetSelectField
                id="support-ticket-category"
                label="Category"
                size="small"
                value={draftCategory}
                options={[
                  "HRIS Integration",
                  "Billing",
                  "Security",
                  "Employee Management",
                  "Technical Issue",
                ]}
                onChange={(event) => setDraftCategory(event.target.value)}
                className={styles.ticketMetaSelect}
              />
              <InsetSelectField
                id="support-ticket-priority"
                label="Priority"
                size="small"
                value={draftPriority}
                options={[
                  { value: "high", label: "High" },
                  { value: "medium", label: "Medium" },
                  { value: "low", label: "Low" },
                ]}
                onChange={(event) =>
                  setDraftPriority(event.target.value as TicketPriority)
                }
                className={styles.ticketMetaSelect}
              />
              <Button type="submit" variant="primary" size="xs">
                Submit Ticket
              </Button>
            </div>
          </form>
        )}

        <DataTable
          tableLabel="Support tickets"
          columns={columns}
          rows={visibleTickets}
          getRowKey={(row) => row.id}
          getRowLabel={(row) => row.ticketCode}
          renderCell={renderTicketCell}
          selectable={false}
          hasRowAction={false}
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
    </section>
  );
}
