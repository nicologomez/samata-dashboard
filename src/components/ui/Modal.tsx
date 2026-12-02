"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import { RoundedRectangleButton } from "./RoundedRectangleButton";
import styles from "./Modal.module.css";

export type ModalPlacement =
  | "center"
  | "sidebar-adjacent"
  | "right-sheet"
  | "search-sheet";
export type ModalSize = "sm" | "md" | "lg" | "sheet" | "full";
export type ModalBackdrop = "dim" | "transparent";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  closeOnEscape?: boolean;
  labelledBy?: string;
  ariaLabel?: string;
  placement?: ModalPlacement;
  size?: ModalSize;
  backdrop?: ModalBackdrop;
  className?: string;
  children: ReactNode;
};

/** Canonical accessible modal / overlay surface primitive (nodes 1358:27560, 646:2494, 684:10185, 2087:160484). */
export function Modal({
  open,
  onClose,
  closeOnEscape = true,
  labelledBy,
  ariaLabel,
  placement = "center",
  size = "md",
  backdrop = placement === "sidebar-adjacent" ? "transparent" : "dim",
  className = "",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open || !closeOnEscape) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeOnEscape, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={styles.overlay}
      data-placement={placement}
      data-backdrop={backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal={backdrop === "dim" ? true : undefined}
        aria-labelledby={labelledBy}
        aria-label={ariaLabel}
        data-size={size}
        data-placement={placement}
        className={`${styles.surface} ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

export type ModalTitleProps = {
  title: string;
  titleId?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  backAriaLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  showMoreButton?: boolean;
  moreAriaLabel?: string;
  renderMoreMenu?: (closeMenu: () => void) => ReactNode;
  showCloseButton?: boolean;
  onClose?: () => void;
  closeAriaLabel?: string;
  className?: string;
};

/** Figma Modal-Title bar (node 644:2673 inside 1358:27560) with optional back arrow, secondary action pill, more dropdown, and close button. */
export function ModalTitle({
  title,
  titleId,
  showBackButton = false,
  onBack,
  backAriaLabel = "Go back",
  actionLabel,
  onAction,
  actionDisabled = false,
  showMoreButton = false,
  moreAriaLabel = "More options",
  renderMoreMenu,
  showCloseButton = true,
  onClose,
  closeAriaLabel = "Close dialog",
  className = "",
}: ModalTitleProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [moreOpen]);

  return (
    <div className={`${styles.modalTitle} ${className}`}>
      <div className={styles.titleLeft}>
        {showBackButton && onBack && (
          <RoundedRectangleButton
            icon="chevron-left"
            size="md"
            state="transparent"
            aria-label={backAriaLabel}
            onClick={onBack}
          />
        )}
        <h2 id={titleId} className={`${styles.heading} type-heading-h7`}>
          {title}
        </h2>
      </div>

      <div className={styles.titleRight}>
        {actionLabel && onAction && (
          <Button
            variant="secondary"
            size="xs"
            disabled={actionDisabled}
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        )}

        {showMoreButton && (
          <div ref={moreRef} className={styles.moreAnchor}>
            <RoundedRectangleButton
              icon="dots-horizontal"
              size="md"
              state="transparent"
              aria-label={moreAriaLabel}
              aria-expanded={renderMoreMenu ? moreOpen : undefined}
              aria-haspopup={renderMoreMenu ? "menu" : undefined}
              onClick={() => setMoreOpen((prev) => !prev)}
            />
            {moreOpen && renderMoreMenu && (
              <div className={styles.morePopover}>
                {renderMoreMenu(() => setMoreOpen(false))}
              </div>
            )}
          </div>
        )}

        {showCloseButton && onClose && (
          <RoundedRectangleButton
            icon="close"
            size="md"
            state="transparent"
            aria-label={closeAriaLabel}
            onClick={onClose}
          />
        )}
      </div>
    </div>
  );
}

export type ModalActionProps = {
  secondaryLabel?: string;
  onSecondary?: () => void;
  primaryLabel?: string;
  onPrimary?: () => void;
  primaryType?: "button" | "submit";
  primaryForm?: string;
  primaryDisabled?: boolean;
  showSecondary?: boolean;
  showPrimary?: boolean;
  className?: string;
};

/** Figma Modal-Action footer bar (node 644:2693 inside 1358:27560) with aligned Cancel / Continue action buttons. */
export function ModalAction({
  secondaryLabel = "Cancel",
  onSecondary,
  primaryLabel = "Continue",
  onPrimary,
  primaryType = "button",
  primaryForm,
  primaryDisabled = false,
  showSecondary = true,
  showPrimary = true,
  className = "",
}: ModalActionProps) {
  return (
    <div className={`${styles.modalAction} ${className}`}>
      {showSecondary && onSecondary && (
        <Button variant="secondary" size="sm" onClick={onSecondary}>
          {secondaryLabel}
        </Button>
      )}
      {showPrimary && (
        <Button
          type={primaryType}
          form={primaryForm}
          variant="primary"
          size="sm"
          disabled={primaryDisabled}
          onClick={onPrimary}
        >
          {primaryLabel}
        </Button>
      )}
    </div>
  );
}
