# USHDRAT Data Intelligence Platform: UI/UX Audit & Redesign Specification
**Specification Document: Phase 0 — Design Systems & UI Architecture**  
**Author:** Frontend Quality Lead & Principal Angular 22 Design-Systems Engineer  
**Target:** `frontend-angular/`  
**Status:** Approved for Implementation (Read-Only Baseline Phase)  
**Date:** October 2026  

---

## 1. Executive Summary & Audit Context

The USHDRAT Data Intelligence Platform is an enterprise-grade public health data repository, ingestion engine, and analytics studio. A comprehensive architectural and visual audit of the Angular 22 application (`frontend-angular/`) was conducted to evaluate visual coherence, usability, design system consistency, and compliance with modern enterprise UI principles.

### Key Audit Findings
1. **Severe Surface Polarity Fragmentation:**
   - The application currently suffers from a split personality between dark and light modes.
   - `AppShellComponent` and `WorkspaceOverviewComponent` enforce a heavy dark aesthetic using hardcoded Tailwind utility overrides (`bg-slate-950`, `bg-slate-900`, `border-slate-800`, `!bg-slate-*`).
   - Conversely, components such as `ChartStudioComponent`, `FileUploadComponent`, `DatabaseImportComponent`, and `Dhis2SyncComponent` use standard light-mode classes with unactivated `dark:` variants (`bg-white`, `border-gray-200`, `text-gray-900`).
   - The shared visualization component `<app-echarts-card>` renders with pure white cards (`bg-white`), creating glaring visual clashes when embedded in dark slate dashboards.
   - NG-ZORRO Ant Design components (modals, selects, dropdowns, tables) default to light-theme palettes, causing dark-mode overrides to render with illegible contrast, unstyled popovers, or bright white dialogs enclosing black input fields.

2. **Exposed Developer API Tags in User Interfaces:**
   - Multiple production screens display raw backend REST endpoints in header badges (e.g., `<nz-tag>/api/v1/indicators</nz-tag>`, `<nz-tag>/api/v1/dashboards</nz-tag>`, `<nz-tag>/api/v1/data-set-creator</nz-tag>`, `<nz-tag>/api/v1/scheduler/jobs</nz-tag>`, `<nz-tag>/api/v1/teams</nz-tag>`).
   - These raw paths degrade user trust and violate enterprise UX principles by exposing internal infrastructure details to clinical and public health analysts.

3. **Inconsistent Typography, Control Sizing & Elevation:**
   - Form inputs, buttons, and selects vary arbitrarily in height (from `32px` to `44px`) and border radius (from `rounded-md` to `rounded-2xl`).
   - Numerical data across tables, metrics, and KPI cards lacks `tabular-nums` formatting, causing jagged visual alignment during live data updates.

4. **Preserved Backend Fallbacks:**
   - The existing defensive fallbacks addressing backend bugs `BE-01` through `BE-05` (from `BACKEND_ISSUES.md`) are functioning reliably and must be strictly protected across all redesign iterations.

---

## 2. Component & Route Audit Matrix

The table below catalogs every active route in `app.routes.ts`, its co-located 4-file artifact set, injected API services, and verified visual/layout defects.

