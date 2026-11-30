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

  if (itemId === "ov-ownership") {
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
                <code>src/components/ui/</code> (27 canonical UI primitive files &amp; 64 registered SVG icons, including <code>Modal</code>, <code>RoundedRectangleButton</code>, <code>InputField</code> &amp; <code>FilterMenu</code>)
              </li>
              <li>
                <code>src/components/patterns/</code> (12 data/chrome molecules
                including <code>WorkspaceCard</code>, <code>AccountDropdown</code>,{" "}
                <code>BarChart</code>, <code>FunnelChart</code>,{" "}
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

  return (
    <div className={styles.stage}>
      <h3 className={`${styles.stageSubhead} type-heading-h6`}>
        Codebase Hygiene Executed &amp; Recommended Next Builds
      </h3>
      <div className={styles.gridCards}>
        <article className={styles.archCard}>
          <Pill
            variant="display"
            tone="success"
            showLeftIcon
            showRightIcon={false}
          >
            Cleaned &amp; Fixed Now
          </Pill>
          <ul className="type-paragraph-small">
            <li>
              Removed unused orphan UI (<code>Toast</code>, <code>Tooltip</code>
              , legacy <code>FormControls</code> exports) &amp; temporary Support
              pre-Figma draft icon names.
            </li>
            <li>
              Fixed <code>gradients.css</code> broken refs (
              <code>--color-aqua-aqua-50</code>, <code>--color-white-*</code>)
              and removed scratch tokens (<code>--test*</code>,{" "}
              <code>--soc5</code>).
            </li>
            <li>
              Fixed syntax typo in <code>effects.css</code> (leading{" "}
              <code>s </code>) &amp; removed phantom <code>&quot;settings&quot;</code>{" "}
              icon key from <code>Icon.tsx</code>.
            </li>
            <li>
              Updated <code>MetricWideBlock</code> vertical rhythm to{" "}
              <code>--space-6xl</code> and fixed <code>DataTable</code> cross-browser
              track weights + mobile-only horizontal scroll (<code>&lt;=1024px</code>).
            </li>
            <li>
              Eliminated intermittent route-navigation CSS override races via
              CSS cascade layers (<code>@layer reset, primitives, patterns</code>{" "}
              in <code>globals.css</code>) so feature/pattern overrides always
              beat base primitive rules regardless of chunk load order.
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
            Added &amp; Extended System
          </Pill>
          <ul className="type-paragraph-small">
            <li>
              Added <code>DropdownMenu</code> (<code>1358:28407</code>) and replaced all native{" "}
              <code>&lt;select&gt;</code> controls inside <code>Select</code>,{" "}
              <code>PeriodSelect</code>, and <code>SelectField</code> /{" "}
              <code>InsetSelectField</code> with custom menus, <code>chevron-up</code>{" "}
              open state, and <code>--input-boxes-border-focus</code> border feedback.
            </li>
            <li>
              Added <code>InitialsAvatar</code> (separate from photo-only <code>Avatar</code>),{" "}
              <code>StatusBadge</code>, <code>Radio</code>, and{" "}
              <code>ScrollBar</code> / <code>ScrollArea</code>; aligned{" "}
              <code>NavButton</code>, <code>TileButton</code>, <code>FormControls</code>{" "}
              (sizes/icons/states/multiline), &amp; <code>Toggle</code> (<code>sm</code>/<code>md</code>)
              1:1 to Figma specs.
            </li>
            <li>
              Eliminated ad-hoc UI leaks across <code>EmployeeList</code>,{" "}
              <code>Header</code>, <code>Sidebar</code>, <code>SettingsSubnavSidebar</code>,{" "}
              <code>AccessSettingsPanels</code>, <code>CustomerSuccessCard</code>,{" "}
              <code>SupportHeroBanner</code>, &amp; <code>SupportTicketsSection</code>{" "}
              by swapping them to single-source-of-truth component instances.
            </li>
            <li>
              Added <code>BarChart</code> in <code>src/components/patterns/</code>{" "}
              and refactored <code>SpendTrendSection</code> (<code>/billing</code>)
              and <code>SessionUtilization</code> (<code>/analytics</code>) onto
              one aligned adaptable pattern with toggleable gridlines, X/Y axes,
              and capacity track bars.
            </li>
            <li>
              Added <code>Switcher</code> (<code>713:13188</code> —{" "}
              <code>sm</code>, <code>xs</code>, <code>pills</code>), registered{" "}
              <code>eye</code>, <code>eye-off</code>, <code>edit-02</code> &amp;{" "}
              <code>check-done-01</code> in{" "}
              <code>Icon.tsx</code> (<code>62</code> total); extended{" "}
              <code>Metric.displayValue</code>, <code>AtAGlance</code> (static{" "}
              <code>metrics</code> + <code>showPeriodSelect</code>),{" "}
              <code>InitialsAvatar</code> (<code>subtle</code> tone),{" "}
              <code>Sidebar</code> badge forwarding, &amp;{" "}
              <code>DataTable</code> multi-action props.
            </li>
            <li>
              Added <code>Modal</code>, <code>ModalTitle</code>, and{" "}
              <code>ModalAction</code> (<code>1358:27560</code>) in{" "}
              <code>src/components/ui/Modal.tsx</code>; promoted{" "}
              <code>WorkspaceCard</code> (<code>374:845</code>) &amp;{" "}
              <code>AccountDropdown</code> (<code>666:9476</code>) to{" "}
              <code>src/components/patterns/</code>; wired seamless in-header{" "}
              <code>GlobalSearchView</code> (<code>663:7745</code>),{" "}
              <code>InboxModal</code>, and <code>AddEmployeeDialog</code>.
            </li>
            <li>
              Shipped universal <code>/login</code> (<code>LoginView</code> +{" "}
              <code>LoginForm</code> + <code>authService</code> role contract)
              and <code>/integrations</code>, <code>/billing</code>,{" "}
              <code>/support</code>, <code>/settings</code>, &amp;{" "}
              <code>/inbox</code> (8/8 Employer routes complete) with reusable{" "}
              <code>PortalShell</code>, <code>Sidebar</code>, and{" "}
              <code>public/images/</code> assets.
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
            Recommended Next Components
          </Pill>
          <ul className="type-paragraph-small">
            <li>
              <strong>ActionMenu:</strong> Row-level popover menu for DataTable
              three-dot triggers across Employees &amp; Settings.
            </li>
            <li>
              <strong>EmptyState:</strong> Shared zero-data card generalizing
              filter/search empty views from <code>InboxFeed</code> and tables.
            </li>
            <li>
              <strong>Employee &amp; Therapist Views:</strong> Next portal
              groups reusing <code>PortalShell</code> and all 22 primitives.
            </li>
          </ul>
        </article>
      </div>
    </div>
  );
}
