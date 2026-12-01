"use client";

import { useId, useState } from "react";
import Image from "next/image";
import type { Period } from "@/types/common";
import type {
  BenefitMetricDetailData,
  MetricDetailQuickAction,
  MetricLineChartSection,
} from "@/types/employerAnalytics";
import {
  useOpenAddEmployee,
  useOpenEmployerSummary,
} from "@/components/layout/EmployerInviteContext";
import { LineChart } from "@/components/patterns/LineChart";
import { PieChart } from "@/components/patterns/PieChart";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalTitle } from "@/components/ui/Modal";
import { PeriodSelect } from "@/components/ui/PeriodSelect";
import { Pill } from "@/components/ui/Pill";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import styles from "./BenefitMetricModal.module.css";

type Props = {
  detail: BenefitMetricDetailData | null;
  onClose: () => void;
};

function MetricLineSectionBlock({
  section,
}: {
  section: MetricLineChartSection;
}) {
  const [period, setPeriod] = useState<Period>("monthly");
  const activeSeries = section.seriesByPeriod[period];

  return (
    <section className={styles.sectionWide} aria-label={section.title}>
      <div className={styles.sectionHeader}>
        <h3 className={`${styles.sectionTitle} type-label-medium-medium`}>
          {section.title}
        </h3>
        <PeriodSelect
          label={`${section.title} period`}
          value={period}
          onChange={setPeriod}
        />
      </div>
      <LineChart
        labels={activeSeries.labels}
        series={activeSeries.series}
        yMax={section.yMax}
        yTicks={section.yTicks}
        yUnit={section.yUnit}
        ariaLabel={section.title}
      />
    </section>
  );
}

