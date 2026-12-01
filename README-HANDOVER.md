# Samata Dashboard — Engineering Handover Overview

> A practical guide to reading, maintaining, and connecting backend services to the Samata Health portal codebase (`Next.js 16.4.6`, `React 19.3.0`, `TypeScript 5`).

---

## 1. System Overview & Full-Stack Seams

The Employer Portal is fully built across 8 production routes (`/` Home, `/analytics`, `/employees`, `/integrations`, `/billing`, `/support`, `/settings`, `/inbox`), paired with the shared `/login` authentication entry and the live `/samata-design-system` reference route.

Every screen follows a strict **one-way dependency flow**. Pages never call raw UI components with hardcoded strings directly, and lower-level UI building blocks never import business data or portal routes:

```text
src/app/(<portal>)/<route>/page.tsx   (Thin Server Route Door)
  │
  ├── src/services/<area>Service.ts   ──► src/data/<portal><Page>.ts
  │
  └── src/views/<portal>/<Portal><Page>View.tsx   (Page Layout Template)
        │
        └── src/features/<domain>/*               (Domain Organisms)
              │
              ├── src/components/patterns/*       (Molecules)
              │
              └── src/components/ui/*             (Atoms)
                    │
                    └── src/styles/* + src/types/common.ts
```

**Where Full-Stack Integration Connects:**
- **API Replacement (`src/services/*Service.ts`):** Today each service returns typed snapshots from `src/data/*`. To connect live REST/GraphQL endpoints or database queries, update the functions inside `src/services/` and preserve the TypeScript contracts in `src/types/`. No UI primitives, charts, or layout templates need to change.
- **Role Expansion (`src/app/(<portal>)/`):** Universal shell chrome (`PortalShell`, `Sidebar`, `Header`) and universal `/login` (`authService`) accept role configuration via props. Upcoming portals (Employee, Therapist, Group Practice Manager, Admin) can plug directly into `PortalShell` without rewriting navigation or styling.

---

## 2. Architecture & Atomic Layering

The UI is organized into five clear layers so every developer and designer knows exactly where code lives:

| Layer | Role in the Codebase | Responsibility |
| :--- | :--- | :--- |
| **Foundations & Tokens** | Subatomic · src/styles/ | Colors, light/dark semantic aliases, spacing, radii, typography utilities (`.type-*`), gradients, and shadows. |
| **UI Primitives** | Atoms · src/components/ui/ | 27 domain-blind controls (`Button`, `Modal`, `RoundedRectangleButton`, `InputField`, `Select`, `DropdownMenu`, `Pill`, `Switcher`, `Checkbox`, `Toggle`, `Avatar`, `InitialsAvatar`, etc.). Zero business terms. |
| **Composite & Patterns** | Molecules · src/components/patterns/ | 13 reusable multi-atom or chart widgets (`DataTable`, `TrendChart`, `BarChart`, `FunnelChart`, `MetricCard`, `MetricStrip`, `MetricWideBlock`, `QuotaCard`, `RailCard`, `Sparkline`, `ActionBanner`, `WorkspaceCard`, `AccountDropdown`). |
| **Chrome & Features** | Organisms · layout/ & features/ | Shared app chrome (`PortalShell`, `Sidebar`, `Header`) and domain modules (`AtAGlance`, `CareAccess`, `EmployeeList`, `ManageBillingSection`, `InboxModal`, `GlobalSearchView`, `SupportTicketsSection`, etc.). |
| **Views & Templates** | Templates · src/views/ & src/app/ | Responsive grid layouts organizing Organisms across desktop, tablet, mobile, and ultrawide screens, mounted by thin async Server Component route pages. |

**Deterministic CSS Order (`src/app/globals.css`):**  
The stylesheet declares `@layer reset, primitives, patterns;`. Base atom and pattern styles stay inside lower-priority CSS layers while feature and page layout rules sit outside layers—guaranteeing that client-side route navigation never causes style overrides or layout shifts.

---

## 3. Complete Codebase Map

