# Part I: Understanding USHDRAT

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Foundational Concepts, Public Health Context, Data Lifecycles, and Stakeholder Architecture*

---

## 1. What USHDRAT Is & The Problem It Solves

The **Unified State Health Data Repository and Analytics Tool (USHDRAT)** is an enterprise health data repository, clinical data harmonization engine, analytical lakehouse, and visualization workbench. 

It was engineered specifically to solve one of the most persistent and damaging structural challenges in public health administration: **the severe fragmentation of health data across disparate, uncoordinated systems at the sub-national (state and district) level**.

### 1.1 The Real-World Public Health Problem: Fragmentation in State Health Systems

In developing health ecosystems—modeled concretely in USHDRAT around the operational context of **Bauchi State, Nigeria** and its **State Health Commission**—vital health information does not live in a single centralized system. Instead, it is scattered across dozens of disconnected programs, vertical disease initiatives, external funding partners, paper ledgers, and ad-hoc spreadsheets.

```mermaid
flowchart TD
    subgraph SILOS["The Fragmented Sub-National Health Information Landscape"]
        direction TB
        S1["Maternal & Child Health\n(Monthly Excel Spreadsheets / NHMIS)"]
        S2["HIV/AIDS Disease Program\n(NHDARS Partner Workbooks)"]
        S3["Routine Immunization\n(Weekly Tally Sheets & Outreach Registers)"]
        S4["Hospital EMR Systems\n(Local MySQL, PostgreSQL, MSSQL, SQLite)"]
        S5["National Aggregate HMIS\n(Federal DHIS2 Web Instances)"]
    end

    SILOS -->|Conflicting Clinic Names, Incompatible IDs, Broken Rows| TRAP["The Health Data Trap"]

    subgraph TRAP["The Health Data Trap & Operational Bottlenecks"]
        T1["Manual Copy-Pasting in Excel: Severe formula corruption and file truncation"]
        T2["Ghost Facilities & Double Counting: Same clinic counted 3 times under different spellings"]
        T3["Format Incompatibility: Wide spreadsheets cannot join with normalized databases"]
        T4["Decision Latency (6-8 Weeks): By the time numbers are reconciled, disease outbreaks have spread"]
    end

    TRAP -->|Unification, Validation, Automated Crosswalks, Columnar Analytics| USHDRAT["USHDRAT Single Source of Truth"]
```

To understand why this happens, consider the everyday operational reality of a State Epidemiologist or a Monitoring & Evaluation (M&E) Director in Bauchi State:

1. **Vertical Disease Silos:** The National HIV/AIDS Data Aggregation and Reporting System (**NHDARS**) tracks anti-retroviral therapy and viral suppression using custom partner spreadsheets. At the same time, the Reproductive Health unit tracks Antenatal Care (**ANC**) and facility deliveries through monthly National Health Management Information System (**NHMIS**) summary registers. Although both programs operate inside the exact same physical Primary Health Centers, their data travels through completely separate bureaucratic pipelines and is stored on separate computers.
2. **Incompatible Facility Identifiers:** A clinic located in Alkaleri Local Government Area (LGA) might be recorded in the HIV program's workbook as `"Gorondo MCH"`. In the maternal health register, a nurse writes `"PHC Gorondo"`. In the federal DHIS2 database, the same clinic is identified only by an 11-character alphanumeric code (`"q8Z1bN9x0Lp"`), while on the state payroll ledger it is indexed as `"BAU-HF-000971"`. Because there is no automated master crosswalk, merging these files requires days of tedious manual lookup.
3. **Format Mismatches (Wide vs. Long Data):** Health facility officers record monthly numbers in **wide-format spreadsheets** (where each clinic gets one row, and 40 different disease metrics stretch horizontally across 40 columns). However, relational databases and aggregate analytics tools require **long-format normalized data** (where each measurement is an individual row: `Clinic + Month + Indicator Name + Value`). Reconciling these formats by hand in Microsoft Excel routinely causes crashed workbooks, broken VLOOKUP formulas, and truncated rows.
4. **Severe Reporting Latency:** When the State Commissioner of Health asks a fundamental operational question—*“What percentage of pregnant women who attended their first Antenatal Care visit (ANC 1) in Alkaleri LGA actually completed their fourth visit (ANC 4) this quarter?”*—analysts must spend weeks tracking down separate files, standardizing facility names, writing manual formulas, and resolving discrepancies. By the time an answer is produced, the operational window to allocate resources has closed.