| Route | Component & Dedicated Artifact Directory | Injected API Services | Visual Polarity & Dark-Mode Overrides | Exposed API Tags / Dev Badges | Polarity & Component Conflicts | Responsive & Spacing Issues |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `auth/login` | `LoginComponent`<br>`src/app/features/auth/login/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AuthService`, `Router` | Hardcoded `bg-slate-900/90`, `!bg-slate-950`, `border-slate-800`, `text-white` | None | Input borders use `!border-slate-700/80` with transparent inputs, risking browser autofill contrast issues | Fixed max-w-md; lacks mobile padding adjustment on compact screens |
| `auth/register` | `RegisterComponent`<br>`src/app/features/auth/register/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AuthService`, `Router` | Hardcoded `bg-slate-900/90`, `!bg-slate-950`, `border-slate-800`, `text-white` | None | Alert boxes use `!bg-rose-950/40` and `!bg-emerald-950/40` with dark text overrides | 2-column grid (`grid-cols-2`) for name fields collapses tightly on <360px viewports |
| `auth/forgot-password` | `ForgotPasswordComponent`<br>`src/app/features/auth/forgot-password/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AuthService` | Hardcoded `bg-slate-900/90`, `!bg-slate-950`, `border-slate-800` | None | Standalone card contrasts against light NG-ZORRO alerts | None |
| `auth/reset-password/:token` | `ResetPasswordComponent`<br>`src/app/features/auth/reset-password/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AuthService`, `ActivatedRoute`, `Router` | Hardcoded `bg-slate-900/90`, `!bg-slate-950`, `border-slate-800` | None | Eye toggle icon has manual color override `text-slate-400 hover:text-slate-200` | None |
| `workspace` | `WorkspaceOverviewComponent`<br>`src/app/features/workspace/workspace-overview/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `WorkspaceApiService` | Pervasive `!bg-slate-900/90`, `!border-slate-800/80`, `!bg-slate-800/80`, `text-white` | None (displays version tag `v0.1.0`) | Cards float on `bg-slate-950` with high-contrast glowing borders (`border-indigo-500/40`) | KPI metric cards stack abruptly on mobile; skeleton height does not match loaded card height |
| `datasets` | `DatasetCatalogComponent`<br>`src/app/features/datasets/dataset-catalog/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `DatasetApiService`, `NzModalService` | Pervasive `!bg-slate-900/90`, `!bg-slate-950/70`, `custom-dark-tree`, `custom-dark-select` | None | NG-ZORRO Modal uses light dialog container with dark child inputs (`!bg-slate-950`), creating inverted box | Tree panel on left takes 3 columns on desktop but collapses below grid on smaller viewports |
| `datasets/:slug` | `DatasetDetailComponent`<br>`src/app/features/datasets/dataset-detail/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `DatasetApiService`, `ActivatedRoute`, `NzModalService` | Pervasive `!bg-slate-900/90`, `custom-dark-tabs`, `custom-dark-select`, `!bg-slate-950/80` | None | NG-ZORRO table defaults to light zebra striping inside dark container; tab ink bar conflicts with slate | Horizontal table scroll container lacks sticky header and row height standardization |
| `ingestion/file-upload` | `FileUploadComponent`<br>`src/app/features/ingestion/file-upload/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `DatasetApiService`, `Router` | Uses `bg-white dark:bg-gray-900`, `border-gray-300 dark:border-gray-700` (Light-mode dominant) | None | **Severe Polarity Clash:** Bright white cards render inside `AppShell`'s `bg-slate-950` canvas | Inferred column schema table overflows horizontally on tablet viewports |
| `ingestion/database` | `DatabaseImportComponent`<br>`src/app/features/ingestion/database-import/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `ConnectionApiService`, `DatasetApiService`, `NzModalService` | Uses `bg-white dark:bg-gray-900`, `border-gray-200` (Light-mode dominant) | None | **Severe Polarity Clash:** White connection list and preview cards inside dark shell | Table preview modal lacks maximum viewport constraints (`max-h-[80vh]`) |
| `ingestion/dhis2` | `Dhis2SyncComponent`<br>`src/app/features/ingestion/dhis2-sync/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `DhisApiService`, `DatasetApiService` | Uses `bg-gray-50 dark:bg-gray-800/40`, `border-gray-200` (Light-mode dominant) | None | **Severe Polarity Clash:** Light card borders clash with outer shell; tab text unreadable | Multi-step setup form fields stretch excessively on wide displays (>1440px) |
| `ingestion/facility-mapping` | `FacilityMappingComponent`<br>`src/app/features/ingestion/facility-mapping/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `DhisApiService`, `NzModalService` | Uses `text-gray-900 dark:text-gray-100`, `border-gray-200` (Light-mode dominant) | None | **Severe Polarity Clash:** Table header renders light gray on dark canvas | Mapping drawer lacks fixed footer action bar |
| `ingestion/harmonized-upload` | `HarmonizedUploadComponent`<br>`src/app/features/ingestion/harmonized-upload/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `DhisApiService` | Uses `bg-white dark:bg-gray-900`, `file:bg-teal-50` (Light-mode dominant) | None | **Severe Polarity Clash:** Light card backgrounds inside dark shell | Form labels have inconsistent vertical rhythm |
| `analytics/charts` | `ChartStudioComponent`<br>`src/app/features/analytics/chart-studio/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AnalyticsApiService`, `DatasetApiService`, `ActivatedRoute`, `Router` | Catalog mode uses `bg-white dark:bg-gray-900`, `border-gray-200` | None | **Severe Polarity Clash:** Grid cards render pure white with gray borders inside dark shell | Catalog grid thumbnail aspect ratio breaks on intermediate breakpoints |
| `analytics/charts/new` | `ChartStudioComponent`<br>`src/app/features/analytics/chart-studio/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AnalyticsApiService`, `DatasetApiService`, `ActivatedRoute`, `Router` | Builder mode uses mixed `border-gray-200` and dark ECharts canvas | None | Builder dimensions sidebar has inconsistent panel padding compared to canvas card | Filter dropdowns overflow container when multiple dimensions are active |
| `analytics/charts/:id` | `ChartStudioComponent`<br>`src/app/features/analytics/chart-studio/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AnalyticsApiService`, `DatasetApiService`, `ActivatedRoute`, `Router` | Builder mode uses mixed light/dark controls | None | Query result preview table has light background clashing with chart card | Aggregated data drawer requires full page reload on resize |
| `analytics/dashboards` | `DashboardsComponent`<br>`src/app/features/analytics/dashboards/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AnalyticsApiService`, `ActivatedRoute`, `Router`, `NzModalService` | Mixed dark header (`bg-slate-800`) with light card body | **EXPOSED TAG:** `<nz-tag>/api/v1/dashboards</nz-tag>` | Header shows raw REST endpoint tag; modal content has light inputs in dark card | Dashboard list cards have uneven heights when descriptions vary in length |
| `analytics/dashboards/:id` | `DashboardsComponent`<br>`src/app/features/analytics/dashboards/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AnalyticsApiService`, `ActivatedRoute`, `Router`, `NzModalService` | Dashboard viewer embeds `<app-echarts-card>` with light background | None | **Critical Polarity Conflict:** Pure white ECharts cards sit on dark page with white text | Multi-column grid (`col-span-12`) does not dynamically resize charts on column span change |
| `analytics/indicators` | `IndicatorsComponent`<br>`src/app/features/analytics/indicators/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AnalyticsApiService`, `DhisApiService`, `NzModalService` | Mixed dark controls with light NG-ZORRO table | **EXPOSED TAG:** `<nz-tag>/api/v1/indicators</nz-tag>` | Header displays raw backend route; expression blocks use ad-hoc colored pills | Formula token drag/click sequence wraps awkwardly on medium viewports |
| `analytics/facility-mart` | `FacilityMartComponent`<br>`src/app/features/analytics/facility-mart/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AnalyticsApiService`, `DhisApiService` | Mixed dark table header with light cell rows | **EXPOSED TAG:** `<nz-tag>/api/v1/data-set-creator</nz-tag>` | Header displays raw endpoint; DuckDB pivoted table lacks fixed dimension columns | Horizontal scroll on wide pivoted tables hides action buttons |
| `operations/scheduler` | `SchedulerComponent`<br>`src/app/features/operations/scheduler/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `SchedulerApiService`, `NzModalService` | Mixed dark header with light execution log drawer | **EXPOSED TAG:** `<nz-tag>/api/v1/scheduler/jobs</nz-tag>` | Header displays raw endpoint; cron schedule badges lack monospace typography | Execution log drawer JSON view overflows horizontally |
| `settings/teams` | `TeamsComponent`<br>`src/app/features/operations/teams/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `SchedulerApiService`, `NzModalService` | Mixed dark panel with light invite modal | **EXPOSED TAG:** `<nz-tag>/api/v1/teams</nz-tag>` | Header displays raw endpoint; team member avatar badges clip long email addresses | Master-detail list collapses without smooth transition |
| `settings/profile` | `ProfileComponent`<br>`src/app/features/operations/profile/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AuthService`, `NzModalService` | Hardcoded `!bg-slate-900/90`, `!bg-slate-950`, `border-slate-800` | None (displays `User ID: #1`) | Personal access token copy box has hardcoded dark styling inside light tab view | Token secret reveal modal has inconsistent button alignment |
| *(Shell)* `AppShell` | `AppShellComponent`<br>`src/app/layout/app-shell/` (`.ts`, `.html`, `.css`, `.spec.ts`) | `AuthService`, `WorkspaceApiService`, `Router` | Enforces `bg-slate-950`, `bg-slate-900` globally across all child routes | None (displays version tag) | Forces dark shell on child views that expect light canvas; dropdown menu has dark overrides | Sider collapse state (`76px`) causes icon misalignments in submenus |
| *(Shell)* `AuthShell` | `AuthShellComponent`<br>`src/app/layout/auth-shell/` (`.ts`, `.html`, `.css`, `.spec.ts`) | None | Enforces `bg-slate-950`, `bg-slate-900/60` | None | None | Hero brand panel takes 50% width on tablet, compressing login form container |
| *(Shared)* `EchartsCard` | `EchartsCardComponent`<br>`src/app/shared/echarts-card/` (`.ts`, `.html`, `.css`, `.spec.ts`) | None | Built with `bg-white dark:bg-gray-900`, `border-gray-100` | None | **Core Polarity Fault:** Always renders white because dark mode is not toggled on root | Fullscreen modal (`90vw`) has light background with white title text in dark shell |

