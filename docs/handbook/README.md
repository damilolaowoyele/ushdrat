# USHDRAT Application Handbook & Technical Reference Manual

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*The Comprehensive Operational Guide, Functional Architecture & Technical Explainer*

---

## 1. Welcome to the USHDRAT Application Handbook

Welcome to the **USHDRAT Application Handbook**. This manual is the definitive guide to understanding, operating, administrating, and architecturally extending the **Unified State Health Data Repository and Analytics Tool (USHDRAT)**.

### What Is This Handbook?
Most enterprise software manuals fall into one of two extremes: either they are superficial click-by-click user guides that hide how the system actually works, or they are raw API specifications and code dumps that make no sense to the public health professionals who actually rely on the data. 

This handbook bridges that gap. It is built on a **product-first, user-centred foundation**:
* **It teaches you what USHDRAT does and why it exists first:** How it resolves health data fragmentation, aligns clinic names across programs, unpivots routine surveillance reports, compiles maternal and child health indicators, and powers executive decision-making.
* **It explains how the technology works behind the scenes second:** How the modern Angular 22 frontend coordinates reactive signals, how the Spring Boot backend orchestrates secure transactions, and how embedded DuckDB vector queries scan compressed Apache Parquet vaults in milliseconds.

Whether you are a health commissioner reviewing district immunization coverage, an M&E officer uploading monthly facility tallies, a database administrator configuring scheduled synchronization jobs, or a software engineer maintaining the codebase, this handbook is designed for you.

---

## 2. How This Handbook Is Organised: The Two-Level Learning Model

To serve both non-technical public health practitioners and technical software engineers without compromising depth, every functional module in this handbook is presented across two clearly separated levels:

```
+--------------------------------------------------------------------------------------------------+
|                            THE TWO-LEVEL HANDBOOK LEARNING MODEL                                 |
+--------------------------------------------------------------------------------------------------+
|  LEVEL 1: Functional & Operational Guide (The User's Perspective)                                |
|  - What the screen or feature is, in plain English                                               |
|  - The real-world public health problem it solves                                                |
|  - Who uses it, when to use it, and why it is needed                                             |
|  - Step-by-step walkthroughs with genuine live screenshots & numbered callout tables            |
|  - Prerequisites, required inputs, and visible outputs                                           |
|  - Upstream and downstream connections to other USHDRAT screens                                  |
+--------------------------------------------------------------------------------------------------+
                                                |
                                                v
+--------------------------------------------------------------------------------------------------+
|  LEVEL 2: Behind-the-Scenes Technical Explainer (The Architecture & Engineering Perspective)     |
|  - Angular 22 component architecture, signals, reactive forms, and router configurations        |
|  - REST API contracts, request/response JSON payloads, and HTTP verbs                            |
|  - Spring Boot controllers, application services, domain entities, and repository queries         |
|  - PostgreSQL relational tables, indexes, constraints, and Flyway migrations                     |
|  - DuckDB in-memory analytical query plans, JNI bindings, and Apache Parquet vault storage       |
|  - Security evaluation, RBAC authorization, token validation, and transactional boundaries       |
+--------------------------------------------------------------------------------------------------+
```

### Verification & Implementation Badges
To maintain absolute transparency and eliminate confusion between planned specifications and verified code, all sections of this handbook utilize three standardized verification badges:

* `[VERIFIED LIVE]` — Indicates that the feature, workflow, or screen has been exercised end-to-end and verified against the live running Angular 22 frontend (`http://localhost:4200`) connected to the Spring Boot backend (`http://localhost:8080`) and PostgreSQL database.
* `[IMPLEMENTED]` — Indicates that the feature, logic, entity, or endpoint is present and fully coded in the reconstructed codebase (`backend-spring/` or `frontend-angular/`), backed by unit or integration tests.
* `[ARCHITECTURAL BOUNDARY / LIMITATION]` — Transparently highlights a deliberate design boundary, permission constraint, or known scope limitation (such as features requiring administrative privileges or endpoints that operate in-memory).

---