### 1.2 The Core Solution Provided by USHDRAT

USHDRAT eliminates this manual chaos by acting as an automated digital clearinghouse and high-speed lakehouse:
* **Master Facility Crosswalks:** Automatically maps messy clinic names and external partner codes to an authoritative Master Facility List (MFL) using deterministic matching algorithms.
* **Automated Wide-to-Long Harmonisation:** Ingests wide monthly facility spreadsheets, validates reporting periods, and unpivots them into standardized longitudinal observations stored in PostgreSQL.
* **Dual Columnar Storage & Vectorized Querying:** Employs Apache Parquet files and an embedded, in-process DuckDB engine to execute complex aggregations across hundreds of thousands of records typically in low-millisecond to sub-second runtimes (hardware- and query-dependent benchmark).
* **Dynamic Health Indicator Compilation:** Enables health statisticians to define standard mathematical indicators (such as *ANC 4 Retention Rate = (ANC 4 ÷ ANC 1) × 100*) using an intuitive visual formula builder, automatically calculating these rates during analytical mart builds.
* **Democratic Business Intelligence (BI):** Empowers public health staff to generate interactive charts (Bar, Line, Area, Pie, Scatter) and assemble multi-chart dashboards without requiring expensive third-party licensing or specialized software engineering skills.

---

## 2. Plain-English Primer on Health-Informatics & Data Concepts

Before navigating the software, it is vital to understand the foundational health-informatics concepts that govern how USHDRAT structures, harmonizes, and calculates public health data.

### 2.1 Health Administrative Hierarchy (Organisation Units)

A state health system is organized like a family tree. Every healthcare event (a child receiving a polio vaccine, a mother attending a prenatal checkup, or a patient being tested for malaria) takes place at a specific physical location that belongs to a strict geographic and administrative hierarchy.

In USHDRAT, this hierarchy consists of **four standardized levels**:

```
[Level 1: State]                  Bauchi State
                                       |
[Level 2: LGA]                  Alkaleri LGA
                                       |
[Level 3: Ward]                   Pali Ward
                                       |
[Level 4: Facility]      Gorondo Primary Health Center
```

* **Level 1 — State:** The top administrative entity (e.g., *Bauchi State*). Sets health policy, allocates state budgets, and coordinates with international development partners.
* **Level 2 — Local Government Area (LGA) / District:** The district administrative division (e.g., *Alkaleri*, *Bauchi*, *Katagum*). Supervises primary healthcare centers and coordinates disease surveillance within its borders. Bauchi State contains 20 LGAs.
* **Level 3 — Ward:** The community-level electoral and catchment zone within an LGA (e.g., *Pali*, *Gar*, *Gwaram*). Wards group villages and neighborhoods together for health outreach and vaccine campaigns.
* **Level 4 — Health Facility:** The actual physical clinic, hospital, dispensary, or health post where healthcare is delivered to citizens (e.g., *Gorondo Primary Health Center*).

> **Pre-Seeded Operational Reference Baseline:**  
> USHDRAT includes a pre-seeded reference baseline of the administrative hierarchy of **Bauchi State, Nigeria**, comprising **844 organisation units** across all 4 levels (State, 20 LGAs, Wards, and Primary Healthcare Facilities), bundled in `bauchi_organisation_hierarchy.csv` and loaded idempotently by `PlatformBootstrapRunner`.

---

### 2.2 The Master Facility List (MFL) & Facility Mapping Crosswalks

One of the most frequent reasons health statistics fail is the **naming discrepancy problem**. In the real world, the same physical clinic is referred to differently depending on who is reporting:
* The facility nurse writes: `"PHC Gorondo"`
* The HIV partner workbook records: `"Gorondo MCH Clinic"`
* The National DHIS2 server indexes: `"s5DPBsdoE8b"`
* The Ministry of Health inventory codes: `"BAU-AL-0042"`

If an analyst attempts to join these datasets using simple computer matching, the software assumes these are four completely different clinics. 

To solve this, USHDRAT uses a **Master Facility List (MFL)** and **Facility Mapping Crosswalks**. Think of a crosswalk as a **bilingual translation dictionary**:

| Master Facility ID | Authoritative MFL Name | State | LGA | Ward | External Program Code / Alias | Source Program |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| `1042` | **Gorondo Primary Health Center** | Bauchi | Alkaleri | Pali | `"Gorondo MCH Clinic"` | NHDARS HIV |
| `1042` | **Gorondo Primary Health Center** | Bauchi | Alkaleri | Pali | `"s5DPBsdoE8b"` | DHIS2 National |
| `1042` | **Gorondo Primary Health Center** | Bauchi | Alkaleri | Pali | `"PHC Gorondo"` | Routine Monthly NHMIS |

When a monthly report is ingested into USHDRAT, the system uses this crosswalk dictionary to translate whatever alias appears in the file into the authoritative `Master Facility ID`. As a result, data from every program attaches cleanly to the exact same physical facility.

---

### 2.3 Data Elements vs. Calculated Health Indicators

In public health surveillance, it is critical to distinguish between a **raw count** and a **calculated rate**:

```
+--------------------------------------------------------------------------------------------------+
|                            DATA ELEMENTS vs. HEALTH INDICATORS                                   |
+--------------------------------------------------------------------------------------------------+
|  RAW DATA ELEMENTS (Direct Counts Recorded at Facility)                                          |
|  - ANC 1st Visit (Women registering for antenatal care):              310 women                  |
|  - ANC 4th Visit (Women completing recommended 4 visits):             208 women                  |
+--------------------------------------------------------------------------------------------------+
                                                |
                                                v
+--------------------------------------------------------------------------------------------------+
|  CALCULATED HEALTH INDICATOR (Meaningful Performance Measure)                                    |
|  - Formula:  (ANC 4th Visits / ANC 1st Visits) * 100                                             |
|  - Calculation: (208 / 310) * 100                                                                |
|  - Result:    67.10% ANC 4 to ANC 1 Utilization Ratio                                            |
|  - Interpretation: Illustrative cross-sectional service utilization ratio comparing aggregate   |
|                   fourth visits against first visits within the reporting period.                |
+--------------------------------------------------------------------------------------------------+
```

1. **Data Element (The Raw Measurement):** A raw number counted directly in a facility register. Examples include: *Number of children receiving Pentavalent-1 vaccine*, *Number of confirmed malaria cases treated with ACT*, or *Number of pregnant women attending their 1st ANC visit*. Data elements are factual observations, but alone they do not tell you how well the health system is performing.
2. **Health Indicator (The Performance Metric):** A mathematical formula that combines two or more data elements—frequently dividing a numerator by a denominator and multiplying by a standard factor (such as 100 for a percentage, or 10,000 for a population rate). Indicators answer operational questions: *“What is our clinic delivery rate?”*, *“What is our vaccine dropout rate?”*, or *“What is our treatment cure rate?”*

USHDRAT provides a visual **Arithmetic Health Indicator Builder** that allows non-programmers to define these formulas using modular mathematical building blocks.

---

### 2.4 Reporting Periods & Cadences

Health data is collected on standardized reporting schedules known as **cadences**. USHDRAT supports seven standard period types:

| Period Type ID | Cadence Name | Standard Format Example | Typical Public Health Use Case |
| :---: | :--- | :--- | :--- |
| `1` | **Daily** | `2026-11-06` | Disease outbreak tracking (Cholera, Lassa Fever, COVID-19) |
| `2` | **Weekly** | `2026-W44` | Integrated Disease Surveillance and Response (IDSR) |
| `3` | **Monthly** | `2026-10` | Routine facility service summary (NHMIS, Maternal & Child Health) |
| `4` | **Quarterly** | `2026-Q3` | Programmatic reviews, donor grant reporting, stock audits |
| `5` | **Yearly** | `2026` | Annual state health statistical reports, multi-year trend analysis |
| `6` | **SixMonthly** | `2026-S1` | Mid-term strategic reviews, biannual nutritional surveys |
| `7` | **Bimonthly** | `2026-B1` | Specialized pharmaceutical and supply chain distribution cycles |

When observations are ingested into USHDRAT, each measurement is explicitly bound to a period type and a normalized date string (e.g., `2026-10-01`), guaranteeing temporal consistency across all charts and analytical tables.

---