```text
samata-dashboard/
├── design-system/                           # Live /samata-design-system interactive hub
│   ├── DesignSystemHub.tsx + .module.css
│   ├── registry.ts                          # Structured index of Foundations, UI, Patterns, Organisms & Views
│   ├── OverviewSection.tsx                  # Architecture overview & universal/exclusive layer split
│   ├── FoundationsView.tsx                  # Tokens, typography, gradients, shadows & 64 registered icons
│   ├── PrimitivesView.tsx                   # Interactive property matrices for all UI primitives
│   ├── PatternsView.tsx                     # Live specimens for DataTable, Charts, WorkspaceCard, AccountDropdown, etc.
│   └── OrganismsTemplatesView.tsx           # Feature widgets, /login & all 8 built Employer Views
│
├── public/
│   ├── icons/                               # 64 monochrome SVG assets consumed via CSS mask-image in Icon.tsx
│   └── images/                              # Brand lockups, integration logos, card badges & empty-state art
│
└── src/
    ├── app/
    │   ├── globals.css                      # Declares @layer reset, primitives, patterns; + imports styles/
    │   ├── layout.tsx                       # Root HTML shell (Poppins + Besley fonts, "%s | Samata Health")
    │   ├── login/page.tsx                   # Universal authentication entry (/login)
    │   ├── samata-design-system/page.tsx    # Live component & token explorer (/samata-design-system)
    │   └── (employer)/                      # Route Group (shared Employer chrome, invisible in URL)
    │       ├── layout.tsx                   # Calls getEmployerShellData() -> <EmployerShell>
    │       ├── page.tsx                     # "/"             -> EmployerDashboardView
    │       ├── analytics/page.tsx           # "/analytics"    -> EmployerAnalyticsView
    │       ├── employees/page.tsx           # "/employees"    -> EmployerEmployeesView
    │       ├── integrations/page.tsx        # "/integrations" -> EmployerIntegrationsView
    │       ├── billing/page.tsx             # "/billing"      -> EmployerBillingView
    │       ├── support/page.tsx             # "/support"      -> EmployerSupportView
    │       ├── settings/page.tsx            # "/settings"     -> EmployerSettingsView
    │       └── inbox/page.tsx               # "/inbox"        -> EmployerInboxView
    │
    ├── styles/                              # Subatomic Design Tokens & Utilities
    │   ├── tokens.css                       # Color palettes + Light/Dark semantic tokens + spacing/radii
    │   ├── typography.css                   # 28 .type-* classes (Besley display/serif & Poppins UI/body)
    │   ├── gradients.css                    # Brand surface & chart gradients
    │   └── effects.css                      # Elevation shadows & focus rings
    │
    ├── components/
    │   ├── ui/                              # 27 UI Primitives (@layer primitives)
    │   │   ├── Avatar.tsx, InitialsAvatar.tsx, Button.tsx, RoundedRectangleButton.tsx, Card.tsx, Checkbox.tsx
    │   │   ├── DropdownMenu.tsx, FilterMenu.tsx, InputField.tsx, FormControls.tsx (SelectField, Inset aliases)
    │   │   ├── HorizontalTabs.tsx, TabButton.tsx, Icon.tsx (64 icons), Modal.tsx (Modal, ModalTitle, ModalAction)
    │   │   ├── NavButton.tsx, PeriodSelect.tsx, Pill.tsx, ProgressBar.tsx, Radio.tsx, ScrollArea.tsx
    │   │   └── SearchInput.tsx, SectionHeader.tsx, Select.tsx, StatusBadge.tsx, Switcher.tsx, TileButton.tsx, Toggle.tsx
    │   │
    │   ├── patterns/                        # 13 Composite Patterns (@layer patterns)
    │   │   ├── AccountDropdown.tsx, ActionBanner.tsx, BarChart.tsx, DataTable.tsx, FunnelChart.tsx
    │   │   ├── MetricCard.tsx, MetricStrip.tsx, MetricWideBlock.tsx, QuotaCard.tsx, RailCard.tsx
    │   │   └── Sparkline.tsx, TrendChart.tsx, WorkspaceCard.tsx
    │   │
    │   └── layout/                          # Universal Chrome + Employer Adapter
    │       ├── PortalShell.tsx, Sidebar.tsx, Header.tsx, PlaceholderPage.tsx
    │       └── EmployerShell.tsx            # Wires employerNav, WorkspaceCard, InboxModal, Search & Add Employees
    │
    ├── features/                            # Domain Organisms grouped by capability
    │   ├── auth/                            # LoginForm (universal credential entry)
    │   ├── dashboard/                       # AtAGlance, CareAccess, EmployeeParticipation, QuickActions, TaskList
    │   ├── analytics/                       # BenefitHealth, BookingPatterns, FocusAreas, ProgramSignals, SessionUtilization
    │   ├── employees/                       # AccessSummary, AddEmployeeDialog, EmployeeList
    │   ├── integrations/                    # IntegrationConnectionCard, IntegrationsQuickActions, ActivityLogSection, LatestLogPanel, AvailableIntegrations, ActivityLogContext
    │   ├── billing/                         # BillingOverviewCard, SpendTrendSection, SeatUtilizationCard, ManageBillingSection, BillingSecondaryTabs
    │   ├── support/                         # SupportHeroBanner, CustomerSuccessCard, SupportTicketsSection, SupportHealthRails, SupportFaqSection, SupportResourcesRail, SupportContext
    │   ├── settings/                        # SettingsSubnavSidebar, SettingsMainPane, OrganizationProfileCard, BenefitConfigCard, SettingsConnectionsCard, AccessSettingsPanels, PreferencesSettingsPanels, ComplianceSettingsPanels, SettingsContext
    │   ├── search/                          # GlobalSearchView (seamless header search + category results)
    │   └── inbox/                           # InboxFeed, InboxModal, InboxNotificationList & useInboxNotifications
    │
    ├── views/
    │   ├── auth/                            # LoginView (/login split-screen layout)
    │   └── employer/                        # 8 Responsive Page Layout Templates
    │
    ├── config/navigation.ts                 # employerNav, inboxLink & quick action definitions
    ├── types/                               # TypeScript interfaces (common, auth, search, asyncState, employer*)
    ├── data/                                # Typed fixture snapshots matching production shapes
    ├── lib/                                 # Pure stateless helpers (care, exportCsv, metrics, pagination, trends)
    └── services/                            # Async data adapters ready for API/DB integration
```

