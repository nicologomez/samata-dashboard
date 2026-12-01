"use client";

import { useMemo, useState } from "react";
import { RoundedRectangleButton } from "./RoundedRectangleButton";
import styles from "./Calendar.module.css";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const MONTH_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

type CalendarCell = {
  readonly date: Date;
  readonly day: number;
  readonly inMonth: boolean;
  readonly key: string;
};

type Props = {
  value?: Date | null;
  onSelect?: (date: Date) => void;
  initialMonth?: Date;
  today?: Date;
  minDate?: Date;
  ariaLabel?: string;
  className?: string;
};

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function buildMonthGrid(year: number, month: number): readonly CalendarCell[] {
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;

  const cells: CalendarCell[] = [];
  for (let idx = 0; idx < totalCells; idx += 1) {
    const dayOffset = idx - startWeekday + 1;
    const cellDate = new Date(year, month, dayOffset);
    cells.push({
      date: cellDate,
      day: cellDate.getDate(),
      inMonth: cellDate.getMonth() === month,
      key: `${cellDate.getFullYear()}-${cellDate.getMonth()}-${cellDate.getDate()}`,
    });
  }
  return cells;
}

/** Figma Calendar Module (node 2107:37507) with month navigation, today indicator dot, and single-date selection. */
export function Calendar({
  value = null,
  onSelect,
  initialMonth,
  today,
  minDate,
  ariaLabel = "Calendar",
  className = "",
}: Props) {
  const anchor = value ?? initialMonth ?? today ?? new Date();
  const [viewMonth, setViewMonth] = useState(
    () => new Date(anchor.getFullYear(), anchor.getMonth(), 1),
  );

  const resolvedToday = useMemo(() => startOfDay(today ?? new Date()), [today]);
  const resolvedMinDate = useMemo(
    () => (minDate ? startOfDay(minDate) : null),
    [minDate],
  );

  const cells = useMemo(
    () => buildMonthGrid(viewMonth.getFullYear(), viewMonth.getMonth()),
    [viewMonth],
  );

  function goPrevMonth() {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  }

  function goNextMonth() {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  }

  return (
    <div
      className={`${styles.calendar} ${className}`}
      role="region"
      aria-label={ariaLabel}
    >
      <div className={styles.header}>
        <RoundedRectangleButton
          icon="chevron-left"
          size="sm"
          state="transparent"
          aria-label="Previous month"
          onClick={goPrevMonth}
        />
        <span className={`${styles.monthLabel} type-label-medium-large`}>
          {MONTH_FORMATTER.format(viewMonth)}
        </span>
        <RoundedRectangleButton
          icon="chevron-right"
          size="sm"
          state="transparent"
          aria-label="Next month"
          onClick={goNextMonth}
        />
      </div>

      <div className={styles.grid} role="grid" aria-label={MONTH_FORMATTER.format(viewMonth)}>
        <div className={styles.weekdays} role="row">
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              role="columnheader"
              className={`${styles.weekday} type-label-medium-small`}
            >
              {day}
            </span>
          ))}
        </div>

        <div className={styles.days}>
          {cells.map((cell) => {
            const selected = value ? isSameDay(cell.date, value) : false;
            const isToday = isSameDay(cell.date, resolvedToday);
            const disabled = Boolean(
              resolvedMinDate && startOfDay(cell.date) < resolvedMinDate,
            );

            return (
              <button
                key={cell.key}
                type="button"
                role="gridcell"
                aria-selected={selected}
                aria-current={isToday ? "date" : undefined}
                disabled={disabled}
                data-outside={!cell.inMonth ? "true" : undefined}
                data-selected={selected ? "true" : undefined}
                data-today={isToday ? "true" : undefined}
                className={styles.cell}
                onClick={() => {
                  if (disabled) return;
                  if (!cell.inMonth) {
                    setViewMonth(
                      new Date(cell.date.getFullYear(), cell.date.getMonth(), 1),
                    );
                  }
                  onSelect?.(cell.date);
                }}
              >
                <span className={`${styles.dayPill} type-paragraph-xsmall`}>
                  {cell.day}
                </span>
                {isToday && <span className={styles.todayDot} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
