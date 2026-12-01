"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import type { SelectOption } from "@/types/common";
import type {
  EmployeeDirectoryFilter,
  EmployeeStatus,
} from "@/types/employerEmployees";
import {
  ANNUAL_SESSIONS_BOUNDS,
  isEmployeeFilterActive,
} from "@/services/employeesService";
import { Button } from "@/components/ui/Button";
import { DateRangeField } from "@/components/ui/DateRangeField";
import { DropdownMenu, type DropdownOption } from "@/components/ui/DropdownMenu";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { RangeSlider } from "@/components/ui/RangeSlider";
import styles from "./EmployeeFilterModal.module.css";

const EMPLOYMENT_FILTER_OPTIONS = [
  { value: "Full-time", label: "💼 Full-time" },
  { value: "Part-time", label: "🕰️ Part-time" },
  { value: "Contract", label: "📃 Contract" },
  { value: "Content Moderator", label: "💻 Content Moderator" },
] as const;

const STATUS_FILTER_OPTIONS: readonly {
  readonly value: EmployeeStatus;
  readonly label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "paused", label: "Paused" },
  { value: "grace-period", label: "Grace Period" },
  { value: "deactivated", label: "Deactivated" },
];

function toggleValue<T extends string>(
  list: readonly T[],
  value: T,
): readonly T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function areFiltersEqual(
  a: EmployeeDirectoryFilter,
  b: EmployeeDirectoryFilter,
): boolean {
  return (
    a.location === b.location &&
    a.sessionsRange[0] === b.sessionsRange[0] &&
    a.sessionsRange[1] === b.sessionsRange[1] &&
    a.employments.length === b.employments.length &&
    a.employments.every((v, i) => v === b.employments[i]) &&
    a.statuses.length === b.statuses.length &&
    a.statuses.every((v, i) => v === b.statuses[i]) &&
    a.startDateFrom?.getTime() === b.startDateFrom?.getTime() &&
    a.startDateTo?.getTime() === b.startDateTo?.getTime() &&
    a.renewalDateFrom?.getTime() === b.renewalDateFrom?.getTime() &&
    a.renewalDateTo?.getTime() === b.renewalDateTo?.getTime()
  );
}

type Props = {
  open: boolean;
  appliedFilter: EmployeeDirectoryFilter;
  locationOptions: readonly SelectOption[];
  maxSessions?: number;
  onClose: () => void;
  onApply: (next: EmployeeDirectoryFilter) => void;
};

