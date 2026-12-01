"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { EmployeeRecord } from "@/types/employerEmployees";
import type { AddEmployeeCompletionToast } from "@/features/employees/AddEmployeeDialog";

type EmployerShellActions = {
  readonly openAddEmployee: () => void;
  readonly openGenerateReport?: () => void;
  readonly openEmployerSummary?: () => void;
  readonly showToast?: (toast: AddEmployeeCompletionToast) => void;
  readonly addedEmployees: readonly EmployeeRecord[];
};

const EmployerActionsContext = createContext<EmployerShellActions | null>(null);

export function EmployerInviteProvider({
  onOpen,
  onOpenGenerateReport,
  onOpenEmployerSummary,
  onShowToast,
  addedEmployees = [],
  children,
}: {
  onOpen: () => void;
  onOpenGenerateReport?: () => void;
  onOpenEmployerSummary?: () => void;
  onShowToast?: (toast: AddEmployeeCompletionToast) => void;
  addedEmployees?: readonly EmployeeRecord[];
  children: ReactNode;
}) {
  return (
    <EmployerActionsContext.Provider
      value={{
        openAddEmployee: onOpen,
        openGenerateReport: onOpenGenerateReport,
        openEmployerSummary: onOpenEmployerSummary,
        showToast: onShowToast,
        addedEmployees,
      }}
    >
      {children}
    </EmployerActionsContext.Provider>
  );
}

/** Returns the shell-level Add Employee modal trigger when inside EmployerShell, or null otherwise. */
export function useOpenAddEmployee(): (() => void) | null {
  return useContext(EmployerActionsContext)?.openAddEmployee ?? null;
}

/** Returns the shell-level Generate Report modal trigger when inside EmployerShell, or null otherwise. */
export function useOpenGenerateReport(): (() => void) | null {
  return useContext(EmployerActionsContext)?.openGenerateReport ?? null;
}

/** Returns the shell-level Employer Summary modal trigger when inside EmployerShell, or null otherwise. */
export function useOpenEmployerSummary(): (() => void) | null {
  return useContext(EmployerActionsContext)?.openEmployerSummary ?? null;
}

/** Returns the shell-level Toast notification trigger when inside EmployerShell, or null otherwise. */
export function useShowToast(): ((toast: AddEmployeeCompletionToast) => void) | null {
  return useContext(EmployerActionsContext)?.showToast ?? null;
}

/** Returns locally added employees stored in EmployerShell state (resets on page refresh). */
export function useAddedEmployees(): readonly EmployeeRecord[] {
  return useContext(EmployerActionsContext)?.addedEmployees ?? [];
}