## 3. Complete Chapter Directory

The handbook is divided into 10 comprehensive parts, progressing systematically from foundational health-informatics concepts to advanced system operations:

| Chapter | Document File | Core Focus & Contents |
| :--- | :--- | :--- |
| **Part I** | [`01-part-1-understanding-ushdrat.md`](./01-part-1-understanding-ushdrat.md) | **Understanding USHDRAT:** The health data fragmentation problem, health-informatics primer (hierarchies, MFL crosswalks, wide vs. long data, Parquet/DuckDB), 6 user personas, and the two end-to-end data journeys. |
| **Part II** | [`02-part-2-orientation-and-functional-map.md`](./02-part-2-orientation-and-functional-map.md) | **Application Orientation & Functional Overview:** Signing in, navigating the Obsidian & Alabaster Workbench, role matrices, live screenshots with callouts, and the complete 16-module functional inventory. |
| **Part III** | [`03-part-3-step-by-step-user-guide.md`](./03-part-3-step-by-step-user-guide.md) | **Step-by-Step User & Operational Guide:** The practical SOP manual covering all 17 end-to-end workflows (account, catalog, file upload wizard, database import, MFL crosswalks, harmonised upload, DHIS2 sync, indicator builder, facility mart, Chart Studio, dashboards, and background scheduler). |
| **Part IV** | [`04-part-4-data-management-and-ingestion.md`](./04-part-4-data-management-and-ingestion.md) | **Data Management & Ingestion Explained:** Dataset lifecycle, 3-step file upload wizard, non-destructive column type conversion (the 95% date rule), DuckDB Parquet storage, and safe sampling. |
| **Part V** | [`05-part-5-external-integration-harmonisation.md`](./05-part-5-external-integration-harmonisation.md) | **External Data Integration & Health-Data Harmonisation:** External database connectors, Master Facility List crosswalks, DHIS2 interoperability, and the dynamic DuckDB wide-to-long unpivoting ETL engine. |
| **Part VI** | [`06-part-6-analytics-indicators-reporting.md`](./06-part-6-analytics-indicators-reporting.md) | **Analytics, Indicators and Reporting:** Health indicators & formulas, the 6-stage DuckDB Facility Analytics Mart (`data_full.parquet`), AST dynamic chart querying (jOOQ & DuckDB), and composable executive dashboards. |
| **Part VII** | [`07-part-7-scheduling-jobs-administration.md`](./07-part-7-scheduling-jobs-administration.md) | **Scheduling, Jobs and Administration:** Background automation & job orchestration (`ThreadPoolTaskScheduler`, single-instance lock, `SKIPPED_OVERLAP`), team governance, 7-day invitation tokens, granular sharing, and personal access tokens. |
| **Part VIII** | [`08-part-8-technical-architecture-explained.md`](./08-part-8-technical-architecture-explained.md) | **Technical Architecture Explained:** System topology, Angular 22 Signals, Spring Boot 3.4 modular monolith, Dual Data Engine (PostgreSQL + DuckDB/Parquet), and cryptographic continuity. |
| **Part IX** | [`09-part-9-troubleshooting-and-reference.md`](./09-part-9-troubleshooting-and-reference.md) | **Troubleshooting and Practical Reference:** RFC 7807 problem details, standard HTTP status codes, symptom-to-solution matrix, and known system boundaries & limitations. |
| **Part X** | [`10-part-10-glossary-and-visual-workflows.md`](./10-part-10-glossary-and-visual-workflows.md) | **Glossary and Visual Workflow References:** Comprehensive three-tier glossary (Health Informatics, Data & Analytics, Technical Platform) and 7 authoritative Mermaid architecture and pipeline diagrams. |

---

## 4. Recommended Reading Paths

Depending on your role and objectives, we recommend following one of four structured reading paths:

```mermaid
flowchart TD
    START(["Start Reading USHDRAT Handbook"]) --> CHOOSE{"What Is Your Primary Role?"}

    CHOOSE -->|Public Health Analyst / New User| P1["Path 1: Health Analyst Path\nRead: Part I -> Part II -> Part VI -> Part X"]
    CHOOSE -->|Data Manager / Health Info Officer| P2["Path 2: Data Manager Path\nRead: Part I -> Part II -> Part IV -> Part V -> Part VI -> Part X"]
    CHOOSE -->|System Administrator| P3["Path 3: System Administrator Path\nRead: Part II -> Part VII -> Part VIII -> Part IX -> Part X"]
    CHOOSE -->|Software Engineer / Architect| P4["Path 4: Technical Architect Path\nRead: Part I -> Part II (Level 2) -> Part VIII -> Part X -> All Chapters"]
```

### Path 1: Public Health Analysts & New Users
* **Goal:** Learn how to navigate USHDRAT, explore available health datasets, compose arithmetic indicators, and build interactive charts and dashboards.
* **Recommended Sequence:**
  1. [`Part I: Understanding USHDRAT`](./01-part-1-understanding-ushdrat.md) — Essential reading to understand the 4-tier hierarchy, MFL concepts, and indicator logic.
  2. [`Part II: Application Orientation`](./02-part-2-orientation-and-functional-map.md) — Master the workbench layout, navigation groups, and workspace overview.
  3. [`Part VI: Analytics, Indicators & Reporting`](./06-part-6-analytics-indicators-reporting.md) — Learn how to construct maternal/child health rates, query the Facility Mart, and design executive dashboards.
  4. [`Part III: Step-by-Step User Guide`](./03-part-3-step-by-step-user-guide.md) (Workflows 5–6 and 13–16) — Practical SOPs for dataset exploration, indicators, marts, charts, and dashboards.
  5. [`Part X: Glossary & Visual Workflows`](./10-part-10-glossary-and-visual-workflows.md) — Health-informatics and technical definitions reference.

### Path 2: Data Managers & Health Information Officers
* **Goal:** Master routine data ingestion, upload wide clinic spreadsheets, map unlinked facilities to the Master Facility List, synchronize DHIS2 data, and compile the consolidated Facility Analytics Mart.
* **Recommended Sequence:**
  1. [`Part I: Understanding USHDRAT`](./01-part-1-understanding-ushdrat.md) — Master the difference between Wide and Long formats and Journey B.
  2. [`Part II: Application Orientation`](./02-part-2-orientation-and-functional-map.md) — Understand access roles and the Ingestion pipeline group.
  3. [`Part IV: Data Management & Ingestion`](./04-part-4-data-management-and-ingestion.md) — Detailed guide to the File Wizard, Database Import, and Parquet storage.
  4. [`Part V: External Data Integration & Harmonisation`](./05-part-5-external-integration-harmonisation.md) — Master MFL crosswalks, DHIS2 sync, and DuckDB wide-to-long unpivoting.
  5. [`Part VI: Analytics, Indicators & Reporting`](./06-part-6-analytics-indicators-reporting.md) — Explore the 6-stage Facility Analytics Mart compilation pipeline.
  6. [`Part X: Glossary & Visual Workflows`](./10-part-10-glossary-and-visual-workflows.md) — Reference for MFL, unpivot ETL, and data element concepts.

### Path 3: System Administrators
* **Goal:** Manage enterprise security, provision user accounts, invite team collaborators, configure recurring cron scheduler jobs, monitor execution logs, and audit API access tokens.
* **Recommended Sequence:**
  1. [`Part II: Application Orientation`](./02-part-2-orientation-and-functional-map.md) (Sections 1–3) — Understand authentication, default bootstrap accounts, and RBAC matrix.
  2. [`Part VII: Scheduling, Jobs & Administration`](./07-part-7-scheduling-jobs-administration.md) — Complete operational guide to Job Scheduler, Teams, and Profile/Token management.
  3. [`Part III: Step-by-Step User Guide`](./03-part-3-step-by-step-user-guide.md) (Workflows 3, 4, and 17) — Practical SOPs for API tokens, team governance, and background job scheduling.
  4. [`Part VIII: Technical Architecture Explained`](./08-part-8-technical-architecture-explained.md) — Service deployment, Docker runtime, and memory ergonomics.
  5. [`Part IX: Troubleshooting & Practical Reference`](./09-part-9-troubleshooting-and-reference.md) — Operational recovery guides for database reconnection, scheduler locks, and sync failures.
  6. [`Part X: Glossary & Visual Workflows`](./10-part-10-glossary-and-visual-workflows.md) — Macro architecture and container runtime topology diagrams.

