# Part VIII: Technical Architecture Explained in Plain English

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*System Topology, Frontend Signals, Modular Monolith Design, Dual Data Engines, and Cryptographic Continuity*

---

## 1. The Big Picture: System Topology

To understand how USHDRAT operates, imagine a busy state public health agency. When a health information officer in a remote local government area uploads an immunization spreadsheet, or when the State Health Commissioner opens an executive dashboard to review child mortality rates, a sequence of coordinated digital handoffs occurs across multiple specialized components.

```mermaid
flowchart TD
    subgraph CLIENT["1. Presentation Tier (Browser Client)"]
        BROWSER["Web Browser\n(Desktop, Laptop, or Tablet)"]
        ANGULAR["Angular 22 Standalone Application\n(Port :4200 / Production Nginx :80)\n- Fine-Grained Reactive Signals\n- NG-ZORRO Obsidian & Alabaster UI\n- Apache ECharts Visualization"]
    end

    subgraph NETWORK["2. Network & Gateway Layer"]
        PROXY["Reverse Proxy / Web Gateway\n(TLS Termination, CORS, Session Cookie & Bearer Routing)"]
    end

    subgraph BACKEND["3. Core Platform (Spring Boot 3.4.2 Modular Monolith)"]
        CONTROLLERS["REST API Controllers\n(/api/v1/*, /hub_api/*)\nInput Validation & Status Translation"]
        SERVICES["Application Business Services\nIngestion, Harmonisation, Analytics, Security"]
        VTHREADS["Java 21 Virtual Threads (Project Loom)\nHigh-Concurrency I/O & Non-Blocking Execution"]
        SECURITY["Unified Security Filter\n(Cookie Session + Bearer Token + RBAC)"]
    end

    subgraph STORAGE["4. Dual Data Engine Storage Tier"]
        subgraph OLTP["Transactional Store (OLTP)"]
            PG["PostgreSQL 16 Database\n- Relational Metadata (32 Tables)\n- Users, Roles, Teams & Sharing\n- Master Facility List (MFL)\n- Routine Observation Tallies"]
        end
        subgraph OLAP["Vectorized Analytical Store (OLAP)"]
            DUCK["Embedded DuckDB 1.2+ Engine\n(Native In-Process JNI Vector Processor)"]
            VAULTS["Local NVMe Parquet Vaults\n(/vaults/default/{slug}.parquet)\nZstandard (ZSTD) Compressed Columnar Storage"]
        end
    end

    BROWSER <-->|Interactive UI Clicks & Signals| ANGULAR
    ANGULAR <-->|HTTP/REST JSON & Multipart Streams| PROXY
    PROXY <-->|Internal Port :8080| CONTROLLERS
    CONTROLLERS <--> SERVICES
    SERVICES <--> VTHREADS
    SECURITY -.->|Governs Access| SERVICES

    SERVICES <-->|Spring Data JPA / HikariCP| PG
    SERVICES <-->|jOOQ Dynamic AST / In-Process JNI| DUCK
    DUCK <-->|Sub-Second Columnar Scans| VAULTS
```

### The Plain-English Analogy: The Public Health Archive
To demystify these technical layers, consider an analogy to a state health archives department:
* **The Front Desk (Angular 22 Frontend):** Where the user sits. It is clean, responsive, and organized with clear forms and interactive visual charts. The front desk clerk immediately checks your form for obvious errors (like a missing date) before sending it to the back office.
* **The Chief Operations Officer (Spring Boot 3.4 Backend):** Sits in the back office, ensuring that all state regulations, security clearances, and workflows are followed to the letter. It never lets unauthorized personnel into the vault and coordinates work across the filing clerks.
* **The Central Registry Ledger (PostgreSQL Database):** A secure, locked ledger that records who works in the building, what teams they belong to, what files exist, and who has permission to view them. Every transaction is recorded permanently with zero chance of conflicting entries.
* **The Rapid Research Librarian with Microfilm Reader (Embedded DuckDB & Parquet Vaults):** When an executive asks, *"Show me the five-year trend of malaria cases across all 1,200 clinics,"* the Chief Officer doesn't flip through hundreds of thousands of individual ledger pages. Instead, they hand the request to a specialized research librarian (DuckDB) who pulls out a single compressed, indexed microfilm roll (Apache Parquet) and scans millions of data points in less than a second.

