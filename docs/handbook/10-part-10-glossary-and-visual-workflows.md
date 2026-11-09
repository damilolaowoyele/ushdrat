# Part X: Glossary and Visual Workflow References

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Comprehensive Three-Tier Glossary, Authoritative Architecture Maps, and End-to-End Visual Workflows*

---

## 1. Comprehensive Three-Tier Glossary

To facilitate seamless collaboration between clinical epidemiologists, monitoring and evaluation (M&E) officers, system administrators, and software engineers, this glossary provides standardized definitions across three interconnected domains: **Health Informatics**, **Data & Analytics**, and **Technical Platform Architecture**.

---

### Tier 1: Health Informatics Domain

#### 1. Master Facility List (MFL)
* **Full Name:** Master Facility List / Master Health Facility Registry
* **Plain-English Definition:** The authoritative government registry that catalogs every official health facility operating within a state or nation, assigning each clinic a permanent, unique identifier and official name.
* **Context in USHDRAT:** Solves health data fragmentation. Because different health programs (immunization, malaria, HIV) and external partners spell facility names differently, USHDRAT uses the MFL as the single canonical target. The **Facility Mapping Crosswalk** (`/ingestion/facility-mapping`) maps informal local aliases to the official MFL record.
* **Concrete Example:** The informal clinic alias `"Alkaleri Mat Clinic"` is mapped to official MFL ID `1042` with canonical name `"Alkaleri Maternal & Child Health Clinic"`.

#### 2. Organisation Unit
* **Full Name:** Administrative Organisation Unit
* **Plain-English Definition:** A geographic or administrative boundary within the public health governance structure. In Nigeria and USHDRAT, this forms a 4-tier hierarchy: **National $\rightarrow$ State $\rightarrow$ Local Government Area (LGA) $\rightarrow$ Ward $\rightarrow$ Health Facility**.
* **Context in USHDRAT:** Managed in the PostgreSQL `organisation_unit` table and traversed via recursive tree queries. Every uploaded observation and pre-computed facility mart record is linked to an organisation unit, enabling instant rollups from a single clinic to an entire LGA or State.
* **Concrete Example:** `Bauchi State` (Level 1) $\rightarrow$ `Alkaleri LGA` (Level 2) $\rightarrow$ `Dan Kungibar Ward` (Level 3) $\rightarrow$ `Dan Kungibar Primary Health Centre` (Level 4).

#### 3. Data Element
* **Full Name:** Public Health Data Element / Clinical Indicator Variable
* **Plain-English Definition:** A specific clinical, operational, or epidemiologic count or metric collected on routine monthly facility tally sheets.
* **Context in USHDRAT:** Modeled in PostgreSQL `data_element` with attributes including name, category, and period type. When wide facility spreadsheets are unpivoted, each report column becomes a data element linked to observations in `data_value`.
* **Concrete Example:** Data Element ID `204`: `"Number of children 12–23 months receiving Penta-3 vaccine"`.

#### 4. Health Indicator
* **Full Name:** Standardized Health Performance Indicator
* **Plain-English Definition:** A mathematical formula that converts raw observation tallies into comparable rates, ratios, or percentages by evaluating a numerator against a target denominator population.
* **Context in USHDRAT:** Created visually in the **Health Indicator Builder** (`/analytics/indicators`). Formulas are compiled by `IndicatorFormulaCompiler.java` into safe DuckDB SQL and evaluated during the 6-stage Facility Mart compilation.
* **Concrete Example:** Antenatal Care 4th Visit Coverage (%) = `(ANC 4th Visits) / (Estimated Pregnant Women in Catchment) * 100`.

#### 5. District Health Information Software 2 (DHIS2)
* **Full Name:** District Health Information Software version 2
* **Plain-English Definition:** The global open-source health information management system used by national health ministries across dozens of countries to collect aggregate routine health statistics.
* **Context in USHDRAT:** USHDRAT acts as an integration and analytics layer over national DHIS2 instances. The **DHIS2 Sync Studio** (`/ingestion/dhis2`) connects to remote DHIS2 Web APIs, authenticates with Bearer tokens or credentials, and downloads monthly routine data into USHDRAT's analytical repository.
* **Concrete Example:** Connecting to `https://dhis2.health.gov.ng/api/dataValueSets` to pull Bauchi State's October 2026 routine immunization data.

#### 6. Level of Care
* **Full Name:** Operational Health System Level of Care
* **Plain-English Definition:** The clinical tier of a health facility based on infrastructure, clinical equipment, staffing, and referral capabilities.
* **Context in USHDRAT:** Stored as a categorical facility attribute in `organisation_unit.level_of_care`. Used as an analytical filter in the Facility Analytics Mart and Chart Studio to compare performance across tiers.
* **Concrete Example:** `Primary` (community PHCs), `Secondary` (general hospitals), and `Tertiary` (specialist and teaching hospitals).

