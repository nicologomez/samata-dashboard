"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { SelectOption } from "@/types/common";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, type DropdownOption } from "@/components/ui/DropdownMenu";
import { InputField } from "@/components/ui/FormControls";
import styles from "./EmployeeBasicInfoFields.module.css";

type ActivePill = "employment" | "location" | null;

type Props = {
  idPrefix: string;
  heading?: string;
  columns?: 2 | 3;
  autoFocusFirstName?: boolean;
  firstName: string;
  lastName: string;
  email: string;
  employment: string;
  location: string;
  firstNamePlaceholder?: string;
  lastNamePlaceholder?: string;
  emailPlaceholder?: string;
  employmentOptions: readonly SelectOption[];
  locationOptions: readonly SelectOption[];
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onEmploymentChange: (value: string) => void;
  onLocationChange: (value: string) => void;
};

/** Single source of truth for employee Basic Information inputs + Employment Type / Location Pills XS dropdowns. */
export function EmployeeBasicInfoFields({
  idPrefix,
  heading,
  columns = 2,
  autoFocusFirstName = false,
  firstName,
  lastName,
  email,
  employment,
  location,
  firstNamePlaceholder = "Enter First Name",
  lastNamePlaceholder = "Enter Last Name",
  emailPlaceholder = "name@company.com",
  employmentOptions,
  locationOptions,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onEmploymentChange,
  onLocationChange,
}: Props) {
  const employmentWrapRef = useRef<HTMLDivElement>(null);
  const locationWrapRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [activePill, setActivePill] = useState<ActivePill>(null);
  const [popoverRect, setPopoverRect] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!activePill) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        employmentWrapRef.current?.contains(target) ||
        locationWrapRef.current?.contains(target)
      ) {
        return;
      }
      setActivePill(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setActivePill(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [activePill]);

  function togglePill(pill: Exclude<ActivePill, null>, anchor: HTMLElement | null) {
    if (activePill === pill) {
      setActivePill(null);
      return;
    }
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    setPopoverRect({ top: rect.bottom + 6, left: rect.left });
    setActivePill(pill);
  }

  const employmentDropdownOptions = useMemo<readonly DropdownOption[]>(
    () =>
      employmentOptions.map((opt) => ({
        value: opt.value,
        label: opt.label,
        rightIcon: opt.value === employment ? "check" : undefined,
      })),
    [employmentOptions, employment],
  );

  return (
    <div className={styles.sectionGroup}>
      {heading && (
        <h3 className={`${styles.sectionHeading} type-label-medium-medium`}>
          {heading}
        </h3>
      )}

      <div className={styles.formGrid} data-columns={columns}>
        <InputField
          id={`${idPrefix}-first-name`}
          label="First Name"
          placeholder={firstNamePlaceholder}
          required
          autoFocus={autoFocusFirstName}
          value={firstName}
          onChange={(event) => onFirstNameChange(event.target.value)}
        />
        <InputField
          id={`${idPrefix}-last-name`}
          label="Last Name"
          placeholder={lastNamePlaceholder}
          required
          value={lastName}
          onChange={(event) => onLastNameChange(event.target.value)}
        />
        <div className={styles.fullSpan}>
          <InputField
            id={`${idPrefix}-email`}
            label="Email"
            type="email"
            placeholder={emailPlaceholder}
            required
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
          />
        </div>
      </div>

      <div className={styles.pillsRow}>
        <div ref={employmentWrapRef} className={styles.pillAnchor}>
          <Button
            type="button"
            variant="pills"
            size="xs"
            showLeftIcon
            leftIcon="briefcase-01"
            state={activePill === "employment" ? "pressed" : undefined}
            aria-expanded={activePill === "employment"}
            aria-haspopup="listbox"
            onClick={() => togglePill("employment", employmentWrapRef.current)}
          >
            {employment || "Employment Type"}
          </Button>
        </div>

        <div ref={locationWrapRef} className={styles.pillAnchor}>
          <Button
            type="button"
            variant="pills"
            size="xs"
            showLeftIcon
            leftIcon="marker-pin-01"
            state={activePill === "location" ? "pressed" : undefined}
            aria-expanded={activePill === "location"}
            aria-haspopup="listbox"
            onClick={() => togglePill("location", locationWrapRef.current)}
          >
            {location || "Location"}
          </Button>
        </div>
      </div>

      {activePill &&
        popoverRect &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            className={styles.floatingPopover}
            style={{ top: popoverRect.top, left: popoverRect.left }}
          >
            {activePill === "employment" ? (
              <DropdownMenu
                ariaLabel="Employment Type"
                options={employmentDropdownOptions}
                value={employment || undefined}
                className={styles.dropdownPanel}
                onSelect={(next) => {
                  onEmploymentChange(next);
                  setActivePill(null);
                }}
              />
            ) : (
              <DropdownMenu
                ariaLabel="Location"
                options={locationOptions}
                value={location || undefined}
                showSearch
                showSearchLeftIcon
                searchPlaceholder="Search options"
                className={styles.locationPanel}
                onSelect={(next) => {
                  onLocationChange(next);
                  setActivePill(null);
                }}
              />
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
