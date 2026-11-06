# USHDRAT Comprehensive Application Handbook, Functional Guide & Technical Explainer

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Authoritative Documentation for Modernized Public Health Intelligence, Health Informatics & Clinical Data Harmonisation*

---

## 1. Executive Purpose & Welcome

Welcome to the **USHDRAT Comprehensive Application Handbook, Functional Guide, and Technical Explainer**. 

The **Unified State Health Data Repository and Analytics Tool (USHDRAT)** is an enterprise-grade health data repository, data harmonization engine, analytical lakehouse, and visualization workbench. Designed specifically to resolve the acute data-fragmentation challenges faced by sub-national health ministries, state primary health care development boards, hospital management boards, and international development partners, USHDRAT serves as the single source of truth for sub-national health indicators.

This handbook is the definitive, authoritative reference manual for the platform. It is structured to serve diverse operational audiences—from frontline Monitoring and Evaluation (M&E) officers entering routine immunization tallies to senior biostatisticians authoring programmatic indicators, and from database administrators orchestrating automated cron synchronizations to enterprise software engineers auditing system internals.

---

## 2. Authoritative Application Baseline

To eliminate ambiguity across development cycles and historical migrations, this handbook establishes the following strict **Authoritative System Baseline**:

```
+---------------------------------------------------------------------------------------------------+
|                                  USHDRAT AUTHORITATIVE BASELINE                                   |
+---------------------------------------------------------------------------------------------------+
|  Client Tier    | Angular 22 (v22.0.0-next.0) | Standalone Components | Signals | NG-ZORRO | ECharts |
|  Server Tier    | Spring Boot 3.4.2           | Java 21 (LTS)         | Spring Security | Flyway    |
|  OLTP Store     | PostgreSQL 16+              | Relational Warehouse  | Flyway V1-V4 Migration    |
|  OLAP Engine    | DuckDB 1.2.2 (Embedded)     | Columnar Vectorized   | Parquet Vault Storage     |
|  File Storage   | Apache Parquet / ZSTD       | Versioned Vaults      | vaults/default/{slug}     |
|  Historical     | Legacy Flask / React        | Read-Only Archival    | (backend/, frontend/)     |
+---------------------------------------------------------------------------------------------------+
```

> [!IMPORTANT]
> **Authoritative Codebase Notice:**  
> All architecture, workflows, API contracts, domain entities, route tables, and user interfaces documented in this handbook correspond strictly to the modernized, production-grade applications located in:
> - **Frontend:** `frontend-angular/` (Modern Angular 22 Workbench, Signals, Tailwind CSS 4, NG-ZORRO, Apache ECharts)
> - **Backend:** `backend-spring/` (Java 21, Spring Boot 3.4.2, Spring Data JPA, Spring Security, Flyway, DuckDB Engine)
>
> The legacy directories `frontend/` (React) and `backend/` (Flask) are preserved solely as historical reference artifacts and are explicitly superseded by this modernized architecture.

---

## 3. How to Use This Handbook (Recommended Reading Paths)

Because USHDRAT bridges clinical health informatics, data warehouse engineering, and executive public health governance, readers approach the platform with varied objectives. Choose the reading pathway tailored to your role:

```mermaid
flowchart TD
    Start([Reader Arrives at Handbook]) --> RoleCheck{What is your primary role?}
    
    RoleCheck -->|Epidemiologist / M&E Officer / Executive| Path1[Path 1: Public Health & Analytics]
    RoleCheck -->|Data Manager / Health Informatician| Path2[Path 2: Data Engineering & ETL]
    RoleCheck -->|Systems Engineer / DevOps / Architect| Path3[Path 3: Engineering & Governance]
    
    Path1 --> P1Docs["Read Parts:
    - 01: Understanding USHDRAT
    - 02: Application Orientation
    - 03-A & 03-B: User Guides
    - 07: Analytics & Indicators
    - 10: Troubleshooting & Glossary"]
    
    Path2 --> P2Docs["Read Parts:
    - 01: Understanding USHDRAT
    - 02: Application Orientation
    - 03-A & 03-B: User Guides
    - 05: Data Management & Ingestion
    - 06: External Integration & ETL
    - 07: Analytics & Indicators
    - 10: Troubleshooting & Glossary"]
    
    Path3 --> P3Docs["Read All Parts 00 through 10
    Focus heavily on:
    - 05: Data Management & Ingestion
    - 06: External Integration & ETL
    - 08: Scheduling & Governance
    - 09: Technical Architecture
    - 10: Troubleshooting & Glossary"]
```

