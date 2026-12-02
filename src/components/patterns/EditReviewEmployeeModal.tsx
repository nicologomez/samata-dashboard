"use client";

import { useState, type FormEvent } from "react";
import { EmployeeBasicInfoFields } from "@/components/patterns/EmployeeBasicInfoFields";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import type { SelectOption } from "@/types/common";
import styles from "./EditReviewEmployeeModal.module.css";

export interface EditableEmployeeDraft {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly employment?: string;
  readonly location?: string;
}

type Props = {
  record: EditableEmployeeDraft | null;
  employmentOptions: readonly SelectOption<string>[];
  locationOptions: readonly SelectOption<string>[];
  onClose: () => void;
  onSave: (draft: EditableEmployeeDraft) => void;
};

type FormProps = {
  record: EditableEmployeeDraft;
  employmentOptions: readonly SelectOption<string>[];
  locationOptions: readonly SelectOption<string>[];
  onClose: () => void;
  onSave: (draft: EditableEmployeeDraft) => void;
};

function EditReviewEmployeeForm({
  record,
  employmentOptions,
  locationOptions,
  onClose,
  onSave,
}: FormProps) {
  const [firstName, setFirstName] = useState(record.firstName);
  const [lastName, setLastName] = useState(record.lastName);
  const [email, setEmail] = useState(record.email);
  const [employment, setEmployment] = useState(record.employment ?? "");
  const [location, setLocation] = useState(record.location ?? "");

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      id: record.id,
      firstName,
      lastName,
      email,
      employment,
      location,
    });
    onClose();
  }

  return (
    <>
      <form
        id="edit-review-employee-form"
        onSubmit={handleSave}
        className={styles.editBody}
      >
        <EmployeeBasicInfoFields
          idPrefix="edit-emp"
          heading="Basic Information"
          autoFocusFirstName
          firstName={firstName}
          lastName={lastName}
          email={email}
          employment={employment}
          location={location}
          employmentOptions={employmentOptions}
          locationOptions={locationOptions}
          onFirstNameChange={setFirstName}
          onLastNameChange={setLastName}
          onEmailChange={setEmail}
          onEmploymentChange={setEmployment}
          onLocationChange={setLocation}
        />
      </form>
      <ModalAction
        secondaryLabel="Cancel"
        onSecondary={onClose}
        primaryLabel="Save"
        primaryType="submit"
        primaryForm="edit-review-employee-form"
      />
    </>
  );
}

/** Shared modal for editing a pre-invite employee row across ReviewEmployeesSheet and Signup Step 5. */
export function EditReviewEmployeeModal({
  record,
  employmentOptions,
  locationOptions,
  onClose,
  onSave,
}: Props) {
  return (
    <Modal
      open={record !== null}
      onClose={onClose}
      labelledBy="edit-review-employee-title"
      placement="center"
      size="md"
    >
      <ModalTitle
        title="Edit Employee"
        titleId="edit-review-employee-title"
        onClose={onClose}
        closeAriaLabel="Close edit employee"
      />
      {record && (
        <EditReviewEmployeeForm
          key={record.id}
          record={record}
          employmentOptions={employmentOptions}
          locationOptions={locationOptions}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}