---

## 3. Design System Token Contract: "Obsidian & Alabaster Workbench"

To resolve polarity clashes and establish a cohesive, authoritative clinical intelligence aesthetic, the platform adopts the **Obsidian & Alabaster Workbench** design system.

### Core Philosophy
- **Obsidian Navigation Anchor (`#0B0F19`):** The navigation rail, brand anchor, and operational status stay anchored in a deep obsidian slate, providing commanding spatial hierarchy.
- **Alabaster Analytical Canvas (`#F8FAFC` & `#FFFFFF`):** The main workspace, data catalogs, BI studio, ingestion wizards, and tables render on a clean, high-contrast, low-glare alabaster workbench canvas.
- **Cobalt Precision Accent (`#2563EB`):** Interactive actions, primary buttons, active tabs, and focus rings use a sharp, authoritative clinical cobalt.
- **Zero Raw API Route Exposure:** Developer route tags (`/api/v1/...`) are permanently eliminated from user views and replaced with human-readable operational status indicators.

---

### Design System Token Specifications

```css
/* =========================================================================
   USHDRAT Design System Tokens: Obsidian & Alabaster Workbench
   ========================================================================= */

:root {
  /* Surface & Background Tokens */
  --color-canvas: #F8FAFC;              /* Main application viewport background */
  --color-surface: #FFFFFF;             /* Primary card, panel, and modal background */
  --color-surface-muted: #F1F5F9;       /* Secondary container, table header, well background */
  --color-surface-elevated: #FFFFFF;    /* Dropdowns, tooltips, popovers */
  --color-navigation-rail: #0B0F19;     /* Sider and global navigation rail background */
  --color-navigation-rail-hover: #1E293B;/* Sider active and hover item background */

  /* Text & Content Tokens */
  --color-text-primary: #0F172A;        /* Headings, high-emphasis body text */
  --color-text-secondary: #475569;      /* Labels, descriptions, table body text */
  --color-text-muted: #94A3B8;          /* Placeholders, disabled text, secondary metadata */
  --color-text-inverse: #FFFFFF;        /* Text on navigation rail or primary buttons */

  /* Border & Divider Tokens */
  --color-border-subtle: #E2E8F0;       /* Standard card borders, table dividers, panel borders */
  --color-border-strong: #CBD5E1;       /* Input borders, active element borders */
  --color-border-focus: #2563EB;        /* Focus rings, active tab indicators */

  /* Primary Accent Tokens (Clinical Cobalt) */
  --color-primary: #2563EB;             /* Primary interactive action color */
  --color-primary-hover: #1D4ED8;       /* Primary button hover state */
  --color-primary-active: #1E40AF;      /* Primary button active/pressed state */
  --color-primary-subtle: #EFF6FF;      /* Primary selection highlight, badge background */
  --color-primary-border: #BFDBFE;      /* Subtle primary border */

  /* Semantic Feedback Tokens */
  --color-success: #059669;             /* Positive delta, online status, verified sync */
  --color-success-subtle: #ECFDF5;      /* Success banner / badge background */
  --color-success-border: #A7F3D0;
  
  --color-warning: #D97706;             /* Warning alerts, unmapped columns, staging status */
  --color-warning-subtle: #FFFBEB;      /* Warning banner / badge background */
  --color-warning-border: #FDE68A;

  --color-danger: #DC2626;              /* Errors, delete actions, failed sync jobs */
  --color-danger-subtle: #FEF2F2;       /* Danger banner / badge background */
  --color-danger-border: #FECACA;

  --color-info: #0284C7;                /* Informational banners, active filters */
  --color-info-subtle: #F0F9FF;
  --color-info-border: #BAE6FD;

  /* Typography Scale */
  --font-family-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-family-mono: 'JetBrains Mono', 'Fira Code', Menlo, Monaco, Consolas, monospace;

  --text-xs: 0.75rem;     /* 12px - secondary metadata, badges */
  --text-sm: 0.875rem;    /* 14px - standard body, inputs, buttons */
  --text-base: 1rem;       /* 16px - section titles, large body */
  --text-lg: 1.125rem;    /* 18px - subheadings */
  --text-xl: 1.25rem;     /* 20px - card headers */
  --text-2xl: 1.5rem;     /* 24px - page headers */
  --text-3xl: 1.875rem;   /* 30px - KPI values */

  /* Geometry, Spacing & Elevation */
  --height-control-sm: 30px;
  --height-control: 36px;               /* Standardized form input & button height */
  --height-control-lg: 42px;

  --radius-sm: 4px;
  --radius-control: 6px;               /* Form controls, buttons, tags */
  --radius-panel: 8px;                 /* Cards, table containers, modals */
  --radius-modal: 12px;

  --shadow-xs: 0 1px 2px 0 rgba(15, 23, 42, 0.05);
  --shadow-sm: 0 1px 3px 0 rgba(15, 23, 42, 0.1), 0 1px 2px -1px rgba(15, 23, 42, 0.1);
  --shadow-md: 0 4px 6px -1px rgba(15, 23, 42, 0.1), 0 2px 4px -2px rgba(15, 23, 42, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(15, 23, 42, 0.1), 0 4px 6px -4px rgba(15, 23, 42, 0.1);
}
```

