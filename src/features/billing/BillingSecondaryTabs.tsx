"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type {
  BillingAddress,
  BillingNotificationPref,
  BillingRecipient,
  ContractTermsSummary,
  PaymentMethodSummary,
  SavedPaymentCard,
} from "@/types/employerBilling";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { InputField } from "@/components/ui/InputField";
import { Pill } from "@/components/ui/Pill";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Toggle } from "@/components/ui/Toggle";
import styles from "./BillingSecondaryTabs.module.css";

function CardNetworkBadge({
  network,
}: {
  network: SavedPaymentCard["network"];
}) {
  if (network === "visa") {
    return (
      <Image
        src="/images/billing/visa.svg"
        alt="Visa"
        width={34}
        height={24}
        className={styles.cardBadgeSvg}
      />
    );
  }

  return (
    <span className={styles.cardBadgeFrame}>
      <Image
        src="/images/billing/mastercard.svg"
        alt="Mastercard"
        width={22}
        height={14}
      />
    </span>
  );
}

/** Payment Method tab panel inside ManageBillingSection matching Figma 531:4082. */
export function BillingPaymentPanel({
  paymentMethod,
}: {
  paymentMethod: PaymentMethodSummary;
}) {
  const [cards, setCards] = useState<readonly SavedPaymentCard[]>(
    paymentMethod.cards,
  );
  const [managingCards, setManagingCards] = useState(false);
  const [addingCard, setAddingCard] = useState(false);
  const [cardLabel, setCardLabel] = useState("");
  const [cardLast4, setCardLast4] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");

  const [recipients, setRecipients] = useState<readonly BillingRecipient[]>(
    paymentMethod.recipients,
  );
  const [editingContacts, setEditingContacts] = useState(false);
  const [addingRecipient, setAddingRecipient] = useState(false);
  const [recName, setRecName] = useState("");
  const [recEmail, setRecEmail] = useState("");
  const [recRole, setRecRole] = useState("");

  const [address, setAddress] = useState<BillingAddress>(paymentMethod.address);
  const [draftAddress, setDraftAddress] = useState<BillingAddress>(
    paymentMethod.address,
  );
  const [editingAddress, setEditingAddress] = useState(false);

  const [notifications, setNotifications] = useState<
    readonly BillingNotificationPref[]
  >(paymentMethod.notifications);

  function handleSetPrimary(cardId: string) {
    setCards((prev) =>
      prev.map((card) => ({
        ...card,
        role: card.id === cardId ? "Primary" : "Backup",
      })),
    );
  }

  function handleAddCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedLabel = cardLabel.trim();
    const digits = cardLast4.replace(/\D/g, "").slice(-4);
    const trimmedExpiry = cardExpiry.trim();
    if (!trimmedLabel || digits.length !== 4 || !trimmedExpiry) return;

    const network = trimmedLabel.toLowerCase().includes("master")
      ? "mastercard"
      : "visa";
    setCards((prev) => [
      ...prev,
      {
        id: `card-${Date.now()}`,
        network,
        label: trimmedLabel,
        last4: digits,
        expiry: trimmedExpiry,
        role: "Backup",
      },
    ]);
    setCardLabel("");
    setCardLast4("");
    setCardExpiry("");
    setAddingCard(false);
  }

  function handleAddRecipient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!recName.trim() || !recEmail.trim()) return;

    setRecipients((prev) => [
      ...prev,
      {
        id: `rec-${Date.now()}`,
        name: recName.trim(),
        email: recEmail.trim(),
        role: recRole.trim() || "Billing Contact",
      },
    ]);
    setRecName("");
    setRecEmail("");
    setRecRole("");
    setAddingRecipient(false);
  }

  function handleSaveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddress(draftAddress);
    setEditingAddress(false);
  }

  function handleTogglePref(id: string, next: boolean) {
    setNotifications((prev) =>
      prev.map((pref) => (pref.id === id ? { ...pref, enabled: next } : pref)),
    );
  }

  return (
    <div className={styles.splitGrid}>
      <div className={styles.leftStack}>
        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.mainCard}
        >
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h3 className={`${styles.cardTitle} type-label-medium-large`}>
                Payment Methods
              </h3>
              <p className={`${styles.cardSubtitle} type-paragraph-small`}>
                Cards &amp; accounts on file
              </p>
            </div>

            <div className={styles.headerActions}>
              <Button
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="edit-02"
                onClick={() => setManagingCards((prev) => !prev)}
              >
                {managingCards ? "Done" : "Manage"}
              </Button>
              <Button
                variant="primary"
                size="xs"
                showLeftIcon
                leftIcon="plus"
                onClick={() => setAddingCard((prev) => !prev)}
              >
                Add Method
              </Button>
            </div>
          </div>

          <div className={styles.dividerList}>
            {cards.map((card) => (
              <div key={card.id} className={styles.paymentRow}>
                <div className={styles.paymentMeta}>
                  <div className={styles.paymentBrandRow}>
                    <CardNetworkBadge network={card.network} />
                    <span
                      className={`${styles.cardLabel} type-label-medium-medium`}
                    >
                      {card.label}
                    </span>
                  </div>
                  <p className={`${styles.cardSubline} type-paragraph-xsmall`}>
                    •••• •••• •••• {card.last4} · Exp {card.expiry}
                  </p>
                </div>

                <div className={styles.paymentActions}>
                  {managingCards && card.role !== "Primary" && (
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => handleSetPrimary(card.id)}
                    >
                      Set Primary
                    </Button>
                  )}
                  <Pill
                    variant="display"
                    tone={card.role === "Primary" ? "success" : "warning"}
                    showLeftIcon={false}
                  >
                    {card.role}
                  </Pill>
                </div>
              </div>
            ))}
          </div>

          {addingCard && (
            <form className={styles.inlineEditor} onSubmit={handleAddCard}>
              <InputField
                id="new-card-label"
                label="Card Name"
                size="small"
                placeholder="e.g. Visa Corporate Reserve"
                value={cardLabel}
                onChange={(e) => setCardLabel(e.target.value)}
                required
              />
              <div className={styles.inlineEditorRow}>
                <InputField
                  id="new-card-last4"
                  label="Last 4 Digits"
                  size="small"
                  maxLength={4}
                  placeholder="4242"
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  required
                />
                <InputField
                  id="new-card-expiry"
                  label="Expiry (MM/YY)"
                  size="small"
                  maxLength={5}
                  placeholder="08/28"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  required
                />
              </div>
              <div className={styles.editorActions}>
                <Button
                  variant="secondary"
                  size="xs"
                  type="button"
                  onClick={() => setAddingCard(false)}
                >
                  Cancel
                </Button>
                <Button variant="primary" size="xs" type="submit">
                  Save Card
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>

      <aside className={styles.rightStack} aria-label="Billing settings sidebar">
        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.railCard}
        >
          <div className={styles.railHeader}>
            <h3 className={`${styles.railTitle} type-label-medium-medium`}>
              Billing Contact
            </h3>
            <button
              type="button"
              className={`${styles.inlineAction} type-link-12`}
              onClick={() => setEditingContacts((prev) => !prev)}
            >
              {editingContacts ? "Done" : "Edit"}
            </button>
          </div>

          <div className={styles.subsectionGroup}>
            <p
              className={`${styles.subsectionHeader} type-label-medium-medium`}
            >
              Invoice recipients
            </p>

            <div className={styles.dividerList}>
              {recipients.map((rec) => (
                <div key={rec.id} className={styles.recipientRow}>
                  {rec.avatarSrc ? (
                    <Avatar
                      src={rec.avatarSrc}
                      name={rec.name}
                      size="sm"
                      background={rec.avatarBackground}
                    />
                  ) : (
                    <InitialsAvatar name={rec.name} size="sm" />
                  )}
                  <div className={styles.recipientCopy}>
                    <strong
                      className={`${styles.recipientName} type-label-medium-medium`}
                    >
                      {rec.name}
                    </strong>
                    <span
                      className={`${styles.recipientSub} type-paragraph-xsmall`}
                    >
                      {rec.email}
                    </span>
                    <span
                      className={`${styles.recipientSub} type-paragraph-xsmall`}
                    >
                      {rec.role}
                    </span>
                  </div>
                  {editingContacts && recipients.length > 1 && (
                    <RoundedRectangleButton
                      icon="close"
                      size="sm"
                      state="transparent"
                      aria-label={`Remove ${rec.name}`}
                      onClick={() =>
                        setRecipients((prev) =>
                          prev.filter((item) => item.id !== rec.id),
                        )
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {addingRecipient ? (
            <form className={styles.inlineEditor} onSubmit={handleAddRecipient}>
              <InputField
                id="recipient-name"
                label="Name"
                size="small"
                value={recName}
                onChange={(e) => setRecName(e.target.value)}
                required
              />
              <InputField
                id="recipient-email"
                label="Email"
                type="email"
                size="small"
                value={recEmail}
                onChange={(e) => setRecEmail(e.target.value)}
                required
              />
              <InputField
                id="recipient-role"
                label="Role"
                size="small"
                value={recRole}
                onChange={(e) => setRecRole(e.target.value)}
              />
              <div className={styles.editorActions}>
                <Button
                  variant="secondary"
                  size="xs"
                  type="button"
                  onClick={() => setAddingRecipient(false)}
                >
                  Cancel
                </Button>
                <Button variant="primary" size="xs" type="submit">
                  Add
                </Button>
              </div>
            </form>
          ) : (
            <Button
              variant="secondary"
              size="xs"
              showLeftIcon
              leftIcon="plus"
              className={styles.fullWidthBtn}
              onClick={() => setAddingRecipient(true)}
            >
              Add more recipients
            </Button>
          )}
        </Card>

        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.railCard}
        >
          <div className={styles.railHeader}>
            <h3 className={`${styles.railTitle} type-label-medium-medium`}>
              Billing Address
            </h3>
            <button
              type="button"
              className={`${styles.inlineAction} type-link-12`}
              onClick={() => {
                setDraftAddress(address);
                setEditingAddress((prev) => !prev);
              }}
            >
              {editingAddress ? "Cancel" : "Edit"}
            </button>
          </div>

          {editingAddress ? (
            <form className={styles.inlineEditor} onSubmit={handleSaveAddress}>
              <InputField
                id="billing-company"
                label="Company"
                size="small"
                value={draftAddress.companyName}
                onChange={(e) =>
                  setDraftAddress((prev) => ({
                    ...prev,
                    companyName: e.target.value,
                  }))
                }
                required
              />
              <InputField
                id="billing-street"
                label="Street"
                size="small"
                value={draftAddress.street}
                onChange={(e) =>
                  setDraftAddress((prev) => ({
                    ...prev,
                    street: e.target.value,
                  }))
                }
                required
              />
              <InputField
                id="billing-city"
                label="City / State / ZIP"
                size="small"
                value={draftAddress.cityStateZip}
                onChange={(e) =>
                  setDraftAddress((prev) => ({
                    ...prev,
                    cityStateZip: e.target.value,
                  }))
                }
                required
              />
              <div className={styles.editorActions}>
                <Button variant="primary" size="xs" type="submit">
                  Save Address
                </Button>
              </div>
            </form>
          ) : (
            <div>
              <div className={`${styles.addressLines} type-paragraph-small`}>
                <span>{address.companyName}</span>
                <span>{address.street}</span>
                <span>{address.cityStateZip}</span>
                <span>{address.country}</span>
              </div>
              <p className={`${styles.taxDivider} type-paragraph-xsmall`}>
                Tax ID: {address.taxId}
              </p>
            </div>
          )}
        </Card>

        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.railCard}
        >
          <h3 className={`${styles.railTitle} type-label-medium-medium`}>
            Invoice Notifications
          </h3>

          <div className={styles.dividerList}>
            {notifications.map((pref) => (
              <div key={pref.id} className={styles.prefRow}>
                <div className={styles.prefCopy}>
                  <span
                    className={`${styles.prefTitle} type-paragraph-small`}
                  >
                    {pref.title}
                  </span>
                  <span
                    className={`${styles.prefDesc} type-paragraph-xsmall`}
                  >
                    {pref.description}
                  </span>
                </div>
                <Toggle
                  size="md"
                  checked={pref.enabled}
                  onCheckedChange={(next) => handleTogglePref(pref.id, next)}
                  label={pref.title}
                />
              </div>
            ))}
          </div>
        </Card>
      </aside>
    </div>
  );
}

/** Contract tab panel inside ManageBillingSection matching Figma 536:3130. */
export function BillingContractPanel({
  contractTerms,
}: {
  contractTerms: ContractTermsSummary;
}) {
  const [autoRenew, setAutoRenew] = useState(contractTerms.autoRenewEnabled);
  const [reviewRequested, setReviewRequested] = useState(false);

  function handleDownloadContract() {
    const content = [
      `${contractTerms.organizationName} - ${contractTerms.agreementName}`,
      `Contract Start: ${contractTerms.startDate}`,
      `Contract End: ${contractTerms.endDate}`,
      `Billing Cycle: ${contractTerms.billingCycle}`,
      `Auto-Renew: ${autoRenew ? "Enabled" : "Disabled"}`,
      `Eligible Employees: ${contractTerms.eligibleEmployees}`,
      `Customer Success Manager: ${contractTerms.successManagerName}`,
      "",
      "Benefit Scope:",
      ...contractTerms.benefitScopeItems.map((item) => `- ${item}`),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "samata-benefit-agreement.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.splitGrid}>
      <div className={styles.leftStack}>
        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.mainCard}
        >
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h3 className={`${styles.cardTitle} type-label-medium-large`}>
                Active Agreement
              </h3>
              <p className={`${styles.cardSubtitle} type-paragraph-small`}>
                {contractTerms.organizationName} · {contractTerms.agreementName}
              </p>
            </div>

            <Button
              variant="secondary"
              size="xs"
              showLeftIcon
              leftIcon="download-01"
              onClick={handleDownloadContract}
            >
              Download Contract
            </Button>
          </div>

          <div className={styles.agreementRows}>
            <div className={styles.agreementPair}>
              <div className={styles.metricStack}>
                <span
                  className={`${styles.metricLabel} type-label-medium-small`}
                >
                  CONTRACT START
                </span>
                <span
                  className={`${styles.metricValue} type-label-medium-medium`}
                >
                  {contractTerms.startDate}
                </span>
              </div>
              <div className={styles.metricStack}>
                <span
                  className={`${styles.metricLabel} type-label-medium-small`}
                >
                  CONTRACT END
                </span>
                <span
                  className={`${styles.metricValue} type-label-medium-medium`}
                >
                  {contractTerms.endDate}
                </span>
              </div>
            </div>

            <div className={styles.agreementPair}>
              <div className={styles.metricStack}>
                <span
                  className={`${styles.metricLabel} type-label-medium-small`}
                >
                  BILLING CYCLE
                </span>
                <span
                  className={`${styles.metricValue} type-label-medium-medium`}
                >
                  {contractTerms.billingCycle}
                </span>
              </div>
              <div className={styles.metricCell}>
                <div className={styles.metricStack}>
                  <span
                    className={`${styles.metricLabel} type-label-medium-small`}
                  >
                    AUTO-RENEW
                  </span>
                  <span
                    className={`${styles.metricValue} type-label-medium-medium`}
                  >
                    <Icon
                      name="dot-small"
                      size={16}
                      className={styles.statusDot}
                    />
                    {autoRenew ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <Toggle
                  size="md"
                  checked={autoRenew}
                  onCheckedChange={setAutoRenew}
                  label="Contract auto-renewal"
                />
              </div>
            </div>

            <div className={styles.agreementPair}>
              <div className={styles.metricStack}>
                <span
                  className={`${styles.metricLabel} type-label-medium-small`}
                >
                  ELIGIBLE EMPLOYEES
                </span>
                <span
                  className={`${styles.metricValue} type-label-medium-medium`}
                >
                  {contractTerms.eligibleEmployees}
                </span>
              </div>
              <div className={styles.metricCell}>
                <div className={styles.metricStack}>
                  <span
                    className={`${styles.metricLabel} type-label-medium-small`}
                  >
                    YOUR SUCCESS MANAGER
                  </span>
                  <span
                    className={`${styles.metricValue} type-label-medium-medium`}
                  >
                    <Icon
                      name="dot-small"
                      size={16}
                      className={styles.statusDot}
                    />
                    {contractTerms.successManagerName}
                  </span>
                </div>
                <Link
                  href="/support#csm-rail"
                  className={`${styles.inlineAction} type-link-12`}
                >
                  Message
                </Link>
              </div>
            </div>
          </div>

          <div className={styles.agreementFooter}>
            <p className={`${styles.footerNote} type-paragraph-small`}>
              {contractTerms.renewalNotice}
            </p>
            <Button
              variant="secondary"
              size="xs"
              showLeftIcon
              leftIcon="check-done-01"
              onClick={() => setReviewRequested(true)}
            >
              {reviewRequested
                ? "Contract Review Requested"
                : "Request Contract Review"}
            </Button>
          </div>
        </Card>

        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.mainCard}
        >
          <div className={styles.cardTitleGroup}>
            <h3 className={`${styles.cardTitle} type-label-medium-large`}>
              Your Benefit Scope
            </h3>
            <p className={`${styles.cardSubtitle} type-paragraph-small`}>
              {contractTerms.benefitScopeSubtitle}
            </p>
          </div>

          <div className={styles.dividerList}>
            {contractTerms.benefitScopeItems.map((item) => (
              <div key={item} className={styles.scopeRow}>
                <StatusBadge variant="check-dark" label="Included" />
                <span className="type-paragraph-small">{item}</span>
              </div>
            ))}
          </div>

          <div className={styles.scopeFooter}>
            <p className={`${styles.footerNote} type-paragraph-small`}>
              {contractTerms.benefitScopeNote}
            </p>
            <Link
              href="/support"
              className={`${styles.inlineAction} type-link-12`}
            >
              Contact Us
            </Link>
          </div>
        </Card>
      </div>

      <aside className={styles.rightStack} aria-label="Contract summary sidebar">
        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.railCard}
        >
          <h3 className={`${styles.railTitle} type-label-medium-medium`}>
            Spend Summary
          </h3>

          <div className={styles.dividerList}>
            {contractTerms.spendSummary.map((row) => (
              <div key={row.id} className={styles.spendRow}>
                <span
                  className={`${styles.spendLabel} type-label-medium-medium`}
                >
                  {row.label}
                </span>
                <span
                  className={`${styles.spendValue} type-paragraph-small`}
                >
                  {row.amount}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card
          surface="default"
          padding="none"
          elevation="xs"
          className={styles.railCard}
        >
          <h3 className={`${styles.railTitle} type-label-medium-medium`}>
            How Billing Works
          </h3>

          <div className={styles.dividerList}>
            {contractTerms.howBillingWorks.map((policy) => (
              <div key={policy.id} className={styles.policyBlock}>
                <span
                  className={`${styles.policyHeading} type-label-medium-small`}
                >
                  {policy.heading}
                </span>
                <p className={`${styles.policyBody} type-paragraph-small`}>
                  {policy.body}
                </p>
              </div>
            ))}
          </div>

          <div className={styles.policyFooter}>
            <Button
              variant="secondary"
              size="xs"
              href="/support"
              className={styles.fullWidthBtn}
            >
              Contact us for any clarifications
            </Button>
          </div>
        </Card>
      </aside>
    </div>
  );
}