#### 7. Facility Ownership
* **Full Name:** Health Facility Ownership & Sector Classification
* **Plain-English Definition:** The governance and funding entity responsible for a health clinic's operations.
* **Context in USHDRAT:** Categorized in `organisation_unit.ownership`. Enables public health directors to evaluate private sector contributions to state immunization or maternal healthcare delivery.
* **Concrete Example:** `Public` (State/LGA government), `Private` (for-profit medical center), or `Faith-Based` (missionary hospital).

#### 8. Catchment Population
* **Full Name:** Facility Catchment Area Population
* **Plain-English Definition:** The estimated number of people living within the geographic boundary served by a specific health facility, including specific demographic cohorts (e.g., pregnant women, children under 1 year).
* **Context in USHDRAT:** Forms the denominator in public health indicators to establish coverage targets.
* **Concrete Example:** An estimated annual birth cohort of `1,450 surviving infants` used to calculate BCG immunization coverage.

#### 9. Routine Surveillance
* **Full Name:** Routine Aggregate Public Health Surveillance
* **Plain-English Definition:** The ongoing, systematic collection, analysis, and interpretation of health data collected through regular monthly facility reports (e.g., NHMIS Form MSF 001).
* **Context in USHDRAT:** Represents **Track B (Harmonised Surveillance)** ingestion, which unpivots monthly summary sheets into the unified `data_value` observation repository.
* **Concrete Example:** Monthly facility tally sheets tracking outpatient consultations, malaria rapid diagnostic tests (mRDT), and skilled birth deliveries.

---

### Tier 2: Data & Analytics Domain

#### 1. Wide Format
* **Full Name:** Wide Tabular Data Layout
* **Plain-English Definition:** A data table structure where each distinct measurement or indicator is stored in its own separate column across a single horizontal row per facility and time period.
* **Context in USHDRAT:** The format favored by frontline human health officers for Excel tally sheets. However, wide tables are rigid and difficult to query across time. USHDRAT ingests wide spreadsheets and transforms them into long format for permanent storage, then generates an optimized wide **Facility Mart** for reporting.
* **Concrete Example:** A spreadsheet with columns: `[Facility, Month, ANC1, ANC4, Deliveries, Penta1, Penta3]`.

#### 2. Long Format
* **Full Name:** Long (Key-Value) Observation Data Layout
* **Plain-English Definition:** A standardized data layout where each individual observation occupies a single row containing `(Entity, Time, Metric_Name, Value)`.
* **Context in USHDRAT:** Used by PostgreSQL in `data_value`. Long format accommodates thousands of distinct health metrics without requiring database schema migrations whenever a new disease program introduces a new question.
* **Concrete Example:** Four rows representing a single clinic's monthly report:  
  `(Clinic A, 2026-10, ANC1, 45)`, `(Clinic A, 2026-10, ANC4, 32)`, `(Clinic A, 2026-10, Penta1, 80)`, `(Clinic A, 2026-10, Penta3, 75)`.

#### 3. Apache Parquet
* **Full Name:** Apache Parquet Columnar Storage Format
* **Plain-English Definition:** An open-source, highly compressed binary file format that stores tabular data by column rather than by row.
* **Context in USHDRAT:** The foundational storage technology for all uploaded datasets and the master Facility Analytics Mart (`/vaults/default/{slug}.parquet`). Parquet files typically reduce disk usage by 70% to 90% relative to uncompressed CSV via Zstandard compression and enable low-millisecond to sub-second analytical scans without taxing the transactional database (hardware- and query-dependent benchmark).
* **Concrete Example (Illustrative Benchmark):** An illustrative 250 MB routine surveillance CSV file compresses into an approximately 25 MB `.parquet` file that DuckDB queries in under 100 milliseconds under benchmark SSD configurations.

#### 4. OLTP vs. OLAP
* **Full Name:** Online Transaction Processing vs. Online Analytical Processing
* **Plain-English Definition:**  
  * **OLTP:** Optimized for fast, transactional row-by-row reading and writing (e.g., logging in, updating user profiles, adding a team member).  
  * **OLAP:** Optimized for scanning and aggregating millions of data rows across columns (e.g., calculating the average immunization rate across 1,200 clinics over five years).
* **Context in USHDRAT:** USHDRAT uses **PostgreSQL 16 for OLTP** and **Embedded DuckDB 1.2+ for OLAP**, combining transactional safety with high-performance analytics.
* **Concrete Example:** Updating a user's password executes in PostgreSQL (OLTP); calculating state-wide pentavalent vaccine coverage executes in DuckDB (OLAP).

#### 5. Dimensions
* **Full Name:** Analytical Dimensions
* **Plain-English Definition:** Categorical, geographic, or temporal attributes used to slice, filter, and group data.
* **Context in USHDRAT:** In **Chart Studio** (`/analytics/charts/new`), users select dimensions to define the axes and groupings of visual charts.
* **Concrete Example:** `lga_name`, `ward_name`, `facility_name`, `period`, `ownership`, `level_of_care`.

