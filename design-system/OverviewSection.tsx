import { Pill } from "@/components/ui/Pill";
import styles from "./DesignSystemHub.module.css";

type Props = {
  itemId: string;
};

/** Clear, concise architectural guide explaining why folders are separated and how portals stay scalable. */
export function OverviewSection({ itemId }: Props) {
  if (itemId === "ov-architecture") {
    return (
      <div className={styles.stage}>
        <h3 className={`${styles.stageSubhead} type-heading-h6`}>
          Why These Folders Are Separated (Zero Confusion Guide)
        </h3>

        <div className={styles.gridCards}>
          <article className={styles.archCard}>
            <Pill variant="hash">src/components/ui/ vs patterns/</Pill>
            <h4 className="type-heading-h7">Atoms vs. Molecules</h4>
            <ul className="type-paragraph-small">
              <li>
                <strong>ui/ (Primitives / Atoms):</strong> Single building
                blocks (<code>Button</code>, <code>Pill</code>,{" "}
                <code>Checkbox</code>, <code>Avatar</code>). They do NOT know
                about KPIs, charts, or tables.
              </li>
              <li>
                <strong>patterns/ (Molecules):</strong> Combine multiple atoms
                into reusable layouts (<code>MetricCard</code>,{" "}
                <code>MetricWideBlock</code>, <code>DataTable</code>,{" "}
                <code>TrendChart</code>). Still domain-blind, so{" "}
                <code>DataTable</code> works for Employees, Billing, and Audit
                logs alike.
              </li>
            </ul>
          </article>

          <article className={styles.archCard}>
            <Pill variant="hash">components/layout/ vs features/</Pill>
            <h4 className="type-heading-h7">Outer Chrome vs. Inner Widgets</h4>
            <ul className="type-paragraph-small">
              <li>
                <strong>components/layout/ (Chrome):</strong> Domain-blind
                app frame (<code>PortalShell</code>, <code>Sidebar</code>,{" "}
                <code>Header</code>) wrapping *every* page. Employer only adds a
                thin <code>EmployerShell</code> config adapter.
              </li>
              <li>
                <strong>features/ (Organisms):</strong> Domain-aware widgets (
                <code>AtAGlance</code>, <code>EmployeeList</code>,{" "}
                <code>AccessSummary</code>, <code>BenefitHealth</code>) sitting
                *inside* the page canvas and binding real business data models.
              </li>
            </ul>
          </article>

          <article className={styles.archCard}>
            <Pill variant="hash">views/&lt;portal&gt;/ vs (portal)/layout.tsx</Pill>
            <h4 className="type-heading-h7">Page Grid vs. Route Door</h4>
            <ul className="type-paragraph-small">
              <li>
                <strong>app/(employer)/layout.tsx:</strong> Next.js shared outer
                chrome loaded once across <code>/</code>,{" "}
                <code>/analytics</code>, <code>/employees</code>, etc. The{" "}
                <code>(employer)</code> parentheses organize routes in code
                without adding <code>/employer/</code> to the URL.
              </li>
              <li>
                <strong>views/employer/*View.tsx:</strong> Pure page layout
                template arranging each screen&apos;s inner grid (left{" "}
                <code>1fr</code> + right <code>270px</code> rail) and responsive
                breakpoints independently of Next.js data-fetching.
              </li>
            </ul>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.stage}>
      <h3 className={`${styles.stageSubhead} type-heading-h6`}>
        Commonalities vs. Portal-Exclusive Split
      </h3>
      <div className={styles.gridCards}>
        <article className={styles.archCard}>
          <Pill
              variant="display"
              tone="success"
              showLeftIcon
              showRightIcon={false}
            >
              Universal (All Portals)
            </Pill>
            <ul className="type-paragraph-small">
              <li>
                <code>src/styles/</code> (tokens, typography, gradients,
                effects)
              </li>
              <li>
                <code>src/components/ui/</code> (36 canonical UI primitive files &amp; registered SVG icons, including <code>TileButtonsBig</code>, <code>TileButtonVertical</code>, <code>IconAction</code>, <code>RoundedRectangleButton</code>, <code>Modal</code>, <code>InputField</code>, <code>FilterMenu</code>, <code>InfoNote</code> &amp; <code>StepBadge</code>)
              </li>
              <li>
                <code>src/components/patterns/</code> (21 data/chrome molecules
                including <code>ComplianceBanner</code>,{" "}
                <code>EmployeeBasicInfoFields</code>,{" "}
                <code>EditReviewEmployeeModal</code>,{" "}
                <code>ActionBanner</code>, <code>RailCard</code>,{" "}
                <code>WorkspaceCard</code>, <code>AccountDropdown</code>,{" "}
                <code>BarChart</code>, <code>LineChart</code>,{" "}
                <code>PieChart</code>, <code>FunnelChart</code>,{" "}
                <code>QuotaCard</code>, <code>TrendChart</code>, and{" "}
                <code>DataTable</code>)
              </li>
              <li>
                <code>PortalShell</code>, <code>Sidebar</code>,{" "}
                <code>Header</code>, <code>PlaceholderPage</code>
              </li>
              <li>
                <code>src/types/common.ts</code> &amp;{" "}
                <code>src/lib/metrics.ts</code>
              </li>
            </ul>
          </article>

          <article className={styles.archCard}>
            <Pill
              variant="display"
              tone="info"
              showLeftIcon
              showRightIcon={false}
            >
              Employer-Exclusive
            </Pill>
            <ul className="type-paragraph-small">
              <li>
                <code>EmployerShell</code> + <code>src/config/navigation.ts</code>
              </li>
              <li>
                <code>src/views/employer/*</code> (Dashboard, Analytics,
                Employees, Integrations, Billing, Support, Settings, Inbox)
              </li>
              <li>
                <code>src/features/dashboard/</code>,{" "}
                <code>analytics/</code>, <code>employees/</code> &amp;{" "}
                <code>inbox/</code>
              </li>
              <li>
                <code>src/features/integrations/</code>,{" "}
                <code>billing/</code>, <code>support/</code> &amp;{" "}
                <code>settings/</code>
              </li>
              <li>
                <code>src/data/employer*</code>,{" "}
                <code>src/types/employer*</code> &amp; <code>public/images/</code>
              </li>
            </ul>
          </article>

          <article className={styles.archCard}>
            <Pill
              variant="display"
              tone="warning"
              showLeftIcon
              showRightIcon={false}
            >
              Future Employee / Therapist Ready
            </Pill>
            <ul className="type-paragraph-small">
              <li>
                Add <code>src/app/(employee)/layout.tsx</code> wrapping{" "}
                <code>PortalShell</code> with Employee nav links.
              </li>
              <li>
                Place Employee views in <code>src/views/employee/</code> &amp;
                custom widgets in <code>src/features/care/</code>.
              </li>
              <li>
                Reuse 100% of Buttons, Pills, Checkboxes, DataTable, TrendChart,
                MetricCards without duplicating CSS.
              </li>
            </ul>
          </article>
        </div>
      </div>
    );
  }