### 2.5 Wide Spreadsheets vs. Long Observations vs. Pivoted Data Marts

Understanding how USHDRAT transforms data between **Wide format** and **Long format** is essential to understanding the platform's core architecture:

#### Step 1: The Input (Wide Spreadsheet)
Facility staff record monthly numbers in wide spreadsheets because they are easy for humans to read and type into:

| Facility Name | LGA | Month | ANC 1st Visits | ANC 4th Visits | Total Deliveries | Live Births |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Gorondo PHC | Alkaleri | 2026-10 | 310 | 208 | 95 | 92 |
| Pali Clinic | Alkaleri | 2026-10 | 180 | 145 | 48 | 48 |

#### Step 2: The Ingestion Transformation (Long-Format Observations)
During harmonised upload, USHDRAT unpivots this wide table into normalized, longitudinal records stored in PostgreSQL (`data_value` table). Each individual measurement becomes a single row:

| Observation ID | Facility ID | Period Date | Data Element Name | Value |
| :---: | :---: | :---: | :--- | :---: |
| `5001` | `1042` | `2026-10-01` | `anc_first_visit` | `310.0` |
| `5002` | `1042` | `2026-10-01` | `anc_fourth_visit` | `208.0` |
| `5003` | `1042` | `2026-10-01` | `deliveries` | `95.0` |
| `5004` | `1042` | `2026-10-01` | `live_births` | `92.0` |
| `5005` | `1088` | `2026-10-01` | `anc_first_visit` | `180.0` |
| `5006` | `1088` | `2026-10-01` | `anc_fourth_visit` | `145.0` |

*Why do this?* Long format allows new diseases or metrics to be added at any time without changing database tables or writing migration scripts. It also enables infinite longitudinal history.

#### Step 3: The Analytical Output (Pivoted Facility Analytics Mart: `data_full`)
When biostatisticians build charts or executive dashboards, long format is slow and difficult to calculate across metrics. USHDRAT's embedded DuckDB engine pivots the long observations back into a high-speed columnar Parquet table (`data_full`), attaching the geographic hierarchy and calculating all indicators dynamically:

| Facility Name | LGA | Ward | Month | ANC 1 | ANC 4 | **ANC 4 to ANC 1 Ratio (%)** | Deliveries |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Gorondo PHC | Alkaleri | Pali | 2026-10 | 310 | 208 | **67.10%** | 95 |
| Pali Clinic | Alkaleri | Pali | 2026-10 | 180 | 145 | **80.56%** | 48 |

---

### 2.6 Why USHDRAT Uses PostgreSQL, Apache Parquet, and DuckDB Together

A frequent technical question is: *“Why does USHDRAT need PostgreSQL, Apache Parquet, and DuckDB at the same time? Why not just use one database?”*

To understand this, use the analogy of a **busy state public health archive**:

```
+--------------------------------------------------------------------------------------------------+
|                            THE THREE STORAGE & QUERY ENGINES                                     |
+--------------------------------------------------------------------------------------------------+
|  1. PostgreSQL 16+ (The Secure Filing Cabinet)                                                   |
|     Role: Transactional Master (OLTP).                                                           |
|     Analogy: The heavy, fireproof archive vault where user passwords, team permissions,         |
|              uploaded file logs, and exact row-by-row observations are kept permanently safe.    |
|     Best at: Atomic updates, transactional rollbacks, foreign keys, user security.               |
+--------------------------------------------------------------------------------------------------+
                                                |
                                                v
+--------------------------------------------------------------------------------------------------+
|  2. Apache Parquet (The Compressed Ledger Book)                                                  |
|     Role: Columnar Storage Vault.                                                                |
|     Analogy: A specialized book where data is written in columns rather than rows, compressed    |
|              with Zstandard (typically achieving up to 80-90% storage savings over uncompressed  |
|              CSV in benchmark health datasets).                                                  |
|     Best at: Ultra-dense compression, portable file vaults, and lightning-fast column reads.     |
+--------------------------------------------------------------------------------------------------+
                                                |
                                                v
+--------------------------------------------------------------------------------------------------+
|  3. Embedded DuckDB (The Supersonic In-Memory Calculator)                                        |
|     Role: Vectorized Analytical Engine (OLAP).                                                   |
|     Analogy: A mathematical engine running directly inside the application process that scans    |
|              through Parquet vaults, filters 500,000 clinic rows across 20 LGAs, and calculates  |
|              quarterly indicator rates in single-digit milliseconds (vectorized scan benchmark)   |
|              without imposing query load on the operational PostgreSQL database.                 |
|     Best at: Instant aggregations, GROUP BY queries, cross-tabulations, and live chart updates. |
+--------------------------------------------------------------------------------------------------+
```