### Path 1: New Users, Epidemiologists & M&E Officers
* **Focus:** Navigating the interface, browsing public health datasets, exploring statistical distributions, authoring complex indicators, and building visual dashboards.
* **Recommended Sequence:**
  1. [`01-PART-I-UNDERSTANDING-USHDRAT.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/01-PART-I-UNDERSTANDING-USHDRAT.md) — High-Level Purpose, The Two Pathways, Health Ecosystem Context.
  2. [`02-PART-II-APPLICATION-ORIENTATION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/02-PART-II-APPLICATION-ORIENTATION.md) — UI Layout, Daylight Workbench Design System, Navigation Shell.
  3. [`03-PART-III-A-USER-GUIDE-AUTH-INGESTION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/03-PART-III-A-USER-GUIDE-AUTH-INGESTION.md) — Authentication, Workspace, File Uploads.
  4. [`04-PART-III-B-USER-GUIDE-ANALYTICS-ADMIN.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/04-PART-III-B-USER-GUIDE-ANALYTICS-ADMIN.md) — Chart Studio, Interactive Dashboards, Indicator Creation.
  5. [`07-PART-VI-ANALYTICS-INDICATORS-REPORTING.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/07-PART-VI-ANALYTICS-INDICATORS-REPORTING.md) — Mathematical Formulation of Clinical Indicators & Mart Queries.
  6. [`10-PART-IX-X-TROUBLESHOOTING-AND-GLOSSARY.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/10-PART-IX-X-TROUBLESHOOTING-AND-GLOSSARY.md) — Common FAQs and Health Informatics Domain Glossary.

