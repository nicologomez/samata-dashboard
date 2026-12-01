"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { SelectOption } from "@/types/common";
import type { BenefitAccessTiming } from "@/types/employerEmployees";
import { Calendar } from "@/components/ui/Calendar";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { Icon } from "@/components/ui/Icon";
import styles from "./BenefitAccessSelect.module.css";

const START_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

type PopoverMode = "menu" | "calendar" | null;

type Props = {
  options: readonly SelectOption<BenefitAccessTiming>[];
  value: BenefitAccessTiming;
  startDate: Date | null;
  onChange: (timing: BenefitAccessTiming, startDate: Date | null) => void;
};

/** Shared Benefit Access selector (Immediate / Waiting Period / Calendar Start Date) used by AddEmployeeDialog and InviteSummaryModal. */
export function BenefitAccessSelect({
  options,
  value,
  startDate,
  onChange,
}: Props) {
  const popoverId = useId();
  const triggerWrapRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<PopoverMode>(null);
  const [rect, setRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  useEffect(() => {
    if (!mode) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        triggerWrapRef.current?.contains(target)
      ) {
        return;
      }
      setMode(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setMode(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [mode]);

  const label = useMemo(() => {
    if (value === "custom-date" && startDate) {
      return START_DATE_FORMATTER.format(startDate);
    }
    return (
      options.find((opt) => opt.value === value)?.label ??
      "Immediately on activation"
    );
  }, [value, startDate, options]);

  function toggleOpen() {
    if (mode) {
      setMode(null);
      return;
    }
    const anchor = triggerWrapRef.current;
    if (!anchor) return;
    const box = anchor.getBoundingClientRect();
    setRect({
      top: box.bottom + 6,
      left: box.left,
      width: box.width,
    });
    setMode("menu");
  }

  const isOpen = mode !== null;

  return (
    <div className={styles.row}>
      <div className={styles.copy}>
        <p className={`${styles.title} type-paragraph-small`}>Benefit Access</p>
        <p className={`${styles.subtitle} type-paragraph-xsmall`}>
          When benefit access starts
        </p>
      </div>

      <div ref={triggerWrapRef} className={styles.selectWrap}>
        <button
          type="button"
          role="combobox"
          aria-controls={popoverId}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label="When benefit access starts"
          data-open={isOpen ? "true" : undefined}
          data-filled={
            value !== "immediate" || startDate !== null ? "true" : undefined
          }
          className={`${styles.trigger} type-paragraph-small`}
          onClick={toggleOpen}
        >
          <span className={styles.triggerText}>{label}</span>
          <Icon
            name={isOpen ? "chevron-up" : "chevron-down"}
            size={20}
            className={styles.chevron}
          />
        </button>
      </div>

      {isOpen &&
        rect &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            className={styles.popover}
            style={{
              top: rect.top,
              left: rect.left,
              width: mode === "menu" ? rect.width : undefined,
            }}
          >
            {mode === "menu" ? (
              <DropdownMenu
                ariaLabel="When benefit access starts"
                options={options}
                value={value}
                onSelect={(next) => {
                  const timing = next as BenefitAccessTiming;
                  if (timing === "custom-date") {
                    onChange(timing, startDate);
                    setMode("calendar");
                  } else {
                    onChange(timing, null);
                    setMode(null);
                  }
                }}
              />
            ) : (
              <Calendar
                value={startDate}
                initialMonth={startDate ?? new Date(2026, 5, 1)}
                today={new Date(2026, 5, 14)}
                ariaLabel="Select benefit start date"
                onSelect={(date) => {
                  onChange("custom-date", date);
                  setMode(null);
                }}
              />
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
