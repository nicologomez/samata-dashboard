"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar } from "./Calendar";
import { Icon } from "./Icon";
import styles from "./DateRangeField.module.css";

type ActiveCalendar = "from" | "to" | null;

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatShortDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  return `${MONTH_NAMES[date.getMonth()]} ${day}, ${date.getFullYear()}`;
}

type Props = {
  fromDate: Date | null;
  toDate: Date | null;
  onChange: (from: Date | null, to: Date | null) => void;
  fromLabel?: string;
  toLabel?: string;
  fromPlaceholder?: string;
  toPlaceholder?: string;
  defaultMonthFrom?: Date;
  defaultMonthTo?: Date;
  className?: string;
};

/** Shared joined From/To Date input primitive opening portaled Calendar pickers (used in export and filter modals). */
export function DateRangeField({
  fromDate,
  toDate,
  onChange,
  fromLabel = "From Date",
  toLabel = "To Date",
  fromPlaceholder = "Jan 01, 2026",
  toPlaceholder = "Mar 12, 2026",
  defaultMonthFrom = new Date(2026, 0, 1),
  defaultMonthTo = new Date(2026, 2, 12),
  className = "",
}: Props) {
  const calendarPopoverId = useId();
  const fromBtnRef = useRef<HTMLButtonElement>(null);
  const toBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [activeCalendar, setActiveCalendar] = useState<ActiveCalendar>(null);
  const [popoverPos, setPopoverPos] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!activeCalendar) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        fromBtnRef.current?.contains(target) ||
        toBtnRef.current?.contains(target)
      ) {
        return;
      }
      setActiveCalendar(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setActiveCalendar(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [activeCalendar]);

  function toggleCalendar(which: Exclude<ActiveCalendar, null>) {
    if (activeCalendar === which) {
      setActiveCalendar(null);
      return;
    }
    const anchor = which === "from" ? fromBtnRef.current : toBtnRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const top = spaceBelow >= 310 ? rect.bottom + 6 : Math.max(12, rect.top - 306);
    setPopoverPos({ top, left: rect.left });
    setActiveCalendar(which);
  }

  return (
    <div className={`${styles.row} ${className}`}>
      {(
        [
          {
            key: "from" as const,
            label: fromLabel,
            date: fromDate,
            placeholder: fromPlaceholder,
            ref: fromBtnRef,
            edgeClass: styles.boxStart,
          },
          {
            key: "to" as const,
            label: toLabel,
            date: toDate,
            placeholder: toPlaceholder,
            ref: toBtnRef,
            edgeClass: styles.boxEnd,
          },
        ] as const
      ).map((field) => {
        const display = field.date
          ? formatShortDate(field.date)
          : field.placeholder;
        return (
          <button
            key={field.key}
            ref={field.ref}
            type="button"
            className={`${styles.box} ${field.edgeClass}`}
            aria-label={field.label}
            aria-expanded={activeCalendar === field.key}
            aria-controls={calendarPopoverId}
            data-open={activeCalendar === field.key ? "true" : undefined}
            data-filled={field.date ? "true" : undefined}
            onClick={() => toggleCalendar(field.key)}
          >
            <span className={`${styles.label} type-paragraph-xsmall`}>
              {field.label}
            </span>
            <span className={styles.valueRow}>
              <span className={`${styles.value} type-paragraph-medium`}>
                {display}
              </span>
              <Icon name="calendar" size={20} className={styles.icon} />
            </span>
          </button>
        );
      })}

      {activeCalendar &&
        popoverPos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={calendarPopoverId}
            className={styles.popover}
            style={{ top: popoverPos.top, left: popoverPos.left }}
          >
            <Calendar
              value={activeCalendar === "from" ? fromDate : toDate}
              initialMonth={
                activeCalendar === "from"
                  ? (fromDate ?? defaultMonthFrom)
                  : (toDate ?? fromDate ?? defaultMonthTo)
              }
              minDate={
                activeCalendar === "to" ? (fromDate ?? undefined) : undefined
              }
              ariaLabel={
                activeCalendar === "from"
                  ? `Select ${fromLabel}`
                  : `Select ${toLabel}`
              }
              onSelect={(date) => {
                if (activeCalendar === "from") {
                  const nextTo = toDate && date > toDate ? date : toDate;
                  onChange(date, nextTo);
                } else {
                  onChange(fromDate, date);
                }
                setActiveCalendar(null);
              }}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
