"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent,
} from "react";
import { InputField } from "@/components/ui/InputField";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import type { AgreementSignatureMode } from "@/types/signup";
import styles from "./SignEmployerAgreementModal.module.css";

type InkTone = "black" | "blue" | "red";

const INK_CSS_VAR: Record<InkTone, string> = {
  black: "--text-primary",
  blue: "--color-blue-600",
  red: "--color-error-600",
};

function resolveCssColor(tone: InkTone): string {
  if (typeof window === "undefined") return "CanvasText";
  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(INK_CSS_VAR[tone])
    .trim();
  return value || "CanvasText";
}

function renderTextToSignatureDataUrl(
  text: string,
  tone: InkTone,
): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 440;
  canvas.height = 120;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = resolveCssColor(tone);
  ctx.font = 'italic 36px "Besley", Georgia, serif';
  ctx.textBaseline = "middle";
  ctx.fillText(text.trim(), 16, 62);
  return canvas.toDataURL("image/png");
}

type Props = {
  open: boolean;
  signerName: string;
  defaultSigner: string;
  onClose: () => void;
  onAccept: (signatureDataUrl: string) => void;
};

/** Electronic signature capture modal supporting Draw, Type, Upload, and My Signature modes. */
export function SignatureCaptureModal({
  open,
  signerName,
  defaultSigner,
  onClose,
  onAccept,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const [sigTab, setSigTab] = useState<AgreementSignatureMode>("draw");
  const [inkTone, setInkTone] = useState<InkTone>("black");
  const [hasDrawnStroke, setHasDrawnStroke] = useState(false);
  const [typedSignature, setTypedSignature] = useState(defaultSigner);
  const [uploadedDataUrl, setUploadedDataUrl] = useState("");

  useEffect(() => {
    if (!open || sigTab !== "draw" || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(320, Math.round(rect.width));
    canvas.height = Math.max(120, Math.round(rect.height));
  }, [open, sigTab]);

  function handleClearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnStroke(false);
  }

  function getCanvasCoords(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    const { x, y } = getCanvasCoords(event);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = resolveCssColor(inkTone);
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCanvasCoords(event);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawnStroke(true);
  }

  function handlePointerUp(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    canvasRef.current?.releasePointerCapture(event.pointerId);
  }

  function handleUploadSignature(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function canAcceptSignature(): boolean {
    if (sigTab === "draw") return hasDrawnStroke;
    if (sigTab === "type") return typedSignature.trim().length > 0;
    if (sigTab === "upload") return uploadedDataUrl.length > 0;
    return true;
  }

  function handleAcceptSignature() {
    let url = "";
    if (sigTab === "draw" && canvasRef.current && hasDrawnStroke) {
      url = canvasRef.current.toDataURL("image/png");
    } else if (sigTab === "type" && typedSignature.trim()) {
      url = renderTextToSignatureDataUrl(typedSignature, inkTone);
    } else if (sigTab === "upload" && uploadedDataUrl) {
      url = uploadedDataUrl;
    } else {
      url = renderTextToSignatureDataUrl(signerName || defaultSigner, inkTone);
    }

    if (!url) return;
    onAccept(url);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      labelledBy="signature-capture-title"
    >
      <ModalTitle
        title="Signature"
        titleId="signature-capture-title"
        onClose={onClose}
        closeAriaLabel="Close signature modal"
      />

      <div className={styles.sigBody}>
        <div
          className={styles.sigTabRow}
          role="tablist"
          aria-label="Signature input mode"
        >
          {(
            [
              { id: "draw", label: "Draw" },
              { id: "type", label: "Type" },
              { id: "upload", label: "Upload" },
              { id: "saved", label: "My Signature" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={sigTab === tab.id}
              data-active={sigTab === tab.id ? "true" : "false"}
              className={`${styles.sigTabBtn} type-label-medium-medium`}
              onClick={() => setSigTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={styles.sigControlsBar}>
          {sigTab === "draw" ? (
            <button
              type="button"
              className={`${styles.clearBtn} type-label-medium-small`}
              onClick={handleClearCanvas}
            >
              Clear
            </button>
          ) : (
            <span />
          )}

          <div
            className={styles.colorSwatches}
            role="radiogroup"
            aria-label="Signature ink color"
          >
            {(["black", "blue", "red"] as const).map((tone) => (
              <button
                key={tone}
                type="button"
                role="radio"
                aria-checked={inkTone === tone}
                aria-label={`Ink ${tone}`}
                data-ink={tone}
                data-selected={inkTone === tone ? "true" : "false"}
                className={styles.colorSwatch}
                onClick={() => setInkTone(tone)}
              />
            ))}
          </div>
        </div>

        {sigTab === "draw" && (
          <div className={styles.drawPadWrap}>
            <canvas
              ref={canvasRef}
              className={styles.drawCanvas}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            />
          </div>
        )}

        {sigTab === "type" && (
          <div className={styles.typePreviewCard}>
            <InputField
              id="typed-signature-input"
              label="Type your signature"
              value={typedSignature}
              onChange={(e) => setTypedSignature(e.target.value)}
            />
            <span
              className={`${styles.typedSignature} type-heading-alt-medium-h5`}
            >
              {typedSignature || defaultSigner}
            </span>
          </div>
        )}

        {sigTab === "upload" && (
          <div className={styles.typePreviewCard}>
            <label className={styles.sigUploadLabel}>
              <input
                type="file"
                accept="image/*"
                className={styles.hiddenFileInput}
                onChange={handleUploadSignature}
              />
              <span className="type-label-medium-medium">
                Choose signature image (PNG, JPG, SVG)
              </span>
            </label>
            {uploadedDataUrl && (
              <Image
                src={uploadedDataUrl}
                alt="Uploaded signature preview"
                width={180}
                height={56}
                unoptimized
                className={styles.signaturePreviewImg}
              />
            )}
          </div>
        )}

        {sigTab === "saved" && (
          <div className={styles.savedSigCard}>
            <span
              className={`${styles.typedSignature} type-heading-alt-medium-h4`}
            >
              {signerName.trim() || defaultSigner}
            </span>
          </div>
        )}

        <p className={`${styles.sigLegalCopy} type-paragraph-xsmall`}>
          By electronically signing this document, I agree that my signature and
          initials are the equivalent of my handwritten signature and are
          considered originals on all documents, including legally binding
          contracts.
        </p>
      </div>

      <ModalAction
        secondaryLabel="Cancel"
        onSecondary={onClose}
        primaryLabel="Accept and sign"
        primaryDisabled={!canAcceptSignature()}
        onPrimary={handleAcceptSignature}
      />
    </Modal>
  );
}