### Path 4: Software Engineers & Technical Architects
* **Goal:** Understand the dual-state consistency model, virtual threads concurrency, Spring Boot modular architecture, DuckDB in-process JNI queries, and Angular 22 Signals data flow.
* **Recommended Sequence:**
  1. [`Part I: Understanding USHDRAT`](./01-part-1-understanding-ushdrat.md) (Sections 2 & 4) — High-level data journeys and storage rationale.
  2. [`Part II: Application Orientation`](./02-part-2-orientation-and-functional-map.md) — Read all **Level 2 (Behind-the-Scenes)** sections for the 16 application modules.
  3. [`Part VI: Analytics, Indicators & Reporting`](./06-part-6-analytics-indicators-reporting.md) — Inspect AST query compilation and DuckDB vectorized execution.
  4. [`Part VII: Scheduling, Jobs & Administration`](./07-part-7-scheduling-jobs-administration.md) — Review job concurrency locking and the runtime RBAC evaluation tree.
  5. [`Part VIII: Technical Architecture Explained`](./08-part-8-technical-architecture-explained.md) — Deep architectural dive into the Modular Monolith, Dual Data Engine, and Memory Ergonomics.
  6. [`Part IX: Troubleshooting & Practical Reference`](./09-part-9-troubleshooting-and-reference.md) — System boundaries, memory budgets, and error diagnostics.
  7. [`Part X: Glossary & Visual Workflows`](./10-part-10-glossary-and-visual-workflows.md) — Complete visual state machines, ETL sequences, and system topologies.

---

## 5. Application Screen & Feature Directory

The following directory maps every screen in the USHDRAT application from the user's perspective, linking each visual module to its purpose, navigation route, and handbook chapter:

| Application Group | Screen Name | User's Primary Goal | Application URL | Handbook Chapter |
| :--- | :--- | :--- | :--- | :--- |
| **Workspace & Orientation** | Workspace Overview | View high-level metrics, recent datasets, saved charts, and quick-start links | `/workspace` | [`Part II (§4.1)`](./02-part-2-orientation-and-functional-map.md#41-workspace-overview) |
| **Workspace & Orientation** | User Sign In | Authenticate into the platform using email and password | `/auth/login` | [`Part II (§4.2)`](./02-part-2-orientation-and-functional-map.md#42-authentication--account-recovery-screens) |
| **Workspace & Orientation** | User Registration | Create a self-service institutional user account | `/auth/register` | [`Part II (§4.2)`](./02-part-2-orientation-and-functional-map.md#42-authentication--account-recovery-screens) |
| **Workspace & Orientation** | Forgot Password | Request an automated password reset link via email | `/auth/forgot-password` | [`Part II (§4.2)`](./02-part-2-orientation-and-functional-map.md#42-authentication--account-recovery-screens) |
| **Workspace & Orientation** | Reset Password | Set a new secure account password using a reset token | `/auth/reset-password/:token` | [`Part II (§4.2)`](./02-part-2-orientation-and-functional-map.md#42-authentication--account-recovery-screens) |
| **Dataset Catalog** | Dataset Catalog & Search | Browse, search, filter, and access all published and shared tabular datasets | `/datasets` | [`Part II (§4.3)`](./02-part-2-orientation-and-functional-map.md#43-dataset-catalog--search) |
| **Dataset Catalog** | Dataset Detail & Schema | Inspect dataset rows, preview columns, view data types, and check version history | `/datasets/:slug` | [`Part II (§4.4)`](./02-part-2-orientation-and-functional-map.md#44-dataset-detail-data-preview-schema-dictionary--version-history) |
| **Ingestion Pipelines** | File Ingest Wizard | Upload CSV, Excel, or Parquet files, infer column types, and publish to catalog | `/ingestion/file-upload` | [`Part II (§4.5)`](./02-part-2-orientation-and-functional-map.md#45-staged-file-upload-wizard) |
| **Ingestion Pipelines** | External Database Import | Connect to external SQL databases, inspect schemas, and extract tables | `/ingestion/database` | [`Part II (§4.6)`](./02-part-2-orientation-and-functional-map.md#46-external-relational-database-import) |
| **Ingestion Pipelines** | Facility Mapping Crosswalk | Upload and maintain facility crosswalk dictionaries matching clinic names | `/ingestion/facility-mapping` | [`Part II (§4.7)`](./02-part-2-orientation-and-functional-map.md#47-master-facility-list-mfl-crosswalk-mapping) |
| **Ingestion Pipelines** | Harmonised Facility Upload | Upload wide-format monthly clinic spreadsheets and unpivot them into observations | `/ingestion/harmonized-upload` | [`Part II (§4.8)`](./02-part-2-orientation-and-functional-map.md#48-harmonised-wide-to-long-facility-data-upload) |
| **Ingestion Pipelines** | DHIS2 Sync Studio | Connect to national DHIS2 instances, test credentials, and pull routine health data | `/ingestion/dhis2` | [`Part II (§4.9)`](./02-part-2-orientation-and-functional-map.md#49-dhis2-integration--synchronisation) |
| **Analytics & BI** | Health Indicator Builder | Construct arithmetic health indicator formulas (numerators, denominators, factors) | `/analytics/indicators` | [`Part II (§4.10)`](./02-part-2-orientation-and-functional-map.md#410-arithmetic-health-indicator-builder) |
| **Analytics & BI** | Facility Analytics Mart | Rebuild and query the consolidated wide facility mart and browse administrative units | `/analytics/facility-mart` | [`Part II (§4.11)`](./02-part-2-orientation-and-functional-map.md#411-consolidated-facility-analytics-mart--hierarchy-explorer) |
| **Analytics & BI** | Interactive Chart Studio | Build, customize, filter, and save interactive visual charts (Bar, Line, Pie, etc.) | `/analytics/charts/new`<br>`/analytics/charts/:id` | [`Part II (§4.12)`](./02-part-2-orientation-and-functional-map.md#412-interactive-chart-studio--saved-chart-catalog) |
| **Analytics & BI** | Saved Chart Catalog | Browse, manage, edit, and launch all previously created visual charts | `/analytics/charts` | [`Part II (§4.12)`](./02-part-2-orientation-and-functional-map.md#412-interactive-chart-studio--saved-chart-catalog) |
| **Analytics & BI** | Dashboards & Reports | Assemble multiple charts into responsive grid dashboards with live DuckDB queries | `/analytics/dashboards`<br>`/analytics/dashboards/:id` | [`Part II (§4.13)`](./02-part-2-orientation-and-functional-map.md#413-composable-multi-chart-dashboards--global-filters) |
| **Operations & Governance** | Background Job Scheduler | Schedule, pause, resume, and monitor recurring automated pipeline jobs | `/operations/scheduler` | [`Part II (§4.14)`](./02-part-2-orientation-and-functional-map.md#414-background-job-scheduler--execution-history-monitor) |
| **Operations & Governance** | Teams & Collaboration | Create departmental teams, manage member roles, and send email invitations | `/settings/teams` | [`Part II (§4.15)`](./02-part-2-orientation-and-functional-map.md#415-teams-governance--member-invitations) |
| **Operations & Governance** | User Profile & API Tokens | Update profile details, change passwords, and generate personal API access tokens | `/settings/profile` | [`Part II (§4.16)`](./02-part-2-orientation-and-functional-map.md#416-user-profile-password-management--personal-api-tokens) |

---

*Proceed to [Part I: Understanding USHDRAT](./01-part-1-understanding-ushdrat.md) to explore the health-informatics foundations and core data journeys of the platform.*

