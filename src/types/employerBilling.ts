import type { Metric, Period, SelectOption } from "./common";

export type InvoiceStatus = "ongoing" | "paid" | "overdue";

export type BillingTabId = "invoices" | "payment-method" | "contract";

export type SpendTrendRange = "12m" | "6m";

export interface BillingOverviewRow {
  readonly label: string;
  readonly value: string;
}

export interface BillingOverviewData {
  readonly subtitle: string;
  readonly rows: readonly BillingOverviewRow[];
  readonly secondaryActionLabel: string;
  readonly primaryActionLabel: string;
}

export interface SpendTrendPoint {
  readonly month: string;
  readonly spend: number;
  readonly budget: number;
}

export interface SpendTrendSummaryMetric {
  readonly label: string;
  readonly value: string;
}

export interface SpendTrendData {
  readonly monthlyBillingLabel: string;
  readonly monthlyBillingAmount: string;
  readonly budgetLimitLabel: string;
  readonly budgetLimitAmount: string;
  readonly rangeOptions: readonly SelectOption<SpendTrendRange>[];
  readonly points: readonly SpendTrendPoint[];
  readonly minScale: number;
  readonly maxScale: number;
  readonly yTicks: readonly number[];
  readonly bottomStats: readonly SpendTrendSummaryMetric[];
}

export interface SeatBreakdownItem {
  readonly label: string;
  readonly count: number;
  readonly note: string;
}

export interface SeatUtilizationData {
  readonly subtitle: string;
  readonly activeSeats: number;
  readonly totalCapacity: number;
  readonly caption: string;
  readonly breakdown: readonly SeatBreakdownItem[];
  readonly disclaimer: string;
}

export interface InvoiceRecord {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly period: string;
  readonly seats: number;
  readonly amount: number;
  readonly status: InvoiceStatus;
  readonly date: string;
}

export type PaymentCardNetwork = "visa" | "mastercard";

export type PaymentCardRole = "Primary" | "Backup";

export interface SavedPaymentCard {
  readonly id: string;
  readonly network: PaymentCardNetwork;
  readonly label: string;
  readonly last4: string;
  readonly expiry: string;
  readonly role: PaymentCardRole;
}

export interface BillingRecipient {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly avatarSrc?: string;
  readonly avatarBackground?: string;
}

export interface BillingAddress {
  readonly companyName: string;
  readonly street: string;
  readonly cityStateZip: string;
  readonly country: string;
  readonly taxId: string;
}

export interface BillingNotificationPref {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly enabled: boolean;
}

export interface PaymentMethodSummary {
  readonly cards: readonly SavedPaymentCard[];
  readonly recipients: readonly BillingRecipient[];
  readonly address: BillingAddress;
  readonly notifications: readonly BillingNotificationPref[];
}

export interface ContractSpendRow {
  readonly id: string;
  readonly label: string;
  readonly amount: string;
}

export interface BillingPolicyItem {
  readonly id: string;
  readonly heading: string;
  readonly body: string;
}

export interface ContractTermsSummary {
  readonly organizationName: string;
  readonly agreementName: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly billingCycle: string;
  readonly autoRenewEnabled: boolean;
  readonly eligibleEmployees: number;
  readonly successManagerName: string;
  readonly renewalNotice: string;
  readonly benefitScopeSubtitle: string;
  readonly benefitScopeItems: readonly string[];
  readonly benefitScopeNote: string;
  readonly spendSummary: readonly ContractSpendRow[];
  readonly howBillingWorks: readonly BillingPolicyItem[];
}

export interface EmployerBillingData {
  readonly atAGlance: {
    readonly heading: string;
    readonly subtitle: string;
    readonly metricsByPeriod: Record<Period, readonly Metric[]>;
  };
  readonly overview: BillingOverviewData;
  readonly spendTrend: SpendTrendData;
  readonly seatUtilization: SeatUtilizationData;
  readonly invoices: readonly InvoiceRecord[];
  readonly totalInvoices: number;
  readonly paymentMethod: PaymentMethodSummary;
  readonly contractTerms: ContractTermsSummary;
}