By combining these three technologies:
1. **PostgreSQL** guarantees enterprise security, RBAC access control, and transactional safety.
2. **Apache Parquet** ensures file storage remains compact, versioned, and independent of external database servers.
3. **DuckDB** delivers instantaneous chart and dashboard rendering even when users aggregate millions of health records simultaneously.

---

## 3. Who Uses USHDRAT: User Personas & Their Goals

USHDRAT is designed to support six distinct stakeholder personas across the health ecosystem:

```mermaid
flowchart TD
    P1["1. Public Visitors\n(Citizens, Researchers, Journalists)"] --- GOAL1["Browse Public Datasets & View Published Dashboards"]
    P2["2. Standard Users / Health Analysts\n(M&E Officers, Epidemiologists)"] --- GOAL2["Explore Data, Compose Indicators, Build Visual Charts"]
    P3["3. Team & Organisation Members\n(Departmental Program Teams)"] --- GOAL3["Collaborate on Shared Health Registers & Category Vaults"]
    P4["4. Resource Collaborators\n(Viewers, Editors, Admins)"] --- GOAL4["Manage Specific Datasets via Granular Access Shares"]
    P5["5. System Administrators\n(Health Commission IT & Admins)"] --- GOAL5["Configure Schedulers, Run Mart Builds, Manage Users"]
    P6["6. External API Consumers\n(DHIS2 Connectors, Automated Pipelines)"] --- GOAL6["Ingest Data & Query Analytics via 64-char API Tokens"]
```

### Persona 1: Public Visitors
* **Who they are:** University researchers, healthcare journalists, non-governmental organizations, and citizens interested in state public health performance.
* **Their access level:** Unauthenticated (or anonymous guest).
* **What they do in USHDRAT:** Browse publicly flagged tabular datasets in the Dataset Catalog (`/datasets`), view public data dictionaries, and inspect published executive health dashboards without needing an institutional account.

### Persona 2: Standard Users / Health Data Analysts
* **Who they are:** Monitoring and Evaluation (M&E) officers, biostatisticians, and disease surveillance analysts working inside the State Ministry of Health or partner agencies.
* **Their access level:** Authenticated user (`ROLE_USER`).
* **What they do in USHDRAT:** Upload personal research files, explore dataset schemas, build interactive charts in Chart Studio (`/analytics/charts`), compose arithmetic health indicators (`/analytics/indicators`), assemble multi-chart dashboards (`/analytics/dashboards`), and export clean aggregated tables for epidemiological reports.

### Persona 3: Team & Organisation Members
* **Who they are:** Departmental groups, such as the *State Malaria Elimination Program (SMEP)*, the *State Primary Health Care Development Board (SPHCDB)*, or the *Emergency Operations Center (EOC)*.
* **Their access level:** Authenticated team member or team administrator.
* **What they do in USHDRAT:** Share datasets, ingestion pipelines, and visual dashboards within a secure departmental boundary, preventing unauthorized access across programs while fostering intra-agency collaboration.

### Persona 4: Resource Collaborators (Viewer, Editor, Admin)
* **Who they are:** Specific colleagues or external consultants granted granular access to individual datasets.
* **Their access level:** Granular role assigned via `UserShare` or `TeamShare`:
  * *Viewer (Level 1):* Can view metadata, preview rows, and query data in Chart Studio.
  * *Editor (Level 2):* Can edit metadata, upload new file versions, and update schemas.
  * *Admin (Level 3):* Full administrative control over the specific resource, including deleting versions or managing access shares.

### Persona 5: System Administrators
* **Who they are:** Lead IT architects, database administrators, and executive directors at the State Health Commission.
* **Their access level:** Superuser administrator (`ROLE_ADMIN`).
* **What they do in USHDRAT:** Manage user accounts, invite team members, trigger full DuckDB Facility Analytics Mart rebuilds (`/analytics/facility-mart`), configure recurring cron and interval scheduler tasks (`/operations/scheduler`), audit system logs, and inspect physical Parquet storage vaults.