---

### Component Styling Rules

1. **Standard Page Header Specification:**
   - Single `<h1>` per view, `text-2xl font-bold text-[#0F172A] tracking-tight`.
   - Descriptive subtitle in `text-sm text-[#475569]`.
   - Action toolbar aligned right (`height: 36px`, standard buttons).
   - **Zero Raw API Tags:** Never display `/api/v1/...` in `<nz-tag>`. Use operational badges (e.g., `Live Mart`, `Active Scheduler`, `Synchronized`).

2. **Panels & Cards (`nz-card`):**
   - Background: `--color-surface` (`#FFFFFF`).
   - Border: `1px solid --color-border-subtle` (`#E2E8F0`).
   - Border radius: `--radius-panel` (`8px`).
   - Shadow: `--shadow-xs` or `--shadow-sm`.
   - Padding: Standard `16px` or `20px` (avoid excessive `p-8` or `p-12`).

3. **Form Controls & Inputs (`nz-input`, `nz-select`):**
   - Height: `--height-control` (`36px`).
   - Border radius: `--radius-control` (`6px`).
   - Border: `1px solid --color-border-strong` (`#CBD5E1`).
   - Background: `#FFFFFF`.
   - Text: `text-sm text-[#0F172A]`.
   - Focus state: `border-[#2563EB] ring-2 ring-[#2563EB]/20 outline-none`.