---

## 2. The Angular 22 Frontend: Standalone Components & Signals

The user interface of USHDRAT was modernized from a legacy single-page application into a high-performance **Angular 22** workbench (`frontend-angular/`).

### Why Standalone Components?
In earlier versions of frontend frameworks, developers were required to register every component, button, and service inside complex configuration files called "Modules" (`NgModule`). This created tight coupling: modifying a single health data table often forced the browser to recompile and download massive bundles of unrelated code.

Angular 22's **Standalone Components** eliminate this overhead:
* **Self-Contained Modularity:** Every screen, modal, and drawer imports only the exact dependencies it requires.
* **Faster Initial Page Loads:** When an officer opens the Login screen, their browser downloads only the authentication code, leaving the heavy charting and GIS mapping libraries unloaded until explicitly requested.
* **Tree-Shaking:** Any unused visual component is automatically pruned from the production release bundle, keeping download sizes tiny even on constrained rural 3G internet connections.

### Reactive Signals: Replacing Redux
Legacy web applications often relied on centralized state management stores like Redux, which required hundreds of lines of boilerplate code ("actions", "reducers", "selectors", and "dispatchers") just to update a simple filter on a dashboard.

USHDRAT uses **Angular Signals**:
* **Fine-Grained Reactivity:** A Signal is a lightweight wrapper around a value that automatically notifies only the exact parts of the screen that depend on it when it changes.
* **Zero Boilerplate:** If an analyst selects a different Local Government Area in the dashboard filter, only the charts referencing that LGA recalculate their data. The rest of the page remains untouched, eliminating screen flicker and unnecessary re-rendering.
* **Predictable Data Flow:** Signals make data flow transparent and easily debuggable, ensuring that complex state interactions (like mapping 50 wide spreadsheet columns to health indicators) behave deterministically.

### NG-ZORRO & The Obsidian & Alabaster Design System
The visual presentation is powered by **NG-ZORRO**, an enterprise-grade component library customized into USHDRAT's signature **Obsidian & Alabaster** theme:
* High-contrast typography designed for readability under harsh office lighting or field conditions.
* Accessible data tables featuring sticky headers, horizontal scrolling, and multi-column sorting.
* Seamless integration with **Apache ECharts** for responsive visual analytics.

---

## 3. The Spring Boot 3.4 Backend: The Modular Monolith

### Why a Modular Monolith Instead of Microservices?
A common trend in modern software engineering is to divide systems into dozens of independently deployed "microservices" communicating over network connections. For USHDRAT, a distributed microservice architecture was explicitly evaluated and rejected in favor of a **Java 21 Spring Boot 3.4 Modular Monolith**.

Four fundamental operational requirements drove this decision:
1. **Coordinated Two-Phase Dual-State Consistency (PostgreSQL + Local Filesystem):**
   When an M&E officer uploads a new health dataset, USHDRAT must coordinate relational metadata in PostgreSQL with physical Parquet file storage on disk. Because PostgreSQL transactions and the POSIX filesystem do not participate in a single distributed XA transaction, USHDRAT employs a coordinated two-phase workflow: staging the Parquet file in a scratch directory, registering an `IngestionRollbackEvent`, committing the database transaction via Spring `@Transactional`, and executing an atomic filesystem move (`StandardCopyOption.ATOMIC_MOVE`). If the database transaction rolls back, an `@TransactionalEventListener(phase = AFTER_ROLLBACK)` immediately purges the staged scratch file, preventing orphaned storage leaks.