/** Unified right-sheet detail modal for all 5 Benefit Health metrics, driven purely by analytics data. */
export function BenefitMetricModal({ detail, onClose }: Props) {
  const titleId = useId();
  const openAddEmployee = useOpenAddEmployee();
  const openEmployerSummary = useOpenEmployerSummary();

  function handleQuickAction(action: MetricDetailQuickAction) {
    onClose();
    if (action.actionId === "invite-employees") {
      openAddEmployee?.();
    } else if (action.actionId === "employer-summary") {
      openEmployerSummary?.();
    }
  }

  return (
    <Modal
      open={detail !== null}
      onClose={onClose}
      placement="right-sheet"
      size="sheet"
      labelledBy={titleId}
    >
      {detail && (
        <>
          <ModalTitle
            titleId={titleId}
            title={detail.modalTitle}
            showMoreButton
            moreAriaLabel={`More options for ${detail.modalTitle}`}
            closeAriaLabel={`Close ${detail.modalTitle} details`}
            onClose={onClose}
          />

          <div className={styles.body}>
            <section className={styles.section} aria-label="Overview">
              <h3 className={`${styles.sectionTitle} type-label-medium-medium`}>
                Overview
              </h3>

              <div className={styles.overviewCard}>
                <div className={styles.overviewLead}>
                  <span
                    className={`${styles.overviewLabel} type-label-medium-medium`}
                  >
                    {detail.overviewLabel}
                  </span>
                  <div className={styles.overviewMetric}>
                    <span
                      className={`${styles.overviewValue} type-heading-alt-regular-h3`}
                    >
                      {detail.overviewValue}
                    </span>
                    <div className={styles.deltaRow}>
                      <Pill
                        variant="action"
                        tone="success"
                        showLeftIcon={false}
                        showRightIcon
                        rightIcon="arrow-up-right"
                      >
                        {detail.overviewDelta}
                      </Pill>
                      <span
                        className={`${styles.deltaCaption} type-paragraph-xsmall`}
                      >
                        vs prev month
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.breakdownList}>
                  {detail.overviewRows.map((row) => (
                    <div key={row.label} className={styles.breakdownRow}>
                      <span
                        className={`${styles.breakdownLabel} type-paragraph-small`}
                      >
                        {row.label}
                      </span>
                      <span
                        className={`${styles.breakdownValue} type-paragraph-small`}
                      >
                        <span>{row.value}</span>
                        {row.hasInfo && (
                          <Icon
                            name="info"
                            size={16}
                            className={styles.inlineInfoIcon}
                          />
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {detail.privacyThresholdNote && (
                <div className={styles.thresholdNote}>
                  <Icon
                    name="info"
                    size={16}
                    className={styles.inlineInfoIcon}
                  />
                  <p className={`${styles.noteText} type-paragraph-xsmall`}>
                    {detail.privacyThresholdNote}
                  </p>
                </div>
              )}
            </section>

            {detail.pieSection && (
              <>
                <hr className={styles.divider} />
                <section
                  className={styles.sectionWide}
                  aria-label={detail.pieSection.title}
                >
                  <h3
                    className={`${styles.sectionTitle} type-label-medium-medium`}
                  >
                    {detail.pieSection.title}
                  </h3>
                  <PieChart
                    value={detail.pieSection.centerValue}
                    valueLabel={detail.pieSection.centerLabel}
                    caption={detail.pieSection.caption}
                    segments={detail.pieSection.segments}
                  />
                </section>
              </>
            )}

            {detail.lineSection && (
              <>
                <hr className={styles.divider} />
                <MetricLineSectionBlock
                  key={detail.id}
                  section={detail.lineSection}
                />
              </>
            )}

            {detail.tableSection && (
              <>
                <hr className={styles.divider} />
                <section
                  className={styles.sectionWide}
                  aria-label={detail.tableSection.title}
                >
                  <h3
                    className={`${styles.sectionTitle} type-label-medium-medium`}
                  >
                    {detail.tableSection.title}
                  </h3>

                  {(() => {
                    const hasChevron = detail.tableSection.rows.some(
                      (r) => r.hasChevron,
                    );
                    const gridStyle = {
                      gridTemplateColumns: hasChevron
                        ? "minmax(0, 1fr) 160px 28px"
                        : `repeat(${detail.tableSection.columns.length}, minmax(0, 1fr))`,
                    };

                    return (
                      <div className={styles.tableCard}>
                        <div
                          className={`${styles.tableHeader} type-label-medium-small`}
                          style={gridStyle}
                        >
                          {detail.tableSection.columns.map((col) => (
                            <span key={col}>{col}</span>
                          ))}
                          {hasChevron && <span aria-hidden="true" />}
                        </div>

                        <div className={styles.tableBody}>
                          {detail.tableSection.rows.map((row) => (
                            <div
                              key={row.id}
                              className={styles.tableRow}
                              style={gridStyle}
                            >
                              {row.cells.map((cell, idx) => (
                                <span
                                  key={`${row.id}-${idx}`}
                                  className="type-paragraph-small"
                                >
                                  {cell}
                                </span>
                              ))}
                              {row.hasChevron && (
                                <RoundedRectangleButton
                                  as="a"
                                  href={row.href ?? "/employees"}
                                  icon="chevron-right"
                                  size="md"
                                  state="transparent"
                                  aria-label={`Review ${row.cells[0] ?? "details"}`}
                                  onClick={onClose}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </section>
              </>
            )}

            {detail.modalitySection && (
              <>
                <hr className={styles.divider} />
                <section
                  className={styles.sectionWide}
                  aria-label={detail.modalitySection.title}
                >
                  <h3
                    className={`${styles.sectionTitle} type-label-medium-medium`}
                  >
                    {detail.modalitySection.title}
                  </h3>
                  <div className={styles.modalityGrid}>
                    {detail.modalitySection.items.map((item) => (
                      <div key={item.id} className={styles.modalityItem}>
                        <div className={styles.modalityTop}>
                          <span
                            className={styles.modalityBadge}
                            aria-hidden="true"
                          >
                            <Icon
                              name={item.icon}
                              size={28}
                              className={styles.modalityIcon}
                            />
                          </span>
                          <span
                            className={`${styles.modalityValue} type-heading-alt-regular-h3`}
                          >
                            {item.value}
                          </span>
                        </div>
                        <span
                          className={`${styles.modalityLabel} type-paragraph-small`}
                        >
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {detail.adoptionSection && (
              <>
                <hr className={styles.divider} />
                <section
                  className={styles.sectionWide}
                  aria-label={detail.adoptionSection.title}
                >
                  <h3
                    className={`${styles.sectionTitle} type-label-medium-medium`}
                  >
                    {detail.adoptionSection.title}
                  </h3>
                  <p
                    className={`${styles.adoptionHero} type-heading-alt-regular-h3`}
                  >
                    {detail.adoptionSection.totalLabel}
                  </p>

                  <div className={styles.adoptionTracker}>
                    <div className={styles.adoptionHeaderRow}>
                      {detail.adoptionSection.segments.map((seg) => (
                        <div
                          key={seg.id}
                          className={styles.adoptionHeaderCell}
                          style={{ flexGrow: seg.pct }}
                        >
                          <span className="type-label-medium-small">
                            {seg.headerLabel}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className={styles.adoptionBarRow}>
                      {detail.adoptionSection.segments.map((seg) => (
                        <span
                          key={seg.id}
                          className={styles.adoptionBarSegment}
                          style={{ flexGrow: seg.pct, background: seg.color }}
                        />
                      ))}
                    </div>
                  </div>

                  <ul className={styles.adoptionLegend}>
                    {detail.adoptionSection.segments.map((seg) => (
                      <li key={seg.id} className={styles.adoptionLegendRow}>
                        <span className={styles.adoptionLegendKey}>
                          <span
                            className={styles.adoptionDot}
                            style={{ background: seg.color }}
                            aria-hidden="true"
                          />
                          <span className="type-label-medium-medium">
                            {seg.label}
                          </span>
                        </span>
                        <span
                          className={`${styles.adoptionLegendCount} type-paragraph-small`}
                        >
                          {seg.countLabel}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p className={`${styles.caption} type-label-medium-small`}>
                    {detail.adoptionSection.caption}
                  </p>
                </section>
              </>
            )}

            <hr className={styles.divider} />

            <section className={styles.sectionWide} aria-label="Quick Actions">
              <h3 className={`${styles.sectionTitle} type-label-medium-medium`}>
                Quick Actions
              </h3>
              <div className={styles.quickGrid}>
                {detail.quickActions.map((action) =>
                  action.actionId ? (
                    <TileButtonVertical
                      key={action.id}
                      icon={action.icon}
                      title={action.title}
                      subtitle={action.subtitle}
                      onClick={() => handleQuickAction(action)}
                    />
                  ) : (
                    <TileButtonVertical
                      key={action.id}
                      icon={action.icon}
                      title={action.title}
                      subtitle={action.subtitle}
                      href={action.href ?? "/analytics"}
                      onClick={onClose}
                    />
                  ),
                )}
              </div>
            </section>

            <section
              className={styles.hipaaBanner}
              aria-label="HIPAA Compliance Notice"
            >
              <div className={styles.hipaaCopy}>
                <div className={styles.hipaaHeading}>
                  <Icon name="lock" size={14} className={styles.hipaaIcon} />
                  <h4
                    className={`${styles.hipaaTitle} type-label-medium-medium`}
                  >
                    HIPAA Compliance Notice
                  </h4>
                </div>
                <p className={`${styles.hipaaText} type-label-medium-small`}>
                  Clinical notes, session content, and therapist communications
                  are never visible in employer views. This dashboard shows
                  aggregated, non-clinical usage data only.
                </p>
              </div>
              <Image
                src="/images/hipaa-clover.svg"
                alt=""
                aria-hidden="true"
                width={153}
                height={110}
                className={styles.hipaaArt}
              />
            </section>
          </div>
        </>
      )}
    </Modal>
  );
}