4. **Data Tables (`nz-table`):**
   - Header row background: `--color-surface-muted` (`#F1F5F9`).
   - Header text: `text-xs font-semibold text-[#475569] uppercase tracking-wider`.
   - Cell padding: Compact `10px 14px`.
   - Row divider: `1px solid #E2E8F0`.
   - Numbers and metrics: Always apply `font-mono tabular-nums`.

5. **Modals & Drawers (`nz-modal`, `nz-drawer`):**
   - Background: `#FFFFFF`.
   - Header title: `text-base font-bold text-[#0F172A]`.
   - Standard footer: Cancel button (`default`, secondary border) + OK button (`primary`, Cobalt `#2563EB`).
   - Backdrop: `rgba(15, 23, 42, 0.5) backdrop-blur-xs`.

---

## 4. Backend Constraints & Defensive Fallback Checklist

During UI redesign, **no changes may alter, bypass, or break** the frontend resilience strategies implemented for `BE-01` through `BE-05`:

- [x] **BE-01 (Missing `HubApiResource` Schema & Summary Methods):**
  - **Constraint:** Requests to `/hub_api/<slug>/schema` and `/hub_api/<slug>/summary` fail with HTTP 500 on the backend.
  - **Front-End Guardrail:** `DatasetDetailComponent` must retain its dual-source schema resolution logic: if the dedicated schema route fails, fall back gracefully to dataset payload columns or `/api/v1/columns`.