2. **High-Throughput In-Process Data Pipelines:**
   Compiling the state-wide Facility Analytics Mart requires aggregating millions of routine observation records and joining them with Master Facility List hierarchies. In a microservice model, transmitting millions of rows across network boundaries creates prohibitive serialization and network overhead. Inside our modular monolith, `FacilityAnalyticsMartEngine` orchestrates data flow efficiently: streaming PostgreSQL records to temporary CSV buffers via high-speed `FastCSV`, loading them into embedded DuckDB via `read_csv_auto()`, executing dynamic in-memory PIVOT and arithmetic indicator projections, and materializing the final Zstandard-compressed Parquet vault—all within a single JVM container process without inter-service network congestion.
3. **Zero-Latency Security Context:**
   Every single dataset preview, chart query, and team share requires evaluating user permissions. Passing authentication tokens and validating security contexts across internal network boundaries introduces latency. A modular monolith enforces role-based access control in-process with zero network overhead.
4. **Java 21 Virtual Threads (Project Loom):**
   Traditionally, servers required complex reactive programming frameworks (like WebFlux or RxJava) to handle hundreds of simultaneous connections without exhausting the operating system thread pool. Java 21 introduces **Virtual Threads**—lightweight execution threads managed by the Java Virtual Machine. USHDRAT can handle thousands of concurrent file uploads, database queries, and background tasks using straightforward, readable code without thread exhaustion.

### Separation of Concerns: Controllers, Services, and Repositories
Inside the Spring Boot backend (`backend-spring/`), code is organized into strict architectural layers:
* **REST Controllers (`controller`):** Act as the system's front door. They receive incoming HTTP requests, enforce data validation constraints (e.g., checking that an email format is valid), and translate Java objects into standardized JSON responses. Controllers contain zero business logic.
* **Application Services (`service`):** The engine room of the platform. Services enforce public health business rules, execute mathematical indicator formulas, coordinate multi-stage ingestion pipelines, and manage database transactions.
* **Repositories (`repository`):** The data access layer. Built on Spring Data JPA, repositories execute type-safe SQL queries against PostgreSQL without requiring manual database connection management.

---

## 4. The Dual Data Engine: PostgreSQL + DuckDB & Parquet

The most critical architectural innovation in USHDRAT is its **Dual Data Engine**. Instead of forcing a single database to handle two conflicting types of workloads, USHDRAT pairs two complementary data technologies:

```
+---------------------------------------------------------------------------------------------------+
|                                 THE DUAL DATA ENGINE MODEL                                        |
+---------------------------------------------------------------------------------------------------+
|  TRANSACTIONAL ENGINE (OLTP)                       |  ANALYTICAL ENGINE (OLAP)                    |
|  Technology: PostgreSQL 16                         |  Technology: Embedded DuckDB 1.2+ & Parquet   |
+----------------------------------------------------+----------------------------------------------+
|  Primary Purpose:                                  |  Primary Purpose:                            |
|  - Relational consistency & transactional safety   |  - Vectorized aggregation across millions     |
|  - User accounts, passwords & access tokens        |    of routine public health facility rows    |
|  - Teams, permissions, and granular resource share |  - Dynamic filtering, grouping & charting    |
|  - Master Facility List (MFL) hierarchy records    |  - Fast columnar scans (ANC4, Penta-3 rates) |
|  - Background job schedules & execution logs       |  - Sub-second chart rendering in dashboards  |
|                                                    |                                              |
|  Data Storage Model:                               |  Data Storage Model:                         |
|  - Row-oriented relational tables                  |  - Column-oriented Apache Parquet vaults     |
|  - ACID transactional guarantees                   |  - Zstandard (ZSTD) compressed blocks        |
|  - Read/write row locks & foreign key constraints  |  - In-memory vectorized SIMD execution       |
+----------------------------------------------------+----------------------------------------------+
```