---

## 4. Living Design System Showcase (`/samata-design-system`)

Run the app and visit **`/samata-design-system`** before building any new component or connecting a new workflow.

- **Single Visual Reference:** Every token, typography utility, gradient, icon (`64` total), UI primitive (`27`), composite pattern (`13`), and page template renders live with interactive states, variants, and toggle controls.
- **Zero Guesswork Reuse:** Instead of inspecting dozens of files to find how `ModalTitle`, `WorkspaceCard`, `AccountDropdown`, `DataTable`, or `TrendChart` behave across sizes and states, engineers can preview each component live alongside its exact source path and usage rule.
- **Token Synchronization:** Any visual adjustment applied in `src/styles/` or `src/components/` updates both live product routes and `/samata-design-system` simultaneously—there is no separate static styleguide to go stale.

---

## 5. Engineering Craft & Maintainability

This frontend was deliberately engineered for clarity, long-term stability, and clean team handover:

- **DRY Single-Source-of-Truth Components:** Shared widgets are written once and configured through props—`BarChart`, `TrendChart`, `DataTable`, `MetricWideBlock`, `Modal` (`ModalTitle` / `ModalAction`), `InboxNotificationList`, and `useInboxNotifications` eliminate duplicate markup and state hooks across routes.
- **Flat, Readable Control Flow:** Components avoid deeply nested `if/else` chains ("spaghetti code") by using early returns, typed lookup tables for icon/status variants, and clean single-purpose helper modules in `src/lib/`.
- **Strict Design Token Discipline:** Colors, spacing, border widths, shadows, and typography reference centralized CSS variables (`--color-*`, `--bg-*`, `--space-*`) and `.type-*` utility classes. Ad-hoc inline styling and hardcoded hex codes are avoided so dark/light themes and global refreshes remain effortless.
- **Server-First Pages with Scoped Client State:** Route pages and static display panels stay Server Components by default; interactive controls (`Switcher`, `DropdownMenu`, `DataTable`, modals) run cleanly as scoped client components without bloating the bundle.

---

## 6. Local Verification & Scripts

```bash
npm run dev          # Start local Next.js dev server (http://localhost:3000)
npm run lint         # ESLint check across the codebase
npx tsc --noEmit     # Full TypeScript type check
npm run build        # Production Next.js build across all 13 routes
npm run start        # Serve the compiled production build locally
```