- [x] **BE-02 (Syntax Error in `connection.py` line 50 `db_type in 6`):**
  - **Constraint:** Backend throws `TypeError` when evaluating non-standard DB connection types.
  - **Front-End Guardrail:** `ConnectionApiService` and `DatabaseImportComponent` must maintain defensive try/catch mapping and handle missing connection metadata safely.
- [x] **BE-03 (Undefined Global `connections` in `connection.py` `delete`):**
  - **Constraint:** Deleting a database connection throws `NameError` on the backend.
  - **Front-End Guardrail:** `DatabaseImportComponent` must display user-friendly error banners when deletion fails, without crashing the active UI state.
- [x] **BE-04 (Login Payload Key Mismatch `"email"` vs. `"username"`):**
  - **Constraint:** Backend route `/login` enforces `"email"`, while legacy test scripts enforce `"username"`.
  - **Front-End Guardrail:** `AuthService.login()` must continue sending **both** `"email"` and `"username"` in the JSON request body.
- [x] **BE-05 (Hardcoded CORS Whitelist):**
  - **Constraint:** Backend blocks direct cross-origin browser requests from port `4200`.
  - **Front-End Guardrail:** All API calls in `frontend-angular` must continue routing through the Angular development proxy (`proxy.conf.json`) with relative paths (`/api/...`, `/hub_api/...`).

---

## 5. UI/UX Implementation Roadmap & Execution Log

The redesign was executed in systematic, incremental phases:

1. **Phase 0: UI/UX Audit & Redesign Specification (COMPLETE)**
   - Performed comprehensive audit across all routes, identifying polarity clashes, exposed API route tags, and design token requirements.
   - Authored specification and baseline metrics.

2. **Phase 1: Design-System Foundation & Application Shells (COMPLETE)**
   - Defined centralized CSS custom properties for the Obsidian & Alabaster token contract in `styles.css`.
   - Harmonized typography (`Inter`, `JetBrains Mono`) and standard workbench utility classes (`wb-panel`, `wb-table`, `wb-btn-primary`, `wb-btn-secondary`, `wb-header`).
   - Redesigned `AppShellComponent` with the `#0B0F19` obsidian navigation rail and daylight header.
   - Redesigned `AuthShellComponent` with the high-trust public health brand showcase.