### Why Row-Oriented Databases Struggle with Analytics
Traditional relational databases like PostgreSQL store data on disk row by row:
```
[Row 1: Facility A, Jan 2026, 45 ANC Visits, 12 Deliveries, 80 Penta-3 Doses, Public, Primary...]
[Row 2: Facility B, Jan 2026, 12 ANC Visits,  4 Deliveries, 25 Penta-3 Doses, Private, Secondary...]
```
If an analyst wants to calculate the **Total ANC Visits across all 1,200 facilities**, a row-oriented database must read every single byte of every single row off the storage disk—including facility addresses, contact phone numbers, ownership types, and dozens of unrelated health metrics—just to extract the one number it needs. As historical surveillance data grows into millions of records, queries slow to a crawl.

### Why Columnar Parquet & DuckDB Excel at Analytics
In an **Apache Parquet** file, data is stored column by column:
```
[Column 'facility_name': Facility A, Facility B, Facility C...]
[Column 'anc_visits':    45, 12, 88, 104, 30...]
[Column 'penta3_doses':  80, 25, 110, 95, 42...]
```
When DuckDB calculates total ANC visits:
1. **Projection Pushdown:** It reads **only** the `anc_visits` column from disk, completely ignoring all other columns.
2. **Extreme Compression:** Because all values in a column share the same data type (e.g., all are integers), **Zstandard (ZSTD)** compression typically achieves 70%–90% storage savings relative to raw CSV (dependent on data cardinality and type).
3. **Vectorized SIMD Processing:** DuckDB processes data in memory vectors of 2,048 rows at a time, utilizing modern CPU vector instructions (SIMD) to aggregate hundreds of thousands of records in single-digit milliseconds under benchmark SSD configurations.

### The Parquet Vault Storage Layout
Master Parquet files are stored permanently on local NVMe disk storage at:  
`/vaults/default/{slug}.parquet`  
* Each file is strictly managed by the backend storage service.
* Files are accessed by DuckDB via atomic read-only or exclusive write connections, eliminating data corruption.

---

## 5. Security, Authentication & Cryptographic Continuity

Public health repositories house sensitive epidemiologic and operational data. USHDRAT implements defense-in-depth security while ensuring seamless continuity for existing user accounts.

```mermaid
flowchart TD
    REQ["Incoming HTTP Request"] --> FILTER["UnifiedAuthenticationFilter\n(OncePerRequestFilter)"]
    
    FILTER --> HAS_BEARER{"Has 'Authorization: Bearer <token>'?"}
    HAS_BEARER -->|Yes| TOKEN_AUTH["Validate Token against user_token / PAT\nCheck Expiration & Build Security Context"]
    HAS_BEARER -->|No| HAS_COOKIE{"Has Active HTTP Session Cookie?"}
    
    HAS_COOKIE -->|Yes| COOKIE_AUTH["Resolve User Principal from Session\nLoad Roles, Orgs & Teams"]
    HAS_COOKIE -->|No| ANONYMOUS["Assign Anonymous Guest Principal"]
    
    TOKEN_AUTH & COOKIE_AUTH & ANONYMOUS --> PREAUTH{"@PreAuthorize Evaluation\n(ResourceAccessEvaluator)"}
    PREAUTH -->|Authorized| ENDPOINT["Execute Business Logic"]
    PREAUTH -->|Unauthorized| REJECT["Return HTTP 401 / 403 (RFC 7807)"]
```

### The Unified Authentication Filter
In enterprise platforms, users access the system in two ways: humans logging in via web browsers, and automated scripts (or external BI tools) communicating via API tokens.

USHDRAT's `UnifiedAuthenticationFilter` handles both seamlessly:
1. **Priority 1: Bearer Token Header:** If an incoming request includes `Authorization: Bearer <token>`, the filter queries the `user_tokens` table in PostgreSQL. Tokens are 64-character hexadecimal opaque strings generated via `SecureRandom` on login (with a 30-day validity) or provisioned by users as Personal Access Tokens (PATs).
2. **Priority 2: HTTP Session Cookie:** If no Bearer token is provided, the filter checks for an established server-side session cookie (`JSESSIONID`).
3. **Stateless Password Recovery JWT:** Note that JSON Web Tokens (JWT, signed with HS256) are used strictly for time-limited, stateless password recovery flows (`/forgot-password` and `/reset-password`), not for interactive session logins or PAT authentication.
4. **Context Population:** Upon successful validation, the user's identity, administrative roles, organization memberships, and team affiliations are loaded into the thread's `SecurityContextHolder`.