### Persona 6: External API Consumers
* **Who they are:** Automated scripts, external laboratory pipelines, mobile field collection apps, or national DHIS2 server sync workers.
* **Their access level:** Authenticated via 64-character Personal Access Tokens (`Bearer <token>`).
* **What they do in USHDRAT:** Programmatically upload new surveillance data files, fetch aggregated health indicators, and trigger automated pipeline synchronizations without requiring interactive web browser sessions.

---

## 4. The Two End-to-End Data Journeys in USHDRAT

To use USHDRAT effectively, you must understand that data travels through the application along **two distinct, complementary tracks**:

```mermaid
flowchart TD
    subgraph JOURNEY_A["Journey A: The General Tabular Dataset Catalog Track"]
        direction TB
        JA_IN["Input: Any Tabular File (CSV, Excel, Parquet)\nor External Database Table (PostgreSQL, MySQL, SQLite)\nor Standalone DHIS2 Dataset"]
        --> JA_INGEST["File Ingest Wizard (/ingestion/file-upload)\nor Database Import (/ingestion/database)"]
        --> JA_CATALOG["Dataset Catalog (/datasets)\nStores Versioned Parquet in /vaults/default/{slug}.parquet"]
        --> JA_EXPLORE["Dataset Detail (/datasets/:slug)\nPreview Rows, Column Types, Schema Dictionary"]
        --> JA_CHARTS["Chart Studio (/analytics/charts/new)\nBuild Bar, Line, Pie Charts directly on Dataset"]
        --> JA_DASH["Executive Dashboards (/analytics/dashboards)\nAssemble Multi-Chart Dashboard Canvas"]
    end

    subgraph JOURNEY_B["Journey B: The Harmonised Facility Surveillance & Analytics Mart Track"]
        direction TB
        JB_IN["Input: Wide Routine Facility Spreadsheets\n(Monthly NHMIS Forms, HIV NHDARS Workbooks)\nor Routine DHIS2 Sync"]
        --> JB_CROSSWALK["Facility Mapping Crosswalk (/ingestion/facility-mapping)\nMatches Clinic Names to 4-Tier Master Facility List"]
        --> JB_UPLOAD["Harmonised Upload (/ingestion/harmonized-upload)\nUnpivots Wide Columns into Long Observations (data_value)"]
        --> JB_INDICATOR["Health Indicator Builder (/analytics/indicators)\nAuthor Formulas: (ANC 4 / ANC 1) * 100"]
        --> JB_MART["Consolidated Facility Analytics Mart (/analytics/facility-mart)\nDuckDB Compiles Pivoted 'data_full' Parquet with Indicators"]
        --> JB_ANALYTICS["Hierarchy Analytics in Chart Studio & Dashboards\nSlice Indicators by State, LGA, Ward, and Facility Level"]
    end
```

### 4.1 Journey A: The General Tabular Dataset Catalog Track
* **What it is for:** Any arbitrary tabular dataset that an analyst or researcher brings into the platform—such as a demographic census file, a household health survey, a disease prevalence study, or an export from an external hospital billing database.
* **How it flows:**
  1. **Ingestion:** The user uploads a CSV, Excel, or Parquet file via the 3-step **File Ingest Wizard** (`/ingestion/file-upload`), or imports a table from an external database (`/ingestion/database`).
  2. **Storage:** The backend converts the data into an optimized, versioned Apache Parquet file stored inside the server's Parquet vault (`/vaults/default/{slug}.parquet`) and logs metadata in PostgreSQL.
  3. **Exploration:** The dataset appears immediately in the **Dataset Catalog** (`/datasets`). Users can inspect its rows, examine column data types, and review past version changes (`/datasets/:slug`).
  4. **Visualization:** Analysts launch **Chart Studio** directly against the dataset, select columns for dimensions and metrics, apply filters, and save interactive charts.
  5. **Reporting:** Saved charts are pinned onto composable **Executive Dashboards** (`/analytics/dashboards`) for operational presentations.