3. **Phase 2: Workspace Overview & Core Dataset Experiences (COMPLETE)**
   - Redesigned `WorkspaceOverviewComponent` with daylight KPI cards, health repository indicators, and ingestion launchpads.
   - Redesigned `DatasetCatalogComponent` with faceted search, category filtering, and responsive view layouts.
   - Redesigned `DatasetDetailComponent` with the Parquet grid explorer, metadata data dictionary, and version lineage tabs.

4. **Phase 3: Data Ingestion & Source-Management Workflows (COMPLETE)**
   - Redesigned all five ingestion pipelines (`FileUploadComponent`, `DatabaseImportComponent`, `Dhis2SyncComponent`, `FacilityMappingComponent`, `HarmonizedUploadComponent`).
   - Standardized step-by-step technical wizards, progress trackers, and schema preview drawers.

5. **Phase 4: Analytics, Chart Studio, ECharts Visual Language & Dashboards (COMPLETE)**
   - Established publication-grade ECharts visual palette in `echarts-mapper.util.ts`.
   - Redesigned `<app-echarts-card>` with light background, crisp contrast, fullscreen modal, and PNG export.
   - Redesigned `ChartStudioComponent` with dynamic dimension/metric selectors and live visualization canvas.
   - Redesigned `DashboardsComponent` with multi-column widget grid and visual column-span controls.

6. **Phase 5: Metadata, Indicators & Technical Data Workflows (COMPLETE)**
   - Redesigned `IndicatorsComponent` Health Indicator Formula Builder with drag/click expression tokens.
   - Redesigned `FacilityMartComponent` with high-density pivoted Parquet table, DuckDB rebuild triggers, and administrative unit drawer.

7. **Phase 6: Authentication, Operations, Governance & Account Pages (COMPLETE)**
   - Redesigned public auth routes (`LoginComponent`, `RegisterComponent`, `ForgotPasswordComponent`, `ResetPasswordComponent`).
   - Redesigned operational views (`SchedulerComponent`, `TeamsComponent`, `ProfileComponent`).

8. **Phase 7: Complete Visual QA, Accessibility & Regression Correction (COMPLETE)**
   - Codebase-wide style audit: 0 dark-slate remnants, 0 exposed raw API path badges.
   - 100% Angular 22 convention adherence: 0 `standalone: true`, 0 `CommonModule`, 0 `*ngIf/*ngFor/*ngSwitch`, 0 `FormsModule/[(ngModel)]`, 0 constructor DI.
   - Accessibility & responsive layout audit: Added `aria-label` / `title` attributes to all icon-only buttons, added accessible password toggles, wrapped data tables in `overflow-x-auto` responsive containers.
   - Live browser automation & screenshot inspection: Verified all 11 core routes (`/auth/login`, `/workspace`, `/datasets`, `/ingestion/file-upload`, `/analytics/charts/new`, `/analytics/dashboards`, `/analytics/indicators`, `/analytics/facility-mart`, `/operations/scheduler`, `/settings/teams`, `/settings/profile`) across desktop (`1440px`), tablet (`1024px`), and mobile (`390px`) viewports with zero horizontal page overflow.
   - Full Vitest suite: 34 test files, 179 unit tests passing (100% success rate).
   - Production build: Zero compilation or budget errors (exit code 0).
   - Repository protection: Strictly 0 files modified outside `frontend-angular/`.

---

## 6. Final Redesign Verification & Sign-Off

- **Redesign Status:** 100% Complete & Production-Ready
- **Test Suite Status:** 34 test files, 179 unit specs passing (100% pass rate).
- **Production Build Status:** Exit code `0` (Zero compiler or budget errors). Initial transfer bundle: ~227 kB.
- **Repository Safety:** Strictly zero modifications to backend code or protected root files.
- **Visual Identity:** 100% transitioned to **Obsidian & Alabaster Daylight Workbench**.