### Cryptographic Continuity: Werkzeug Scrypt Password Hashing
When migrating legacy platforms, organizations often face a severe disruption: forcing every user in the state to reset their password because the new backend uses a different password hashing algorithm.

USHDRAT completely avoids this disruption through `WerkzeugScryptPasswordEncoder`:
* **The Challenge:** The legacy Python/Flask backend hashed user passwords using Python's Werkzeug library with Scrypt formatting:  
  `scrypt:32768:8:1$<salt>$<hash>`
* **The Solution:** The Spring Boot backend embeds BouncyCastle's cryptographic Scrypt provider configured with identical parameters ($N=32768$, $r=8$, $p=1$, 16-character alphanumeric salt, 64-byte key length).
* **The Result:** Existing user accounts from previous years log in instantly with their existing passwords without interruption or administrative overhead.

---

## 6. Infrastructure, Docker Runtime & Memory Ergonomics

USHDRAT is designed for reliable containerized deployment on Linux server infrastructure.

```mermaid
flowchart LR
    subgraph DOCKER["Docker Compose Runtime Topology"]
        NGINX["frontend-angular\n(Nginx Alpine - Port :80 / :4200)\nStatic Assets & Reverse Proxy"]
        SPRING["backend-spring\n(Ubuntu LTS Minimal - Port :8080)\nJava 21 LTS + Embedded DuckDB JNI"]
        POSTGRES["ushdrat-db-spring\n(PostgreSQL 16 Alpine - Port :5433)\nRelational Database Volume"]
    end

    NGINX <-->|Proxies /api & /hub_api| SPRING
    SPRING <-->|"JDBC Pool (HikariCP)"| POSTGRES
    SPRING <-->|Local File Volume Mount| VAULT["Persistent Volumes\n/application/vaults\n/application/uploads"]
```

### The Minimal Ubuntu LTS Runtime (Eliminating Alpine musl Crashes)
While Alpine Linux is popular for container images due to its small file size, it uses the `musl` C standard library. Embedded native C++ engines like DuckDB, when interacting with Java JNI and high-throughput memory allocators (`jemalloc`), can trigger fatal memory segmentation faults (`SIGSEGV`) under `musl`.

USHDRAT deploys `backend-spring` on a **minimal Ubuntu LTS base image with standard GNU C Library (`glibc`)**:
* 100% stable JNI memory execution during heavy analytical queries.
* Multi-stage Docker build separating Maven compilation from the lightweight production runtime.
* Non-privileged container execution (running as dedicated user UID `10001` for container security).

### JVM Memory Ergonomics & The 60/40 Rule
Because USHDRAT runs both a Java Virtual Machine (Spring Boot) and an embedded C++ analytical engine (DuckDB) within the same container, memory must be budgeted deliberately:

```
+---------------------------------------------------------------------------------------------------+
|                        CONTAINER MEMORY BUDGET ALLOCATION (e.g., 4 GB Total)                      |
+---------------------------------------------------------------------------------------------------+
|  [ 60% Maximum JVM Heap (-Xmx2400m) ]           |  [ 40% Off-Heap & Native DuckDB Allocation ]    |
|  - Spring MVC request processing                |  - DuckDB in-memory vector cache                |
|  - Hibernate / JPA entity graphs                |  - Columnar Parquet decompression buffers       |
|  - FastCSV / FastExcel streaming parsers        |  - Native C++ SIMD vector processing buffers    |
+---------------------------------------------------------------------------------------------------+
```

By capping the JVM heap to **60%** of total container RAM, the remaining **40%** is permanently reserved for DuckDB's off-heap native memory allocations, completely preventing Out-Of-Memory (OOM) container termination during large health mart recompilations.