### Path 2: Data Managers & Health Informatics Specialists
* **Focus:** Master Facility List (MFL) alignment, crosswalk mapping, wide-to-long clinical unpivoting, DHIS2 synchronization, external SQL database ingestion, and schema evolution.
* **Recommended Sequence:**
  1. [`01-PART-I-UNDERSTANDING-USHDRAT.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/01-PART-I-UNDERSTANDING-USHDRAT.md) — Deep dive into the 4-tier hierarchy and the Two Complementary Data Pathways.
  2. [`02-PART-II-APPLICATION-ORIENTATION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/02-PART-II-APPLICATION-ORIENTATION.md) — Workbench tools overview.
  3. [`03-PART-III-A-USER-GUIDE-AUTH-INGESTION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/03-PART-III-A-USER-GUIDE-AUTH-INGESTION.md) — Ingestion Studio walkthrough.
  4. [`05-PART-IV-DATA-MANAGEMENT-AND-INGESTION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/05-PART-IV-DATA-MANAGEMENT-AND-INGESTION.md) — Parquet Vaults, schema inference, versioning (`v1`, `v2`), and metadata management.
  5. [`06-PART-V-EXTERNAL-INTEGRATION-AND-ETL.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/06-PART-V-EXTERNAL-INTEGRATION-AND-ETL.md) — MFL crosswalking, fuzzy matching, DHIS2 API syncing, and wide-format ETL.
  6. [`07-PART-VI-ANALYTICS-INDICATORS-REPORTING.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/07-PART-VI-ANALYTICS-INDICATORS-REPORTING.md) — 6-Stage Facility Analytics Mart generation mechanics.
  7. [`10-PART-IX-X-TROUBLESHOOTING-AND-GLOSSARY.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/10-PART-IX-X-TROUBLESHOOTING-AND-GLOSSARY.md) — Ingestion failure resolutions and definitions.

### Path 3: Platform Administrators, Architects & DevOps Engineers
* **Focus:** End-to-end technical internals, Spring Security RBAC, multi-tenant team sharing, DuckDB embedded engine concurrency, atomic Parquet file swaps, Cron job scheduling, and production operations.
* **Recommended Sequence:**
  - Read all chapters comprehensively: **`00-INDEX.md` through `10-PART-IX-X-TROUBLESHOOTING-AND-GLOSSARY.md`**.
  - Pay rigorous attention to [`08-PART-VII-SCHEDULING-AND-GOVERNANCE.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/08-PART-VII-SCHEDULING-AND-GOVERNANCE.md) and [`09-PART-VIII-TECHNICAL-ARCHITECTURE.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/09-PART-VIII-TECHNICAL-ARCHITECTURE.md).

---

## 4. Complete Master Table of Contents

The handbook comprises 10 comprehensive volumes located within `docs/handbook/`:

| Chapter File | Title & Core Subject Matter | Target Audience |
| :--- | :--- | :--- |
| **[`00-INDEX.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/00-INDEX.md)** | **Master Index & Reading Architecture**<br>Central table of contents, authoritative baseline statements, role-based reading itineraries, and end-to-end system topology map. | All Stakeholders |
| **[`01-PART-I-UNDERSTANDING-USHDRAT.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/01-PART-I-UNDERSTANDING-USHDRAT.md)** | **Part I: Understanding USHDRAT**<br>High-level vision, state public health informatics context (Bauchi State model), the 4-tier hierarchy, the 7 health domains, the Two Data Pathways (Lakehouse vs. Warehouse), and stakeholder personas. | All Stakeholders |
| **[`02-PART-II-APPLICATION-ORIENTATION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/02-PART-II-APPLICATION-ORIENTATION.md)** | **Part II: Application Orientation & Workbench Layout**<br>Tour of the Obsidian & Alabaster Daylight Workbench design system, navigation bar, sidebar menus, global search, and responsive layout primitives. | End Users & Analysts |
| **[`03-PART-III-A-USER-GUIDE-AUTH-INGESTION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/03-PART-III-A-USER-GUIDE-AUTH-INGESTION.md)** | **Part III-A: User Guide — Authentication & Ingestion Studio**<br>User registration, JWT login, personal access tokens, file uploads (CSV, Excel, Parquet), external SQL connectors (Postgres, MySQL, MSSQL, SQLite), and DHIS2 Web API synchronizations. | M&E Officers, Data Managers |
| **[`04-PART-III-B-USER-GUIDE-ANALYTICS-ADMIN.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/04-PART-III-B-USER-GUIDE-ANALYTICS-ADMIN.md)** | **Part III-B: User Guide — Analytics, Indicators & Governance**<br>Dataset Catalog and Data Explorer, Chart Studio authoring (Bar, Line, Area, Scatter, Pie), Executive Dashboards, Indicator formula builder, and Team collaboration. | Analysts, Epidemiologists, Admins |
| **[`05-PART-IV-DATA-MANAGEMENT-AND-INGESTION.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/05-PART-IV-DATA-MANAGEMENT-AND-INGESTION.md)** | **Part IV: Data Management, Lakehouse & Ingestion Studio**<br>Deep dive into Apache Parquet vault storage, DuckDB schema inference, column statistics calculation, version appending (`v1`, `v2`, `v3`), and Data Dictionary metadata management. | Data Engineers, Informaticians |
| **[`06-PART-V-EXTERNAL-INTEGRATION-AND-ETL.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/06-PART-V-EXTERNAL-INTEGRATION-AND-ETL.md)** | **Part V: External Integration, Master Facility Crosswalks & ETL**<br>Master Facility List (MFL) resolution, string distance fuzzy matching, wide-to-long clinical unpivoting into PostgreSQL `data_value`, and automated DHIS2 analytics synchronization. | Integrators, Health Informaticians |
| **[`07-PART-VI-ANALYTICS-INDICATORS-REPORTING.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/07-PART-VI-ANALYTICS-INDICATORS-REPORTING.md)** | **Part VI: Analytics Engine, Indicator Formulas & Facility Mart**<br>Detailed technical breakdown of the 6-Stage Facility Analytics Mart Engine, dynamic SQL pivoting, arithmetic formula compilation, and `data_full.parquet` generation. | Data Analysts, Engineers |
| **[`08-PART-VII-SCHEDULING-AND-GOVERNANCE.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/08-PART-VII-SCHEDULING-AND-GOVERNANCE.md)** | **Part VII: Automation, Scheduling, Security & Governance**<br>Cron task scheduling, execution run logging, overlap prevention, Spring Security stateless JWTs, Werkzeug scrypt hashing, and multi-tenant resource sharing matrices. | Administrators, Security Officers |
| **[`09-PART-VIII-TECHNICAL-ARCHITECTURE.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/09-PART-VIII-TECHNICAL-ARCHITECTURE.md)** | **Part VIII: Deep Technical Architecture & Operational Guide**<br>Internal subsystem architectures, Spring Boot service layer, DuckDB thread safety, Angular 22 Signals & CSS cascade layers, Docker multi-container topology, and deployment procedures. | Software Engineers, Architects |
| **[`10-PART-IX-X-TROUBLESHOOTING-AND-GLOSSARY.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/10-PART-IX-X-TROUBLESHOOTING-AND-GLOSSARY.md)** | **Parts IX & X: Troubleshooting Runbook & Informatics Glossary**<br>Comprehensive error remediation matrices, diagnostic checklists, DuckDB locks resolution, and an extensive domain glossary of public health and technical terms. | All Stakeholders |