/** Figma Employee Directory Filter modal (node 832:41487) reusing Button pills, RangeSlider, searchable DropdownMenu, and DateRangeField. */
export function EmployeeFilterModal({
  open,
  appliedFilter,
  locationOptions,
  maxSessions = ANNUAL_SESSIONS_BOUNDS[1],
  onClose,
  onApply,
}: Props) {
  const titleId = useId();
  const formId = useId();
  const locationPopoverId = useId();
  const locationAnchorRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [draft, setDraft] = useState<EmployeeDirectoryFilter>(appliedFilter);
  const [locationOpen, setLocationOpen] = useState(false);
  const [popoverRect, setPopoverRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  useEffect(() => {
    if (!locationOpen) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        locationAnchorRef.current?.contains(target)
      ) {
        return;
      }
      setLocationOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setLocationOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [locationOpen]);

  const dropdownLocationOptions = useMemo<readonly DropdownOption[]>(
    () => [
      { value: "", label: "All Locations" },
      ...locationOptions.map((opt) => ({
        value: opt.value,
        label: opt.label,
      })),
    ],
    [locationOptions],
  );

  function toggleLocationMenu() {
    if (locationOpen) {
      setLocationOpen(false);
      return;
    }
    const anchor = locationAnchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    setPopoverRect({
      top: rect.bottom + 6,
      left: rect.left,
      width: rect.width,
    });
    setLocationOpen(true);
  }

  function handleCancel() {
    setLocationOpen(false);
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocationOpen(false);
    onApply(draft);
  }

  const canApply =
    isEmployeeFilterActive(draft, maxSessions) ||
    !areFiltersEqual(draft, appliedFilter);

  return (
    <Modal
      open={open}
      onClose={handleCancel}
      size="md"
      placement="center"
      labelledBy={titleId}
    >
      <ModalTitle titleId={titleId} title="Filter" onClose={handleCancel} />

      <form id={formId} className={styles.body} onSubmit={handleSubmit}>
        <section className={styles.section} aria-label="Employment">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Employment
          </p>
          <div className={styles.pillGroup} role="group" aria-label="Employment">
            {EMPLOYMENT_FILTER_OPTIONS.map((option) => {
              const selected = draft.employments.includes(option.value);
              return (
                <Button
                  key={option.value}
                  type="button"
                  variant="pills"
                  size="sm"
                  state={selected ? "pressed" : undefined}
                  aria-pressed={selected}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      employments: toggleValue(prev.employments, option.value),
                    }))
                  }
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </section>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Annual Sessions">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Annual Sessions
          </p>
          <RangeSlider
            min={0}
            max={maxSessions}
            step={1}
            value={draft.sessionsRange}
            ariaLabel="Annual Sessions"
            onChange={(next) =>
              setDraft((prev) => ({ ...prev, sessionsRange: next }))
            }
          />
        </section>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Location">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Location
          </p>
          <button
            ref={locationAnchorRef}
            type="button"
            role="combobox"
            aria-controls={locationPopoverId}
            aria-expanded={locationOpen}
            aria-haspopup="listbox"
            aria-label="Search Location"
            data-open={locationOpen ? "true" : undefined}
            data-filled={draft.location ? "true" : undefined}
            className={styles.selectBox}
            onClick={toggleLocationMenu}
          >
            <span className={`${styles.selectLabel} type-paragraph-xsmall`}>
              Search Location
            </span>
            <span className={styles.selectRow}>
              <span className={`${styles.selectValue} type-paragraph-medium`}>
                {draft.location || "City, State/Region"}
              </span>
              <Icon
                name={locationOpen ? "chevron-up" : "chevron-down"}
                size={20}
                className={styles.selectChevron}
              />
            </span>
          </button>
        </section>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Status">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Status
          </p>
          <div className={styles.pillGroup} role="group" aria-label="Status">
            {STATUS_FILTER_OPTIONS.map((option) => {
              const selected = draft.statuses.includes(option.value);
              return (
                <Button
                  key={option.value}
                  type="button"
                  variant="pills"
                  size="sm"
                  state={selected ? "pressed" : undefined}
                  aria-pressed={selected}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      statuses: toggleValue(prev.statuses, option.value),
                    }))
                  }
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </section>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Benefit start date">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Benefit start date
          </p>
          <DateRangeField
            fromLabel="From Date"
            toLabel="To Date"
            fromPlaceholder="Jan 01, 2026"
            toPlaceholder="Mar 12, 2026"
            defaultMonthFrom={new Date(2026, 0, 1)}
            defaultMonthTo={new Date(2026, 2, 12)}
            fromDate={draft.startDateFrom}
            toDate={draft.startDateTo}
            onChange={(startDateFrom, startDateTo) =>
              setDraft((prev) => ({ ...prev, startDateFrom, startDateTo }))
            }
          />
        </section>

        <section className={styles.section} aria-label="Benefit renewal date">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Benefit renewal date
          </p>
          <DateRangeField
            fromLabel="From Date"
            toLabel="To Date"
            fromPlaceholder="Jan 01, 2027"
            toPlaceholder="Mar 12, 2027"
            defaultMonthFrom={new Date(2027, 0, 1)}
            defaultMonthTo={new Date(2027, 2, 12)}
            fromDate={draft.renewalDateFrom}
            toDate={draft.renewalDateTo}
            onChange={(renewalDateFrom, renewalDateTo) =>
              setDraft((prev) => ({ ...prev, renewalDateFrom, renewalDateTo }))
            }
          />
        </section>
      </form>

      <ModalAction
        secondaryLabel="Cancel"
        onSecondary={handleCancel}
        primaryLabel="Apply Filter"
        primaryType="submit"
        primaryForm={formId}
        primaryDisabled={!canApply}
      />

      {locationOpen &&
        popoverRect &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={locationPopoverId}
            className={styles.floatingPopover}
            style={{
              top: popoverRect.top,
              left: popoverRect.left,
              width: popoverRect.width,
            }}
          >
            <DropdownMenu
              ariaLabel="Filter by location"
              options={dropdownLocationOptions}
              value={draft.location}
              showSearch
              searchPlaceholder="Search city or state"
              onSelect={(next) => {
                setDraft((prev) => ({ ...prev, location: next }));
                setLocationOpen(false);
              }}
            />
          </div>,
          document.body,
        )}
    </Modal>
  );
}
