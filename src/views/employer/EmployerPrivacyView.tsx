import Link from "next/link";
import type { EmployerPrivacySafeguardsData } from "@/types/employerPrivacy";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./EmployerPrivacyView.module.css";

type Props = {
  data: EmployerPrivacySafeguardsData;
};

/** Dedicated Employer Privacy Safeguards document page following Rule 9 responsive layout and clean prose + table hierarchy. */
export function EmployerPrivacyView({ data }: Props) {
  return (
    <main className={styles.page}>
      <div className={styles.document}>
        <header className={styles.docHeader}>
          <Link href="/employees" className={styles.backLink}>
            <Button
              variant="secondary"
              size="xs"
              showLeftIcon
              leftIcon="chevron-left"
            >
              Back to Employees
            </Button>
          </Link>

          <div className={styles.titleBlock}>
            <h2 className={`${styles.heading} type-heading-h5`}>
              {data.heading}
            </h2>
            <p className={`${styles.subtitle} type-paragraph-small`}>
              {data.subtitle}
            </p>
            <p className={`${styles.meta} type-paragraph-xsmall`}>
              {data.updatedAt}
            </p>
          </div>

          <div className={styles.badgeRow}>
            {data.complianceBadges.map((badge) => (
              <Pill
                key={badge.label}
                variant="display"
                tone={badge.tone}
                showLeftIcon
              >
                {badge.label}
              </Pill>
            ))}
          </div>
        </header>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Core security controls">
          <SectionHeader title="Core Safeguards" icon="lock" />
          <div className={styles.proseList}>
            {data.controls.map((control) => (
              <article key={control.id} className={styles.proseItem}>
                <div className={styles.proseHeadingRow}>
                  <Icon
                    name={control.icon}
                    size={16}
                    className={styles.proseIcon}
                  />
                  <h3 className={`${styles.proseTitle} type-label-medium-large`}>
                    {control.title}
                  </h3>
                  <Pill variant="display" tone={control.tone} showLeftIcon={false}>
                    {control.badge}
                  </Pill>
                </div>
                <p className={`${styles.proseBody} type-paragraph-small`}>
                  {control.summary}
                </p>
              </article>
            ))}
          </div>
        </section>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Data handling policy">
          <SectionHeader title="Data Handling & Retention" icon="file-02" />
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col" className="type-label-medium-small">
                    Data Scope
                  </th>
                  <th scope="col" className="type-label-medium-small">
                    Protection Standard
                  </th>
                  <th scope="col" className="type-label-medium-small">
                    Retention
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.handlingRules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="type-label-medium-small">{rule.scope}</td>
                    <td className={`${styles.mutedCell} type-paragraph-small`}>
                      {rule.protection}
                    </td>
                    <td className={`${styles.mutedCell} type-paragraph-small`}>
                      {rule.retention}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