---

## 5. Master High-Level System Map

The following architecture diagram illustrates how users interact with the Angular 22 Daylight Workbench across its primary operational modules, and how those interactions flow through the Spring Boot API, transactional persistence, columnar OLAP acceleration, and external health data providers:

```mermaid
flowchart TB
    subgraph CLIENT_TIER["Client Tier (frontend-angular) — Angular 22 Daylight Workbench"]
        direction TB
        UI_AUTH["Authentication Shell\n(/auth/login, /register, /reset)"]
        
        subgraph WORKBENCH["Authenticated Workbench Shell (/app-shell)"]
            UI_WS["Workspace Overview\n(/workspace)"]
            UI_CAT["Dataset Catalog & Explorer\n(/datasets, /datasets/:slug)"]
            
            subgraph INGEST_STUDIO["Ingestion Studio"]
                UI_FILE["File Ingestion\n(/ingestion/file-upload)"]
                UI_DB["SQL DB Connect\n(/ingestion/database)"]
                UI_DHIS["DHIS2 Sync\n(/ingestion/dhis2)"]
                UI_MAP["MFL Mapping\n(/ingestion/facility-mapping)"]
                UI_HARM["Harmonized Upload\n(/ingestion/harmonized-upload)"]
            end
            
            subgraph ANALYTICS_STUDIO["Analytics & Visualization Studio"]
                UI_CHART["Chart Studio (ECharts)\n(/analytics/charts)"]
                UI_DASH["Dashboards\n(/analytics/dashboards)"]
                UI_IND["Indicator Builder\n(/analytics/indicators)"]
                UI_MART["Facility Mart Admin\n(/analytics/facility-mart)"]
            end
            
            subgraph OPS_GOV["Operations & Governance"]
                UI_SCHED["Scheduler Monitor\n(/operations/scheduler)"]
                UI_TEAMS["Teams & Multi-Tenancy\n(/settings/teams)"]
                UI_PROF["Profile & API Tokens\n(/settings/profile)"]
            end
        end
    end

    subgraph API_GATEWAY["API & Application Gateway"]
        direction TB
        SPRING_SEC["Spring Security Filter Chain\n(Stateless JWT & Bearer Authentication)"]
        REST_CTRL["Spring Boot 3.4.2 REST Controllers\n(/api/v1/datasets, /ingestion, /analytics, /scheduler)"]
    end

    subgraph CORE_SERVICES["Backend Core Service Layer (backend-spring)"]
        direction TB
        SRV_CAT["DatasetCatalogService\n(Schema Inference, Stats)"]
        SRV_ING["IngestionService\n(Multi-Format Parsers, Unpivoter)"]
        SRV_MART["FacilityAnalyticsMartEngine\n(6-Stage ETL Compiler)"]
        SRV_IND["IndicatorFormulaCompiler\n(Arithmetic Formula Parser)"]
        SRV_SCHED["JobExecutionOrchestrator\n(TaskScheduler, Overlap Guard)"]
        SRV_MFL["BulkFacilityResolver\n(In-Memory MFL Matching)"]
    end

    subgraph STORAGE_TIER["Hybrid Storage & Compute Tier"]
        direction TB
        
        subgraph OLTP["Relational OLTP (PostgreSQL 16)"]
            DB_META["Metadata & Catalog\n(dataset, columns, category, tags)"]
            DB_IDENTITY["RBAC & Multi-Tenancy\n(user, roles, app_team, user_shares)"]
            DB_CLINICAL["Normalized Clinical Observations\n(data_value, data_element, period_type)"]
            DB_HIERARCHY["Administrative Hierarchy\n(organisation_unit: State->LGA->Ward->Facility)"]
            DB_SCHED["Job Schedules & Logs\n(scheduled_jobs, job_executions)"]
        end
        
        subgraph OLAP["Vectorized OLAP & Storage"]
            DUCKDB[("Embedded DuckDB 1.2.2\nIn-Process Analytics Engine")]
            VAULT[("Apache Parquet Lakehouse Vault\n(vaults/default/{slug}.parquet)\nZSTD Compressed")]
            MART_PARQUET[("Master Facility Mart\n(vaults/default/data_full.parquet)")]
        end
    end

    subgraph EXTERNAL_SYSTEMS["External Health Ecosystem Data Sources"]
        EXT_SQL[("External SQL Databases\nPostgres, MySQL, MSSQL, SQLite")]
        EXT_DHIS2["National / State DHIS2 Instances\n(HMIS Web API v2.36+)"]
        EXT_FILES["Routine Facility Spreadsheets\n(.csv, .xlsx, .parquet)"]
    end

    %% Client to Gateway
    UI_AUTH -->|POST credentials| SPRING_SEC
    WORKBENCH -->|Bearer JWT HTTP Requests| SPRING_SEC
    SPRING_SEC --> REST_CTRL

    %% Controllers to Services
    REST_CTRL --> SRV_CAT
    REST_CTRL --> SRV_ING
    REST_CTRL --> SRV_MART
    REST_CTRL --> SRV_IND
    REST_CTRL --> SRV_SCHED
    REST_CTRL --> SRV_MFL

    %% Ingestion from External
    EXT_FILES -.->|Upload stream| SRV_ING
    EXT_SQL -.->|JDBC Extract| SRV_ING
    EXT_DHIS2 -.->|REST Web API Sync| SRV_ING

    %% Service to Storage
    SRV_CAT --> DB_META
    SRV_CAT <--> DUCKDB
    SRV_ING --> DB_CLINICAL
    SRV_ING --> VAULT
    SRV_MFL <--> DB_HIERARCHY
    SRV_SCHED --> DB_SCHED

    %% Mart compilation
    SRV_MART -->|Stage 1 & 2: Extract| DB_CLINICAL
    SRV_MART -->|Stage 1 & 2: Extract| DB_HIERARCHY
    SRV_MART -->|Stage 3: Pivot & Stage 4: Indicators| DUCKDB
    DUCKDB -->|Stage 5 & 6: Denormalize & Export| MART_PARQUET
    MART_PARQUET -->|Register as Lakehouse Dataset| DB_META

    %% Analytics execution
    DUCKDB <-->|Zero-Copy Column Scan| VAULT
    DUCKDB <-->|Zero-Copy Column Scan| MART_PARQUET
    SRV_CAT -->|Aggregated Visual Slices| UI_CHART
    SRV_CAT -->|Metric Series| UI_DASH
```

---

*Proceed to [`01-PART-I-UNDERSTANDING-USHDRAT.md`](file:///Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat/docs/handbook/01-PART-I-UNDERSTANDING-USHDRAT.md) for the foundational introduction to USHDRAT's public health mission, institutional context, and data pathways.*