#### 6. Metrics
* **Full Name:** Analytical Metrics / Quantitative Measures
* **Plain-English Definition:** Numeric variables that can be mathematically measured, counted, or aggregated.
* **Context in USHDRAT:** Paired with aggregation functions (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`) in Chart Studio to generate chart series data.
* **Concrete Example:** `SUM("ANC 4th Visits")`, `AVG("Penta-3 Coverage Rate")`.

#### 7. Abstract Syntax Tree (AST)
* **Full Name:** Abstract Syntax Tree Query Specification
* **Plain-English Definition:** A tree-structured digital model representing a database query's logical intent before it is translated into concrete SQL text.
* **Context in USHDRAT:** Built by `JooqChartAstQueryBuilder.java`. The Angular frontend transmits declarative JSON (dimensions, metrics, filters), which the backend converts into a type-safe jOOQ AST, safely quotes aliases, and compiles into optimized DuckDB SQL.
* **Concrete Example:** Converting a JSON request for `AVG(coverage)` grouped by `lga_name` into `SELECT "lga_name", AVG("coverage") AS "AVG(coverage)" FROM read_parquet(...) GROUP BY "lga_name"`.

#### 8. Vectorized Execution (SIMD)
* **Full Name:** Single Instruction, Multiple Data (SIMD) Vectorized Processing
* **Plain-English Definition:** An advanced CPU execution model where a single processor instruction performs the exact same mathematical calculation simultaneously across a whole array ("vector") of data points.
* **Context in USHDRAT:** Leveraged by embedded DuckDB. Instead of iterating through facility records one row at a time, DuckDB processes data in memory vectors of 2,048 rows, completing calculations in microseconds.
* **Concrete Example:** Multiplying 2,048 facility numerator values by 100 in a single CPU clock cycle.

#### 9. Zstandard (ZSTD) Compression
* **Full Name:** Zstandard High-Performance Compression Algorithm
* **Plain-English Definition:** A modern lossless compression algorithm developed by Meta that delivers high compression ratios alongside multi-gigabyte-per-second decompression speeds.
* **Context in USHDRAT:** All Parquet files generated by `TransactionalIngestionManager` and `FacilityAnalyticsMartEngine` are compressed with ZSTD by default.
* **Concrete Example:** `COPY (...) TO 'data_full.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);`

#### 10. Projection Pushdown
* **Full Name:** Columnar Projection Pushdown
* **Plain-English Definition:** An optimization where the database engine reads only the specific columns requested by a query, completely ignoring unneeded columns on disk.
* **Context in USHDRAT:** When a chart requests only `state_name` and `penta3_coverage`, DuckDB reads only those two columns from the Parquet vault, skipping the other 80 columns in the file and saving disk I/O.
* **Concrete Example:** Scanning 2 MB of data instead of reading an entire 50 MB table.

---

### Tier 3: Technical & Platform Domain

#### 1. Slug
* **Full Name:** URL-Safe Semantic Identifier (Slug)
* **Plain-English Definition:** A human-readable, lowercase string containing only alphanumeric characters and hyphens, used as a unique identifier in web addresses and filenames.
* **Context in USHDRAT:** Assigned to every dataset in the catalog and used as the physical file name in the storage vault.
* **Concrete Example:** The dataset *"Routine Immunization Oct 2026"* is assigned slug `routine-immunization-oct-2026`, accessed at `/datasets/routine-immunization-oct-2026`, and stored as `/vaults/default/routine-immunization-oct-2026.parquet`.

#### 2. Bearer Token
* **Full Name:** HTTP Bearer Authentication Token
* **Plain-English Definition:** A security credential transmitted in the HTTP `Authorization` request header that grants the bearer access to protected application programming interfaces (APIs).
* **Context in USHDRAT:** Managed by `UnifiedAuthenticationFilter.java`. Used by programmatic API clients, automated schedulers, and external data pipelines.
* **Concrete Example:** `Authorization: Bearer 95bf8839...[REDACTED_64_CHAR_HEX_TOKEN]...1234abcd`

#### 3. Personal Access Token (PAT)
* **Full Name:** Personal API Access Token
* **Plain-English Definition:** A long-lived, cryptographically secure 64-character token generated by a user to authenticate external scripts (Python, R, PowerBI) without exposing their account password.
* **Context in USHDRAT:** Generated on the **User Profile & Settings** screen (`/settings/profile`). Stored as a 64-character token in `user_tokens.token` and authenticated via `UnifiedAuthenticationFilter`.
* **Concrete Example:** A Python script querying `/api/v1/chart-queries/execute` using `Authorization: Bearer <64-char-hex-token>`.

#### 4. DuckDB
* **Full Name:** DuckDB Embedded Analytical Database
* **Plain-English Definition:** An in-process, high-performance columnar SQL analytical engine designed specifically for fast queries on local files and memory without requiring an external database server daemon.
* **Context in USHDRAT:** Embedded directly into the Spring Boot backend via Java Native Interface (JNI). DuckDB executes all Chart Studio queries, wide-to-long unpivoting, and Facility Mart recompilations.
* **Concrete Example:** Executing `SELECT * FROM read_parquet('/vaults/default/data_full.parquet')` directly inside the backend process.

#### 5. TaskScheduler
* **Full Name:** Spring TaskScheduler & Job Orchestrator
* **Plain-English Definition:** The background automation subsystem in Spring Boot that executes recurring maintenance, synchronization, and calculation jobs on scheduled timers.
* **Context in USHDRAT:** Managed by `SpringTaskSchedulerManager.java` (using a 5-thread `ThreadPoolTaskScheduler`) and `JobExecutionOrchestrator.java`. Supports Cron, Interval, and Date triggers while enforcing single-instance locks (`SKIPPED_OVERLAP`).
* **Concrete Example:** A cron job configured with `0 0 2 * * ?` that triggers nightly DHIS2 synchronization at 02:00 AM.

#### 6. Standalone Component
* **Full Name:** Angular Standalone Component
* **Plain-English Definition:** A modern Angular component that manages its own dependencies without requiring an enclosing `NgModule` configuration file.
* **Context in USHDRAT:** All screens in `frontend-angular/src/app/` are built as Standalone Components, ensuring tree-shakable builds and fast route-level code splitting.
* **Concrete Example:** `indicators.component.ts` directly declaring `imports: [CommonModule, NzTableModule, NzButtonModule]`.

#### 7. Reactive Signal
* **Full Name:** Angular Reactive Signal
* **Plain-English Definition:** A modern, fine-grained reactive state container that automatically updates only the specific elements of a web page that read its value when that value changes.
* **Context in USHDRAT:** Replaces complex Redux boilerplate. Used throughout the workbench to synchronize dataset filters, chart previews, and authentication states without screen flicker.
* **Concrete Example:** `const activeLga = signal('Alkaleri');` automatically triggering recalculations only in charts monitoring Alkaleri LGA.

#### 8. RFC 7807 (Problem Details)
* **Full Name:** IETF RFC 7807: Problem Details for HTTP APIs
* **Plain-English Definition:** The international internet standard defining a standardized JSON format for reporting errors and failures from HTTP web services.
* **Context in USHDRAT:** Implemented by `GlobalExceptionHandler.java`. Guarantees that every error returns `error`, `message`, `status`, `timestamp`, and `validationErrors`.
* **Concrete Example:** A 422 Unprocessable Entity error returning a structured JSON map of field validation messages.

#### 9. Werkzeug Scrypt Password Hashing
* **Full Name:** Werkzeug-Compatible Scrypt Key Derivation Function
* **Plain-English Definition:** A memory-hard cryptographic password hashing algorithm parameterized to match Python's Werkzeug security library.
* **Context in USHDRAT:** Handled by `WerkzeugScryptPasswordEncoder.java`. Allows users created in the legacy Python system to log into the Spring Boot modernized system using their original passwords without requiring resets.
* **Concrete Example:** Validating a password against stored hash `scrypt:32768:8:1$salt123$hash456...` using BouncyCastle.

#### 10. Modular Monolith
* **Full Name:** Modular Monolithic Software Architecture
* **Plain-English Definition:** A software architecture where all functional domains run as clean, strictly decoupled modules inside a single unified deployable process, rather than being fragmented into distributed microservices.
* **Context in USHDRAT:** The architectural foundation of `backend-spring/`. Unites identity, catalog, ingestion, analytics, and scheduling into a single JAR file, ensuring transactional integrity, in-memory DuckDB JNI speed, and simplified deployment.
* **Concrete Example:** `backend-spring-1.0.0.jar` running on port 8080.

---

## 2. Authoritative Mermaid Visual Workflows

### Workflow 1: Macro System & Container Architecture Topology

This diagram depicts the end-to-end containerized runtime topology of USHDRAT, illustrating how client requests traverse the reverse proxy into the Spring Boot Modular Monolith, which coordinates transactional metadata in PostgreSQL, embedded columnar analytics in DuckDB, and persistent storage in local Parquet vaults.

```mermaid
flowchart TD
    subgraph CLIENT_TIER["Presentation Tier (Browser Client)"]
        BROWSER["Web Browser\n(Angular 22 Standalone Application)\n- Signals Engine & NG-ZORRO Theme\n- Apache ECharts Interactive Graphics"]
    end

    subgraph PROXY_TIER["Network Gateway Tier"]
        NGINX["Nginx Web Server / Gateway (Port :80 / :4200)\n- Reverse Proxy Traffic Routing\n- Static Asset Distribution\n- Session Cookie & Bearer Header Forwarding"]
    end

    subgraph BACKEND_TIER["Application Tier (ushdrat-backend-spring :8080)"]
        subgraph CORE["Spring Boot 3.4.2 Modular Monolith (Java 21 LTS)"]
            VTHREADS["Java 21 Virtual Threads\n(Project Loom High Concurrency)"]
            SECURITY["Unified Authentication Filter\n(Session Cookies & Bearer Tokens)"]
            
            subgraph MODULES["Co-located Domain Modules"]
                MOD_ID["Identity & RBAC\n(User, Teams, Shares)"]
                MOD_CAT["Dataset Catalog\n(Metadata & Schema)"]
                MOD_ING["Data Ingestion\n(FastCSV, FastExcel)"]
                MOD_ANA["Analytics & BI\n(jOOQ AST Query Builder)"]
                MOD_SCH["Task Scheduler\n(ThreadPoolTaskScheduler)"]
            end
        end
    end

    subgraph STORAGE_TIER["Dual Data Engine Storage Tier"]
        subgraph RELATIONAL["Transactional Store (OLTP)"]
            POSTGRES[("PostgreSQL 16 Database\n(ushdrat-db-spring :5433)\n- 32 Relational Tables\n- Flyway Schema Migrations\n- Master Facility List Hierarchy\n- Routine Surveillance Tallies")]
        end

        subgraph ANALYTICAL["Columnar Analytical Store (OLAP)"]
            DUCK["Embedded DuckDB 1.2+ Engine\n(In-Process JNI Vector Processor)"]
            VAULTS[("Local NVMe Parquet Vaults\n/application/vaults/default/*.parquet\n- ZSTD Compressed Columnar Storage\n- Sub-second Partition Scans")]
        end
    end

    BROWSER <-->|HTTP/REST Requests & Signals| NGINX
    NGINX <-->|"Forwarded Requests (Port :8080)"| SECURITY
    SECURITY <--> CORE
    VTHREADS -.-> MODULES

    MOD_ID & MOD_CAT & MOD_SCH <-->|Spring Data JPA / HikariCP| POSTGRES
    MOD_ING & MOD_ANA <-->|Direct In-Process JNI Queries| DUCK
    DUCK <-->|Sub-Second Columnar Scans| VAULTS
    MOD_ING -->|Atomic Filesystem Promotion| VAULTS
```

*Figure 10.1: Macro System & Container Architecture Topology showing the presentation, gateway, application, and dual storage tiers.*

---

### Workflow 2: Module Dependency & Data Flow Map (Track A vs. Track B)

USHDRAT processes data through two distinct architectural tracks: **Track A** handles general ad-hoc tabular files (datasets published directly to the catalog), while **Track B** handles routine harmonized health surveillance (wide facility spreadsheets unpivoted and merged into the Master Facility List and consolidated mart).

```mermaid
flowchart TD
    subgraph SOURCES["Data Sources"]
        SRC_TABULAR["General Tabular Files\n(CSV, Excel, Parquet)\ne.g., Survey, Population"]
        SRC_ROUTINE["Routine Surveillance Sheets\n(Monthly Wide Clinic Excel/CSV)\ne.g., Immunization MSF 001"]
        SRC_DHIS2["National DHIS2 Server\n(Remote Web REST API)"]
    end

    subgraph TRACK_A["Track A: General Tabular Ingestion"]
        WIZARD["3-Step File Ingest Wizard\n(/ingestion/file-upload)"]
        INFER["FastCSV & FastExcel Type Inference"]
        TX_INGEST["Transactional Ingestion Manager\n(Atomic PostgreSQL + Parquet Vault Move)"]
        CATALOG["Dataset Catalog & Explorer\n(/datasets & /datasets/:slug)"]
    end

    subgraph TRACK_B["Track B: Routine Harmonised Surveillance"]
        UNPIVOT_SVC["DuckDB Wide-to-Long UNPIVOT ETL\n(DuckDbUnpivotEtlService)"]
        CROSSWALK["Master Facility List (MFL) Crosswalk\n(BulkFacilityResolver In-Memory Cache)"]
        DATA_VALUE[("PostgreSQL data_value Table\n(Long-Format Observation Repository)")]
        DHIS_SYNC["DHIS2 Sync Studio\n(DhisSyncService)"]
    end

    subgraph ANALYTICS_CORE["Analytics & Executive BI"]
        MART_ENG["Facility Analytics Mart Engine\n(6-Stage DuckDB Dynamic PIVOT Pipeline)"]
        DATA_FULL[("Consolidated Facility Mart\n/vaults/default/data_full.parquet")]
        CHART_AST["jOOQ Chart AST Query Builder\n(ChartQueryController)"]
        DASHBOARDS["Composable Executive Dashboards\n(12-Column Responsive Grid)"]
    end

    SRC_TABULAR --> WIZARD
    WIZARD --> INFER
    INFER --> TX_INGEST
    TX_INGEST --> CATALOG
    CATALOG --> CHART_AST

    SRC_ROUTINE --> UNPIVOT_SVC
    SRC_DHIS2 --> DHIS_SYNC
    DHIS_SYNC --> DATA_VALUE
    UNPIVOT_SVC --> CROSSWALK
    CROSSWALK --> DATA_VALUE

    DATA_VALUE --> MART_ENG
    MART_ENG --> DATA_FULL
    DATA_FULL --> CHART_AST
    CHART_AST --> DASHBOARDS
```

*Figure 10.2: Module Dependency & Data Flow Map illustrating the parallel lifecycles of Track A (general tabular files) and Track B (routine harmonized surveillance).*

---

### Workflow 3: 3-Step File Ingestion & Transactional Parquet Materialization Sequence

This sequence diagram illustrates the exact execution lifecycle of the **File Ingest Wizard**, detailing client-side staging, automated schema inference, user type review, and the atomic dual-state database/filesystem commit.

```mermaid
sequenceDiagram
    autonumber
    actor Officer as Health Data Officer
    participant UI as Angular 22 Wizard (/ingestion/file-upload)
    participant Ctrl as FileIngestController
    participant Svc as FileIngestionService
    participant Mat as ParquetMaterializer (DuckDB)
    participant TxMgr as TransactionalIngestionManager
    participant PG as PostgreSQL (dataset, dataset_files, columns)
    participant Disk as Local Filesystem (/vaults/default/)

    Officer->>UI: 1. Drop CSV / Excel / Parquet File
    UI->>Ctrl: POST /hub_api/upload (Multipart Stream)
    Ctrl->>Svc: stageUploadedFile(file)
    Svc->>Disk: Write /uploads/UUID_filename.ext
    Ctrl-->>UI: Return staging_path & temporary UUID

    UI->>Ctrl: POST /hub_api/validate (Inspect Staged File)
    Ctrl->>Mat: inferSchema(staging_path)
    Mat-->>Ctrl: Inferred Column Types, Sample Rows & Row Count
    Ctrl-->>UI: Return Schema Preview & Types

    Officer->>UI: 2. Review & Override Types (e.g., Code as String)
    Officer->>UI: 3. Fill Title, Slug, Description & Click "Publish"
    
    UI->>Ctrl: POST /hub_api (Metadata & Coerced Schema)
    Ctrl->>TxMgr: publishDataset(dataset, datasetFile, columns, scratchPath, finalVaultPath)
    
    Note over TxMgr,Disk: Atomic Spring @Transactional Boundary
    TxMgr->>PG: INSERT INTO dataset (title, slug, is_public, user_id)
    TxMgr->>PG: INSERT INTO dataset_files (dataset_id, file_path, version='v1')
    TxMgr->>PG: INSERT INTO columns (file_id, column_name, data_type)
    TxMgr->>Disk: Files.move(scratchPath, finalVaultPath, ATOMIC_MOVE)
    TxMgr-->>Ctrl: Return Created DatasetEntity
    Ctrl-->>UI: HTTP 201 Created (Redirect to /datasets/:slug)
    UI-->>Officer: Display Live Columnar Dataset Preview
```

*Figure 10.3: 3-Step File Ingestion & Transactional Parquet Materialization Sequence Diagram.*

---

### Workflow 4: Harmonised Wide-to-Long Unpivot ETL & Bulk Facility Resolution Flow

This diagram charts the automated ingestion pipeline for routine wide clinic spreadsheets, showing how DuckDB dynamically unpivots columns and uses `BulkFacilityResolver` to prevent N+1 database queries when mapping clinic aliases to the Master Facility List.

```mermaid
flowchart TD
    RAW_EXCEL["Raw Monthly Facility Spreadsheet\n(Wide format: Clinic Name, Period, ANC1, ANC4, Penta3...)"]
    --> STAGED["Stage Raw File\n(/uploads/staging_uuid.parquet)"]

    STAGED --> DUCK_UNPIVOT["DuckDB In-Memory UNPIVOT Query\nUNPIVOT (SELECT * FROM staging)\nON metric_columns\nINTO NAME element_name VALUE observation_val"]

    DUCK_UNPIVOT --> STREAM["Unpivoted Observation Tuple Stream\n(source_clinic_code, period, element_name, raw_value)"]

    STREAM --> RESOLVER{"BulkFacilityResolver\n(In-Memory Hash Join Cache)"}
    
    RESOLVER -->|Direct MFL Code Match| MATCH_CANONICAL["Resolved organisation_unit_id\n(Canonical Master Facility)"]
    RESOLVER -->|Crosswalk Alias Match| MATCH_ALIAS["Resolved organisation_unit_id\n(Via MFL Crosswalk Dictionary)"]
    RESOLVER -->|Unmapped Alias| UNMAPPED["Log Unmapped Facility Warning\n(Flagged for Manual Crosswalk Review)"]

    MATCH_CANONICAL & MATCH_ALIAS --> PROVISION{"Data Element Exists?"}
    PROVISION -->|Yes| MAP_DE["Attach data_element_id"]
    PROVISION -->|No| CREATE_DE["Auto-Provision New Data Element in PostgreSQL"]
    CREATE_DE --> MAP_DE

    MAP_DE --> BATCH_QUEUE["Batch Buffer Queue\n(1,000 Records per Chunk)"]
    BATCH_QUEUE --> JDBC_UPSERT["High-Throughput JDBC Batch Upsert\nINSERT INTO data_value (org_unit_id, data_element_id, report_date, value)\nON CONFLICT (org_unit_id, data_element_id, report_date) DO UPDATE..."]
    JDBC_UPSERT --> FINISHED(["Harmonisation Complete\nData Available for Facility Mart Recompilation"])
```

*Figure 10.4: Harmonised Wide-to-Long Unpivot ETL & Bulk Facility Resolution Flowchart.*

---

### Workflow 5: 6-Stage Facility Analytics Mart & Arithmetic Indicator Compilation Pipeline

This sequence demonstrates how `FacilityAnalyticsMartEngine.java` compiles the Master Facility Mart (`data_full.parquet`), coordinating relational observation extracts, DuckDB dynamic period pivoting, and formula evaluation.

```mermaid
sequenceDiagram
    autonumber
    participant Admin as System Administrator / Sched Task
    participant Engine as FacilityAnalyticsMartEngine
    participant PG as PostgreSQL (data_value, org_unit, indicator)
    participant Duck as Embedded DuckDB Engine (JNI)
    participant Disk as Permanent Storage Vault (/vaults/default/)

    Admin->>Engine: Trigger generateFacilityMart(userId)
    
    Note over Engine,PG: Stage 1 & 2: Relational Extraction & Temporary Buffering
    Engine->>PG: Stream active observations from data_value + data_element
    PG-->>Engine: Write temp_obs.csv via FastCSV
    Engine->>PG: Stream administrative hierarchy from organisation_unit
    PG-->>Engine: Write temp_org.csv via FastCSV

    Note over Engine,Duck: Stage 3: Dynamic In-Memory Period PIVOT
    Engine->>Duck: CREATE TEMP TABLE mart_data_pivot AS PIVOT (...) ON element_col USING SUM(val)
    Duck-->>Engine: Pivoted Table Ready (Facility x Period Grid)

    Note over Engine,Duck: Stage 4: Arithmetic Indicator Evaluation (Retires D42)
    Engine->>PG: Query active indicators from indicator table
    PG-->>Engine: List of IndicatorEntity (Numerator, Denominator, Factor)
    Engine->>Engine: IndicatorFormulaCompiler compiles safe math projections with NULLIF & quotes
    Engine->>Duck: CREATE TEMP TABLE mart_with_indicators AS SELECT p.*, [Compiled Indicators] FROM mart_data_pivot p

    Note over Engine,Disk: Stage 5 & 6: Denormalization & Atomic Parquet Export
    Engine->>Duck: COPY (SELECT ou.state, ou.lga, ou.ward, ou.facility, ind.* FROM mart_with_indicators INNER JOIN temp_org) TO 'data_full.tmp.parquet' (FORMAT PARQUET, COMPRESSION ZSTD)
    Duck-->>Engine: Export Finished
    Engine->>Disk: Files.move('data_full.tmp.parquet', 'data_full.parquet', ATOMIC_MOVE)
    Engine->>Duck: SELECT num_rows FROM parquet_file_metadata('data_full.parquet')
    Duck-->>Engine: Return Exact Total Row Count
    Engine->>PG: Update/Create DatasetEntity for slug 'data_full'
    Engine-->>Admin: Mart Generation Complete (Rows Reported)
```

*Figure 10.5: 6-Stage Facility Analytics Mart & Arithmetic Indicator Compilation Pipeline Sequence Diagram.*

---

### Workflow 6: Chart Studio AST Query & Dashboard Global Filter Execution Flow

This diagram illustrates how interactive chart and dashboard interactions are transformed into typesafe SQL Abstract Syntax Trees (ASTs), executed against Parquet files in DuckDB, and rendered in Apache ECharts.

```mermaid
flowchart TD
    subgraph UI_LAYER["User Interface Layer (Angular 22)"]
        USER_ACTION["User Selects LGA Filter: 'Alkaleri'\nAdjusts Date Range: Oct 2026\nOpens Executive Dashboard"]
        MERGE_FILTERS["Dashboard Component Merges Global Filters\nInto Each Child Chart Query Payload"]
        DISPATCH_REQ["Transmit POST /api/v1/chart-queries/execute\nPayload: {parquetFilePath, dimensions, metrics, filters, limit}"]
    end

    subgraph AST_LAYER["Query Compilation Layer (Spring Boot)"]
        CTRL["ChartQueryController Receives Request"]
        AST_BUILDER["JooqChartAstQueryBuilder (jOOQ DSL)"]
        
        AST_BUILDER --> DIMS["Project & Group Dimensions:\nDSL.field(name('lga_name'))"]
        AST_BUILDER --> METRICS{"Are Metrics Empty?"}
        METRICS -->|"Yes (Retires D39)"| FALLBACK["Project COUNT(*) as Default Metric"]
        METRICS -->|"No (Retires D47)"| SAFE_ALIAS["Project Aggregations with Safe Aliases:\nSUM(val).as('SUM(val)')"]
        AST_BUILDER --> WHERE["Compile Type-Safe WHERE Conditions:\nstate_name = 'Bauchi' AND lga_name = 'Alkaleri'"]

        DIMS & FALLBACK & SAFE_ALIAS & WHERE --> COMPILED_SQL["Compiled DuckDB SQL:\nSELECT lga_name, SUM(val) FROM read_parquet('/vaults/default/data_full.parquet')\nWHERE lga_name = 'Alkaleri' GROUP BY lga_name LIMIT 1000"]
    end

    subgraph ENGINE_LAYER["Execution & Rendering Layer"]
        DUCK_EXEC["DuckDbTemplate.query()\n(Vectorized Columnar Execution)"]
        RESULT_SET["Tabular Result Set\n(Columns, Types, and Row Vectors)"]
        ECHARTS_MAP["Angular ECharts Adapter\n(Maps Dimensions to xAxis, Metrics to Series)"]
        RENDER_CANVAS["Reactive Canvas Update\n(Interactive Tooltips & Visual Highlighting)"]
    end

    USER_ACTION --> MERGE_FILTERS
    MERGE_FILTERS --> DISPATCH_REQ
    DISPATCH_REQ --> CTRL
    CTRL --> AST_BUILDER
    COMPILED_SQL --> DUCK_EXEC
    DUCK_EXEC --> RESULT_SET
    RESULT_SET --> ECHARTS_MAP
    ECHARTS_MAP --> RENDER_CANVAS
```

*Figure 10.6: Chart Studio AST Query & Dashboard Global Filter Execution Flowchart.*

---

### Workflow 7: Scheduled Job Execution, Overlap Lock & Chained Pipeline State Machine

This state machine diagram details how USHDRAT manages background automation, illustrating single-instance concurrency locking (`SKIPPED_OVERLAP`), execution logging, error capture, and automated downstream pipeline chaining.

```mermaid
stateDiagram-v2
    [*] --> Scheduled: Trigger Registered (Cron, Interval, or Date)
    
    Scheduled --> TriggerFired: Timer Interval Reached / Admin Clicks 'Run Now'
    
    state TriggerFired {
        [*] --> CheckLock: Evaluate runningJobs.add(jobId)
        CheckLock --> LockHeld: Lock Already Present (Running Elsewhere)
        CheckLock --> LockAcquired: Lock Successfully Acquired
    }

    LockHeld --> OverlapSkipped: Record Execution with Status = 'SKIPPED_OVERLAP' (0 ms)
    OverlapSkipped --> [*]: Exit Without Processing

    state LockAcquired {
        [*] --> InitializeLog: Create JobExecutionEntity (Status = 'RUNNING')
        InitializeLog --> Dispatch: Dispatch Task ('sync_dhis2_data' / 'refresh_facility_mart')
        
        state Dispatch {
            [*] --> ProcessingTask: Execute Business Service
            ProcessingTask --> TaskSuccess: Execution Completes Cleanly
            ProcessingTask --> TaskException: Unhandled Network or Database Exception
        }
    }

    TaskSuccess --> FinalizeSuccess: Record Status = 'SUCCESS', DurationMs & Result JSON
    TaskException --> FinalizeFailure: Record Status = 'FAILED', DurationMs & Capture Stack Trace

    state ChainingGate <<choice>>
    FinalizeSuccess --> ChainingGate
    FinalizeFailure --> ChainingGate

    ChainingGate --> ReleaseLock: Task != 'sync_dhis2_data'
    ChainingGate --> TriggerChainedJob: Task == 'sync_dhis2_data'

    state TriggerChainedJob {
        [*] --> AutoTriggerMart: Automatically Call martEngine.generateFacilityMart()
        AutoTriggerMart --> ReleaseLock: Chained Mart Refresh Dispatched
    }

    ReleaseLock --> [*]: Remove jobId from runningJobs Set
```

*Figure 10.7: Scheduled Job Execution, Overlap Lock & Chained Pipeline State Machine Diagram.*