### 4.2 Journey B: The Harmonised Facility Surveillance & Analytics Mart Track
* **What it is for:** Routine, institutional healthcare surveillance—specifically monthly or quarterly clinic registers that monitor diseases, maternal health, and immunization across the state's healthcare network.
* **How it flows:**
  1. **Facility Crosswalk Alignment:** Before uploading routine data, administrators ensure external clinic names are mapped to the Master Facility List using the **Facility Mapping Crosswalk** (`/ingestion/facility-mapping`).
  2. **Harmonised Wide-to-Long Upload:** The user uploads a wide monthly spreadsheet via **Harmonised Upload** (`/ingestion/harmonized-upload`). The system automatically validates facility codes against the crosswalk and unpivots all metric columns into normalized observations stored in PostgreSQL (`data_value`).
  3. **Indicator Definition:** Biostatisticians use the **Health Indicator Builder** (`/analytics/indicators`) to compose standard mathematical indicator formulas combining raw data elements.
  4. **Mart Compilation:** The administrator or background scheduler triggers the **Facility Analytics Mart** build (`/analytics/facility-mart`). Embedded DuckDB joins raw observations with the 4-tier Bauchi geographic hierarchy, pivots columns back into an analytical wide format, calculates all health indicators dynamically, and saves the consolidated result as a single master Parquet file (`Facility Analytics Mart` / `data_full`).
  5. **Executive BI:** Analysts build high-level visualizations in Chart Studio comparing indicator performance across LGAs, Wards, and individual facilities over time.

---

## 5. How the Platform's Modules Fit Together

USHDRAT is architected as an integrated ecosystem of five functional application domains. Each domain manages a specific phase of the health data lifecycle:

```
+--------------------------------------------------------------------------------------------------+
|                            USHDRAT FIVE FUNCTIONAL DOMAINS                                       |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|   1. IDENTITY, ACCESS & WORKSPACE DOMAIN                                                         |
|      Authentication, Session Cookies, Bearer Tokens, RBAC, Teams Governance & Overview           |
|      Screens: /workspace, /auth/*, /settings/teams, /settings/profile                            |
|                                     |                                                            |
|                                     v                                                            |
|   2. DATA INGESTION & HARMONISATION DOMAIN                                                       |
|      File Ingest Wizard, Database Import, MFL Crosswalks, Wide-to-Long Upload, DHIS2 Sync        |
|      Screens: /ingestion/file-upload, /ingestion/database, /ingestion/facility-mapping,          |
|               /ingestion/harmonized-upload, /ingestion/dhis2                                     |
|                                     |                                                            |
|                                     v                                                            |
|   3. DATASET CATALOG & STORAGE DOMAIN                                                            |
|      Dataset Catalog, Parquet Vaults, Schema Data Dictionaries & Version History                 |
|      Screens: /datasets, /datasets/:slug                                                         |
|                                     |                                                            |
|                                     v                                                            |
|   4. ANALYTICS, HEALTH INDICATORS & BI DOMAIN                                                    |
|      Indicator Builder, DuckDB Facility Mart (data_full), Chart Studio & Multi-Chart Dashboards  |
|      Screens: /analytics/indicators, /analytics/facility-mart, /analytics/charts,                |
|               /analytics/dashboards                                                              |
|                                     |                                                            |
|                                     v                                                            |
|   5. AUTOMATED OPERATIONS & PIPELINE GOVERNANCE DOMAIN                                           |
|      SpringTaskSchedulerManager Background Engine, Job Monitor, Execution History & Personal API Tokens |
|      Screens: /operations/scheduler, /settings/profile                                           |
|                                                                                                  |
+--------------------------------------------------------------------------------------------------+
```

When all five domains operate together:
1. Data arrives from multiple health partners and hospitals (Domain 2).
2. It is standardized, mapped to the Master Facility List, and stored in high-performance vaults (Domain 3).
3. Background scheduler workers automatically keep datasets synchronized and rebuild analytical marts on schedule (Domain 5).
4. Biostatisticians compile indicators and build live executive charts and dashboards (Domain 4).
5. Stakeholders review unified public health intelligence within their personalized workspace, governed by strict institutional access permissions (Domain 1).

---

*Proceed to [Part II: Application Orientation & Functional Map](./02-part-2-orientation-and-functional-map.md) for a screen-by-screen walkthrough of the application interface, including genuine live screenshots, layout anatomy, and the complete 16-module functional inventory.*

