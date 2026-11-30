"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import Image from "next/image";
import type { AsyncState } from "@/types/asyncState";
import { Button } from "@/components/ui/Button";
import { InputField, SelectField } from "@/components/ui/FormControls";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { Switcher, type SwitcherOption } from "@/components/ui/Switcher";
import styles from "./AddEmployeeDialog.module.css";

type AddEmployeeMode = "individual" | "bulk";

const MODE_OPTIONS: readonly SwitcherOption<AddEmployeeMode>[] = [
  { value: "individual", label: "Individual" },
  { value: "bulk", label: "Bulk" },
];

const EMPLOYMENT_OPTIONS = ["Full-time", "Part-time", "Contract"] as const;

type Props = { open: boolean; onClose: () => void };

/** Figma Add Employees Modal (nodes 646:2494 Individual & 646:2716 Bulk) built with ModalTitle & ModalAction primitives. */
export function AddEmployeeDialog({ open, onClose }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<AddEmployeeMode>("individual");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [employment, setEmployment] = useState<string>("Full-time");
  const [location, setLocation] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState<AsyncState>({ status: "idle" });

  function resetAndClose() {
    setResult({ status: "idle" });
    setSelectedFile(null);
    setDragActive(false);
    onClose();
  }

  function handleModeChange(nextMode: AddEmployeeMode) {
    setMode(nextMode);
    setResult({ status: "idle" });
  }

  function handleIndividualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) return;
    setResult({
      status: "success",
      message: `Demo invitation prepared for ${firstName.trim()} ${lastName.trim()} (${email.trim()}). No email was sent.`,
    });
  }

  function handleBulkContinue() {
    if (!selectedFile) return;
    setResult({
      status: "success",
      message: `Validated "${selectedFile.name}" for TrilumenAI roster demo. No records were modified on disk.`,
    });
  }

  function acceptFile(file: File | undefined) {
    if (!file) return;
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setResult({
        status: "error",
        message: `"${file.name}" exceeds the 10 MB limit.`,
      });
      return;
    }
    setSelectedFile(file);
    setResult({ status: "idle" });
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    acceptFile(event.dataTransfer.files[0]);
  }

  function handleDownloadTemplate() {
    const csv = [
      "first_name,last_name,company_email,employment_type,location",
      "Isabela,Castillo,isabela@trilumenai.com,Full-time,San Francisco CA",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "samata-employees-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const isIndividualValid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.trim().length > 0;

  const canContinue =
    mode === "individual" ? isIndividualValid : selectedFile !== null;

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      labelledBy="add-employee-modal-title"
      placement="center"
      size="md"
    >
      <ModalTitle
        title="Add Employee"
        titleId="add-employee-modal-title"
        onClose={resetAndClose}
        closeAriaLabel="Close add employee modal"
      />

      <div className={styles.body}>
        <div className={styles.switcherRow}>
          <Switcher
            variant="sm"
            options={MODE_OPTIONS}
            value={mode}
            onChange={handleModeChange}
            ariaLabel="Add employee method"
          />
        </div>

        {mode === "individual" ? (
          <form
            id="add-employee-form"
            onSubmit={handleIndividualSubmit}
            className={styles.formGrid}
          >
            <InputField
              id="employee-first-name"
              label="First Name"
              placeholder="First name"
              required
              autoFocus
              value={firstName}
              onChange={(event) => {
                setFirstName(event.target.value);
                setResult({ status: "idle" });
              }}
            />
            <InputField
              id="employee-last-name"
              label="Last Name"
              placeholder="Last name"
              required
              value={lastName}
              onChange={(event) => {
                setLastName(event.target.value);
                setResult({ status: "idle" });
              }}
            />
            <div className={styles.fullSpan}>
              <InputField
                id="employee-company-email"
                label="Company Email"
                type="email"
                placeholder="name@trilumenai.com"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setResult({ status: "idle" });
                }}
              />
            </div>
            <SelectField
              id="employee-employment-type"
              label="Employment Type"
              value={employment}
              options={[...EMPLOYMENT_OPTIONS]}
              onValueChange={(nextValue) => {
                setEmployment(nextValue);
                setResult({ status: "idle" });
              }}
            />
            <InputField
              id="employee-location"
              label="Location"
              placeholder="San Francisco, CA"
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                setResult({ status: "idle" });
              }}
            />
          </form>
        ) : (
          <div className={styles.bulkStack}>
            <div
              className={styles.dropzone}
              data-drag={dragActive ? "true" : undefined}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              <Icon name="file-06" size={46} className={styles.uploadIcon} />
              <div className={styles.dropzoneText}>
                <h3 className="type-heading-h6">
                  Choose files or drag &amp; drop it here
                </h3>
                <p className={`${styles.dropzoneMeta} type-paragraph-small`}>
                  XLSX, XLSM, CSV &bull; up to 10 MB
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xlsm,.csv"
                className={styles.hiddenInput}
                aria-label="Choose employee roster file"
                onChange={(event) => acceptFile(event.target.files?.[0])}
              />

              {selectedFile ? (
                <div className={styles.selectedFile}>
                  <Pill variant="display" tone="success" showLeftIcon>
                    {selectedFile.name}
                  </Pill>
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Replace
                  </Button>
                </div>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Browse File
                </Button>
              )}
            </div>

            <div className={styles.disclaimer}>
              <Image
                src="/icons/info.svg"
                alt=""
                width={16}
                height={16}
                aria-hidden="true"
                className={styles.infoIcon}
              />
              <p className="type-paragraph-xsmall">
                Data is protected by strict{" "}
                <button
                  type="button"
                  className={styles.inlineLink}
                  onClick={() =>
                    setResult({
                      status: "success",
                      message:
                        "Uploads are encrypted in transit and validated under HIPAA & SOC 2 Type II controls.",
                    })
                  }
                >
                  privacy safeguards
                </button>
                . Required fields are first name, last name, company email,
                employment type, and location or you can{" "}
                <button
                  type="button"
                  className={styles.inlineLink}
                  onClick={handleDownloadTemplate}
                >
                  download our template
                </button>
                .
              </p>
            </div>
          </div>
        )}

        {(result.status === "success" || result.status === "error") && (
          <p
            role="status"
            data-tone={result.status}
            className={`${styles.feedback} type-paragraph-xsmall`}
          >
            {result.message}
          </p>
        )}
      </div>

      <ModalAction
        secondaryLabel="Cancel"
        onSecondary={resetAndClose}
        primaryLabel="Continue"
        primaryType={mode === "individual" ? "submit" : "button"}
        primaryForm={mode === "individual" ? "add-employee-form" : undefined}
        primaryDisabled={!canContinue}
        onPrimary={mode === "bulk" ? handleBulkContinue : undefined}
      />
    </Modal>
  );
}
