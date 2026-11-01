# Phase 1: System Discovery & Evidence Baseline Audit

**Document Ref:** `docs/STAGE1_SYSTEM_DISCOVERY.md`  
**Execution Context:** Task 1.1 — Repository Baseline, Git Verification, Migration History, and System Boundary Inventory  
**Auditor:** Automated Engineering Intelligence / Re-Architecture Task Force  
**Audit Date:** October 31, 2026  
**Status:** Complete & Verified (Read-Only Workspace Audit)  

---

# Section 1: Repository Baseline & System Boundary Inventory

## 1.1 Git & Workspace Baseline

An exhaustive, non-mutating Git inspection was executed at the local repository root. All environment and Git parameters were verified without altering any branch, working tree, or commit state.

| Metric | Verification Result |
| :--- | :--- |
| **Local Repository Path** | `/Users/taofeeqowoyele/Projects/ushdrat-personal/ushdrat` |
| **Active Git Branch** | `rebuild/springboot-angular` |
| **All Local Branches** | `feature/angular-frontend`, `main`, `* rebuild/springboot-angular` |
| **Remote Tracking Branches** | `origin/feature/angular-frontend`, `origin/main`, `origin/rebuild/springboot-angular`, `upstream/main`, `upstream/feature/angular-frontend` |
| **Current HEAD Commit SHA** | `b2d31e9c633064b6120dcfd1cf36c434bc2541a3` |
| **HEAD Author** | `Taofeeq Owoyele` |
| **HEAD Commit Date** | `Mon Oct 26 21:18:28 2026 +0100` |
| **HEAD Commit Subject** | `Chart Studio Implementation` |
| **Working Tree Status** | Clean (`git status -s` yielded no uncommitted or modified files prior to documentation) |

### Recent Commit Log (Top 5 Commits)
```text
b2d31e9 Chart Studio Implementation (HEAD -> rebuild/springboot-angular, upstream/feature/angular-frontend, origin/rebuild/springboot-angular, origin/feature/angular-frontend, feature/angular-frontend)
77fcd6a Correct no view for ingested data
5ddc2f9 Updated documentation
0d9e2fb Resolved data and parquet view issues
d811bb3 Responsive Viewport
```

---

## 1.2 Application Component Boundaries & Complete File Manifests

The workspace contains three distinct application tiers alongside root orchestration artifacts:
1. `backend/`: Authoritative Python/Flask application serving REST APIs, DuckDB/Polars columnar processing, and scheduled tasks.
2. `frontend-angular/`: Modern enterprise frontend implemented in Angular 22 with Tailwind CSS v4 and NG-ZORRO (Ant Design Angular).
3. `frontend/`: Legacy React 19 application utilizing Redux Toolkit and Ant Design React.

### 1.2.1 Backend Component Manifest (`backend/`)
Total physical files (excluding `.venv/`, `venv/`, `__pycache__/`, `.pytest_cache/`, and `.DS_Store`): **108 files**.

| Path | Size (Bytes) | Category / Architectural Role |
| :--- | :--- | :--- |
| `backend/.dockerignore` | 630 | Container Build Exclusions |
| `backend/.gitignore` | 3,938 | Version Control Rules |
| `backend/Dockerfile` | 1,522 | Production Container Definition (Gunicorn entrypoint) |
| `backend/Dockerfile copy` | 2,153 | Production Backup Container Definition |
| `backend/Dockerfile_dev` | 1,065 | Active Development Container Definition (Debugpy & `run.py`) |
| `backend/init.sh` | 444 | Container Entrypoint & Database/Seed Initialization Script |
| `backend/run.py` | 571 | Application Entrypoint (Flask development server on `0.0.0.0:5080`) |
| `backend/celery_worker.py` | 175 | Celery Worker CLI Entrypoint |
| `backend/config.py` | 3,492 | Application Configuration & Environment Parser |
| `backend/requirements.txt` | 2,762 | Full Runtime Dependency Manifest (155 packages) |
| `backend/app/__init__.py` | 10,964 | Application Factory (`create_app`), Blueprint & Extension Registrations |
| `backend/app/extensions.py` | 1,100 | Flask Extensions (`db`, `mail`, `login_manager`, `cache`, `celery`) |
| `backend/app/commons/app_security.py` | 3,669 | JWT Generation, Password Hashing & Token Verification |
| `backend/app/commons/base_model.py` | 1,633 | SQLAlchemy Base Class with JSON Serialization Helpers |
| `backend/app/commons/cli.py` | 24,485 | Flask CLI Commands (`create-demo-user`, `load-organisation-mappings`, etc.) |
| `backend/app/commons/common_tools.py` | 281 | Shared Utility Helpers |
| `backend/app/commons/db_encrypt.py` | 1,003 | Database Field Encryption Utilities |
| `backend/app/commons/encoders.py` | 1,068 | Custom JSON Provider & Encoders for Datetime/Decimal/UUID |
| `backend/app/commons/resource.py` | 11,061 | Base CRUD RESTful Resource with Pagination & Sorting |
| `backend/app/commons/resource_old.py` | 7,141 | Deprecated Base Resource Implementation |
| `backend/app/commons/route.py` | 887 | Authentication Decorators (`token_required`) |
| `backend/app/commons/search_repository.py` | 1,400 | Elasticsearch Indexing & Query Helpers (Ghost Path) |
| `backend/app/models/core.py` | 12,487 | Core User, Role, Team, Organization & Token Data Models |
| `backend/app/models/dataset.py` | 14,975 | Dataset, Columns, DatasetFiles, Tags & Category Models |
| `backend/app/models/scheduled_jobs.py` | 2,128 | Persistent Scheduled Job Model for APScheduler |
| `backend/app/modules/data_source/models.py` | 10,688 | DataElement, OrgUnit, OrgMapping, Indicator & Value Models |
| `backend/app/modules/data_source/utils.py` | 5,810 | Data Source Transformation Utilities |
| `backend/app/modules/data_source/views.py` | 33,203 | Data Source API Endpoints (File Datasource, Indicators, Datasets) |
| `backend/app/modules/dhis/tasks.py` | 9,876 | Asynchronous Celery Tasks for DHIS2 Data Sync |
| `backend/app/modules/dhis/utils/dhis_api_util.py` | 5,165 | DHIS2 REST Client Helper (HTTP requests to remote DHIS2) |
| `backend/app/modules/dhis/utils/dhis_etl_data_processor.py` | 11,932 | Polars/DuckDB ETL Pipeline for DHIS2 Analytics |
| `backend/app/modules/dhis/utils/dhis_period_util.py` | 27,263 | DHIS2 Period Transformation & Calculation Utilities |
| `backend/app/modules/dhis/views.py` | 10,327 | DHIS2 Synchronization & Configuration API Endpoints |
| `backend/app/modules/visualize/entities.py` | 10,285 | Chart Schema Entities, Visual Configs & Enums |
| `backend/app/modules/visualize/models.py` | 5,331 | Chart, Dashboard & Visual Widget Database Models |
| `backend/app/modules/visualize/services/agent_function_service.py` | 7,182 | Smolagents Tool Definitions for Autonomous Data Queries |
| `backend/app/modules/visualize/services/agent_service.py` | 10,669 | OpenAI / Smolagents CodeAgent Setup & Execution |
| `backend/app/modules/visualize/services/chart_predictor.py` | 12,262 | Heuristic & Statistical Chart Recommendation Engine |
| `backend/app/modules/visualize/services/chart_util.py` | 4,683 | Chart Options & ECharts Specification Builder |
| `backend/app/modules/visualize/services/data_processor.py` | 4,696 | Column Aggregation & DuckDB SQL Query Builder |
| `backend/app/modules/visualize/services/dataset_analytics.py` | 9,054 | Statistical Summary & Distribution Profiler |
| `backend/app/modules/visualize/services/function_call.py` | 5,533 | LLM Function Calling Schema Wrappers |
| `backend/app/modules/visualize/services/function_call_service.py` | 10,795 | LLM Function Call Orchestration Layer |
| `backend/app/modules/visualize/views/core.py` | 11,921 | Visualization Endpoints (Chart Data, Charts, Dashboards) |
| `backend/app/routes/auth.py` | 9,298 | Authentication Routes (Login, Register, Password Reset) |
| `backend/app/routes/hub_api_blueprint.py` | 4,125 | Legacy Hub API Routing Blueprint |
| `backend/app/routes/scheduler_routes.py` | 4,486 | APScheduler Task Management Routes |
| `backend/app/scheduler/executor.py` | 1,815 | APScheduler Job Execution Wrapper |
| `backend/app/scheduler/registry.py` | 744 | Scheduler Job Registry |
| `backend/app/scheduler/service.py` | 7,129 | SQLAlchemyJobStore Scheduler Lifecycle Manager |
| `backend/app/scheduler/task.py` | 18,938 | Task Definitions (Ingestion, Sync, Refresh) |
| `backend/app/services/dhis_data_service.py` | 8,957 | Data Extraction Service for DHIS2 Data Values |
| `backend/app/services/email_service.py` | 1,384 | Flask-Mail Transactional Email Dispatcher |
| `backend/app/templates/email/forgot_password.html` | 12,999 | Password Reset HTML Email Template (Primary) |
| `backend/app/templates/email/forgot_password1.html` | 4,643 | Password Reset HTML Email Template (Alternative) |
| `backend/app/uploads/bauchi_organisation_hierarchy.csv` | 84,949 | Physical Seed: Bauchi State Facility Hierarchy (CSV) |
| `backend/app/utils/chart_utils.py` | 138 | Minimal Chart Helper Utility |
| `backend/app/utils/database_utils.py` | 4,181 | Direct SQL Execution & Dynamic Introspection Helpers |
| `backend/app/utils/dataset_utils.py` | 18,627 | Parquet & CSV Introspection, Schema Inference & DuckDB Reads |
| `backend/app/utils/sqlutils.py` | 2,946 | SQL Parsing & Sanitization Helpers |
| `backend/app/vaults/datasets.py` | 44,879 | UNAIDS & Indicator Dataset Registry Specifications |
| `backend/app/vaults/default/nhdars_hiv_matched_facility_list.parquet` | 33,420 | Physical Seed: NHDARS HIV Matched Facilities (Parquet) |
| `backend/app/vaults/default/nhmis_dhis2_matched_facility_list.parquet` | 88,082 | Physical Seed: NHMIS DHIS2 Matched Facilities (Parquet) |
| `backend/app/vaults/dhis/lyLU2wR22tC_cocs.parquet` | 7,643 | Physical Seed: Category Option Combinations (Parquet) |
| `backend/app/vaults/dhis/lyLU2wR22tC_data_elements.parquet` | 34,711 | Physical Seed: DHIS2 Data Elements (Parquet) |
| `backend/app/vaults/dhis/lyLU2wR22tC_merged.parquet` | 4,000 | Physical Seed: Merged Metadata Snapshot (Parquet) |
| `backend/app/vaults/dhis/lyLU2wR22tC_org_units.parquet` | 35,851 | Physical Seed: DHIS2 Org Units (Parquet) |
| `backend/app/views/__init__.py` | 0 | Views Package Init |
| `backend/app/views/connection.py` | 6,922 | Database & API Connection Management Endpoints |
| `backend/app/views/core.py` | 13,062 | Core Entity Endpoints (Users, Roles, Teams, Orgs) |
| `backend/app/views/dataset.py` | 6,730 | Dataset Management & Metadata Endpoints |
| `backend/app/views/dataset_file.py` | 4,057 | Dataset File Attachment Endpoints |
| `backend/app/views/hub_api.py` | 26,896 | Legacy Hub REST Resources |
| `backend/app/views/share.py` | 3,753 | Dataset & Dashboard Sharing Permissions |
| `backend/app/views/workspace.py` | 1,416 | User Workspace Overview Endpoints |
| `backend/migrations/*` (24 files) | Variable | 20 Linear Alembic Revision Scripts + Configuration (See 1.3) |
| `backend/tests/*` (9 files) | Variable | Unit & Functional Pytest Test Suite (See 1.4) |

---

### 1.2.2 Angular 22 Frontend Manifest (`frontend-angular/src/app/`)
Total physical source files under `frontend-angular/src/app/`: **127 files**.
Architectural style: Standalone Angular 22 components (without redundant `standalone: true`), typed API services, Signals, and reactive form integration.

#### 1. Root Application Shell & Routing (6 files)
- `app.component.ts` (328 bytes)
- `app.component.html` (32 bytes)
- `app.component.css` (28 bytes)
- `app.component.spec.ts` (798 bytes)
- `app.config.ts` (1,046 bytes) — Provides Router, HTTP Client, Auth Interceptor, NG-ZORRO animations
- `app.routes.ts` (5,678 bytes) — Declarative lazy routing matrix

#### 2. Core Architecture (`core/`) (31 files)
- **API Models (`core/api/models/`):**
  - `analytics.models.ts` (2,769 bytes)
  - `dataset.models.ts` (3,546 bytes)
  - `ingestion.models.ts` (3,781 bytes)
  - `scheduler.models.ts` (1,587 bytes)
  - `index.ts` (142 bytes)
- **API Utilities (`core/api/`):**
  - `form-data.util.ts` (1,131 bytes) & `form-data.util.spec.ts` (2,258 bytes)
  - `query-params.util.ts` (540 bytes)
  - `index.ts` (97 bytes)
- **Auth Guard, Interceptor & Service (`core/auth/`):**
  - `auth-guard/auth.guard.ts` (468 bytes) & `auth.guard.spec.ts` (1,949 bytes)
  - `auth-interceptor/auth.interceptor.ts` (1,156 bytes) & `auth.interceptor.spec.ts` (2,833 bytes)
  - `auth-service/auth.service.ts` (4,277 bytes) & `auth.service.spec.ts` (3,166 bytes)
  - `auth.models.ts` (1,414 bytes)
  - `index.ts` (170 bytes)
- **Core API Client Services (`core/services/`):**
  - `analytics-api-service/analytics-api.service.ts` (7,068 bytes) & `analytics-api.service.spec.ts` (8,737 bytes)
  - `connection-api-service/connection-api.service.ts` (4,559 bytes) & `connection-api.service.spec.ts` (6,413 bytes)
  - `dataset-api-service/dataset-api.service.ts` (7,130 bytes) & `dataset-api.service.spec.ts` (10,742 bytes)
  - `dhis-api-service/dhis-api.service.ts` (4,875 bytes) & `dhis-api.service.spec.ts` (6,711 bytes)
  - `scheduler-api-service/scheduler-api.service.ts` (4,543 bytes) & `scheduler-api.service.spec.ts` (6,349 bytes)
  - `workspace-api-service/workspace-api.service.ts` (1,223 bytes) & `workspace-api.service.spec.ts` (2,064 bytes)
  - `index.ts` (366 bytes)
- **Icon Registry:**
  - `core/icons.ts` (1,986 bytes) — Preloaded Ant Design icon definitions

#### 3. Layout Components (`layout/`) (8 files)
- **App Shell (`layout/app-shell/`):**
  - `app-shell.component.ts` (7,100 bytes)
  - `app-shell.component.html` (19,197 bytes)
  - `app-shell.component.css` (402 bytes)
  - `app-shell.component.spec.ts` (4,093 bytes)
- **Auth Shell (`layout/auth-shell/`):**
  - `auth-shell.component.ts` (353 bytes)
  - `auth-shell.component.html` (5,943 bytes)
  - `auth-shell.component.css` (28 bytes)
  - `auth-shell.component.spec.ts` (925 bytes)

#### 4. Shared Components & Mappers (`shared/`) (6 files)
- **ECharts Card (`shared/echarts-card/`):**
  - `echarts-card.component.ts` (4,913 bytes)
  - `echarts-card.component.html` (3,426 bytes)
  - `echarts-card.component.css` (60 bytes)
  - `echarts-card.component.spec.ts` (3,388 bytes)
- **ECharts Data Mapper (`shared/echarts-mapper/`):**
  - `echarts-mapper.util.ts` (7,782 bytes)
  - `echarts-mapper.util.spec.ts` (4,463 bytes)

#### 5. Feature Modules (`features/`) (76 files)
Every feature component is partitioned into `.ts`, `.html`, `.css`, and `.spec.ts`:
- **Analytics Subsystem (`features/analytics/`):**
  - `chart-studio/`: Visual chart builder, dimension mapping, and preview generator (4 files)
  - `dashboards/`: Multi-card grid dashboard composer (4 files)
  - `facility-mart/`: Facility-level health indicator viewer (4 files)
  - `indicators/`: Arithmetic formula builder (Numerator / Denominator × Multiplier) (4 files)
- **Authentication Subsystem (`features/auth/`):**
  - `login/`: Credential authentication & session storage (4 files)
  - `register/`: New user onboarding form (4 files)
  - `forgot-password/`: Email password reset trigger (4 files)
  - `reset-password/`: Token-based password modification (4 files)
- **Dataset Catalog & Viewer (`features/datasets/`):**
  - `dataset-catalog/`: Paginated dataset search, cards, and tagging (4 files)
  - `dataset-detail/`: DuckDB schema introspection, statistics, and preview (4 files)
- **Ingestion & ETL (`features/ingestion/`):**
  - `database-import/`: SQL connection configuration & query import (4 files)
  - `dhis2-sync/`: DHIS2 server connection, org-unit tree, and data sync (4 files)
  - `facility-mapping/`: Master Facility List cross-source mapping tool (4 files)
  - `file-upload/`: Raw CSV/Excel file ingestion (4 files)
  - `harmonized-upload/`: Standardized indicator bulk ingestion (4 files)
- **Operations & Administration (`features/operations/`):**
  - `profile/`: User profile settings and API token generation (4 files)
  - `scheduler/`: Cron / interval job manager with execution history (4 files)
  - `teams/`: Role-based team membership and organization management (4 files)
- **Workspace (`features/workspace/`):**
  - `workspace-overview/`: Dashboard landing page summarizing active assets (4 files)

---

### 1.2.3 Legacy React Frontend Manifest (`frontend/src/`)
Total physical source files under `frontend/src/`: **190 files**.
- **Root Entrypoints:** `App.tsx` (4,711 bytes), `index.tsx` (2,412 bytes), `App.css`, `index.css`, `App.test.tsx`, `reportWebVitals.ts`, `setupTests.ts`.
- **API Clients (`frontend/src/api/` — 10 files):** Axios-based endpoints including `auth.api.ts`, `dataset.api.ts`, `schedulerApi.ts`, `crud.ts`, `http.api.ts`.
- **Chart Infrastructure (`frontend/src/chart/` — 8 files):** ECharts render wrappers (`chartOptionsFactory.ts`, `chartFunctions.ts`, `chartConfig.ts`, `chartObjects.tsx`).
- **Common Components (`frontend/src/common/` — 15 files):** Modal dialogues, popovers (`MetricPopover.tsx`), color pickers, and layout containers.
- **Components (`frontend/src/components/` — 44 files):**
  - `chart_components/` (17 files): `ChartEditor.tsx` (37,817 bytes), `ChartViewer.tsx`, `ChartAxis.tsx`, `PredictionGallery.tsx`.
  - Core UI: `AppLayout.tsx`, `NavigationMenu.tsx`, `ShareModal.tsx`, `ScheduleForm.tsx`, `DatasetUpload.tsx`.
- **Pages (`frontend/src/pages/` — 45 files):**
  - Visualizations: `Visualize.tsx`, `ChartEdit.tsx`, `DashboardPage.tsx`, `DashboardEdit.tsx`.
  - Metadata & ETL: `IndicatorBuilder.tsx` (28,335 bytes), `IndicatorBuilder copy.tsx` (34,348 bytes), `DatasetFromDhis.tsx`, `DatasetFromDb.tsx`, `OrganisationUnit.tsx`.
  - Admin & Operations: `SchedulerPage.tsx`, `Connections.tsx`, `Profile.tsx`, `Team.tsx`, `Users.tsx`.
- **State Management & Slices (`frontend/src/store/` — 5 files):** Redux Toolkit store (`authSlice.ts`, `userSlice.ts`, `errorLogging.middleware.ts`).
- **Locales & Styles (`locales/`, `styles/`, `types/` — 27 files):** JSON translations, styled-components theme definitions, TypeScript data interfaces.

---

## 1.3 Physical Seed Artifacts, Uploads, Vaults & Database Migrations on Disk

### 1.3.1 Database Migration Chain (`backend/migrations/`)
The Alembic migration directory exists on disk at `backend/migrations/` containing `alembic.ini`, `env.py`, `script.py.mako`, `README`, and 20 linear migration version scripts in `backend/migrations/versions/`.

Analysis of the revision tree reveals a **100% linear, single-branch schema migration chain** with no orphaned heads:

```
[aa4a2d0b67ed] initial migration (Root: down_revision=None)
      ↓
[e03dde0f6220] changing the identifier on columns table
      ↓
[4f57efa62d42] adding rows to dataset files table
      ↓
[b1c2bbb53128] adding lock to users and delete to datasets
      ↓
[dc1668fe4bef] add first name and last name to user
      ↓
[f43851ae1f07] drop databases
      ↓
[44d4588a09c6] adding datasource tables
      ↓
[91c006c7e59e] adding orgunit code
      ↓
[6a33c84f3229] adding org unit support tables
      ↓
[004acdfcbca1] remove properties column
      ↓
[e65b06e5ab7b] adding mapping table
      ↓
[866e7096e15c] adding period to data value
      ↓
[03e68738bc84] adding indicator table
      ↓
[5019b300cb60] add expression to column
      ↓
[0a1cd5fa05e0] add connection table
      ↓
[d9dfe5c0aee0] remove name from connection
      ↓
[c11ea2b31453] add log tables
      ↓
[6c9e950857da] add master column to mapping
      ↓
[17bb39c19282] change data source id to string
      ↓
[8104a782e2d0] adding scheduler tables (HEAD revision)
```

### 1.3.2 Physical File Inventory in Storage Directories
Direct inspection of `backend/app/uploads/` and `backend/app/vaults/` confirmed the exact physical files and byte sizes on disk:

| Directory | File Name | Size (Bytes) | Form Factor | Critical Role / Consumer |
| :--- | :--- | :--- | :--- | :--- |
| `backend/app/uploads/` | `bauchi_organisation_hierarchy.csv` | 84,949 | CSV text | Mandatory seed for `flask load-organisation-unit-metadata` in `init.sh` |
| `backend/app/vaults/default/` | `nhdars_hiv_matched_facility_list.parquet` | 33,420 | Apache Parquet | Mandatory seed for `flask load-organisation-mappings` in `init.sh` |
| `backend/app/vaults/default/` | `nhmis_dhis2_matched_facility_list.parquet` | 88,082 | Apache Parquet | Mandatory seed for `flask load-organisation-mappings` in `init.sh` |
| `backend/app/vaults/dhis/` | `lyLU2wR22tC_cocs.parquet` | 7,643 | Apache Parquet | Pre-cached DHIS2 Category Option Combinations |
| `backend/app/vaults/dhis/` | `lyLU2wR22tC_data_elements.parquet` | 34,711 | Apache Parquet | Pre-cached DHIS2 Data Elements Metadata |
| `backend/app/vaults/dhis/` | `lyLU2wR22tC_merged.parquet` | 4,000 | Apache Parquet | Pre-cached Merged DHIS2 Metadata Schema |
| `backend/app/vaults/dhis/` | `lyLU2wR22tC_org_units.parquet` | 35,851 | Apache Parquet | Pre-cached DHIS2 Organisation Units Hierarchy |

### 1.3.3 Reconciling Missing vs. Referenced Parquet Files
The audit cross-referenced codebase references against disk contents:
1. **UNAIDS Parquet Files (`backend/app/vaults/datasets.py`):**
   - References exist for 12 UNAIDS parquet datasets: `95-95-95.parquet`, `women.parquet`, `PMTCT.parquet`, `PLHIV.parquet`, `AIDS_related_deaths.parquet`, `rate.parquet`, `infections.parquet`, `diagnosis.parquet`, `cascade.parquet`, `uninfected.parquet`, `New_HIV_infections_overall.parquet`, and `expenditure_Country-reported.parquet`.
   - **Disk Verification:** **None of these 12 files exist on disk** in `backend/app/vaults/`. They represent unseeded external epidemiological indicators.
2. **`data_full.parquet`:**
   - Referenced in `backend/app/modules/data_source/views.py` (lines 447, 689) and in the facility mart UI components.
   - **Disk Verification:** Not present as a static seed. It is dynamically generated and exported at runtime when users trigger the file datasource consolidation routine.
3. **Container Initialization Requirement:**
   - In `init.sh` (lines 19-21), `flask load-organisation-unit-metadata` and `flask load-organisation-mappings` are executed unconditionally on every container start.
   - `backend/app/commons/cli.py` (line 551) explicitly checks:
     ```python
     parquet_path = Path(Config.PARQUET_PATH) / values["file_name"]
     if not parquet_path.is_file():
         raise click.ClickException(f"Parquet file not found: {parquet_path}")
     ```
   - If `nhdars_hiv_matched_facility_list.parquet`, `nhmis_dhis2_matched_facility_list.parquet`, or `bauchi_organisation_hierarchy.csv` are absent from disk or volume mounts, the container entrypoint crashes immediately.

---

## 1.4 Dependency & Technology Stack Reconciliation

### 1.4.1 Python Dependency Discrepancy
A severe discrepancy exists between the root-level dependency manifest and the backend service manifest:
- `requirements.txt` (Root): **35 packages** (a stripped-down baseline).
- `backend/requirements.txt`: **155 packages** (the authoritative container build manifest).

All 155 packages installed in the backend container build were analyzed and grouped into architectural roles:

```mermaid
pie title Backend Python Dependencies by Architectural Role (155 Packages)
    "CLI, Logging & Dev" : 41
    "Parsing & Validation" : 18
    "Search, NoSQL & AI" : 17
    "HTTP & Async Networking" : 17
    "Columnar Analytics & Parquet" : 16
    "Web, Auth & API" : 14
    "Caching & Background Queues" : 13
    "Relational ORM & Drivers" : 9
    "HTML & Text Processing" : 6
    "Security & Cryptography" : 3
    "General Utility (Tenacity)" : 1
```

#### Detailed Architectural Breakdown of `backend/requirements.txt`:
1. **Web, Auth & API (14 packages):**
   `Flask==3.1.0`, `Flask-RESTful==0.3.10`, `Flask-Login==0.6.3`, `flask-cors==5.0.1`, `Flask-Mail==0.10.0`, `PyJWT==2.10.1`, `Authlib==1.5.2`, `gunicorn==23.0.0`, `Werkzeug==3.1.3`, `itsdangerous==2.2.0`, `blinker==1.9.0`, `aniso8601==10.0.1`, `Jinja2==3.1.6`, `MarkupSafe==3.0.2`.
2. **Relational ORM, Migrations & DB Drivers (9 packages):**
   `SQLAlchemy==2.0.40`, `Flask-SQLAlchemy==3.1.1`, `Flask-Migrate==4.1.0`, `alembic==1.15.2`, `SQLAlchemy-Utils==0.42.0`, `psycopg2-binary==2.9.10`, `PyMySQL==1.1.2`, `greenlet==3.2.2`, `Mako==1.3.10`.
3. **Columnar Analytics, DataFrames & Statistical File I/O (16 packages):**
   `duckdb==1.2.2`, `polars==1.29.0`, `polars-lts-cpu==1.29.0`, `pandas==2.2.3`, `pyarrow==20.0.0`, `numpy==2.2.5`, `sqlglot==30.20.0`, `openpyxl==3.1.5`, `xlrd==2.0.2`, `pyreadstat==1.3.1`, `geopandas==1.1.1`, `shapely==2.1.1`, `pyproj==3.7.1`, `pyogrio==0.11.1`, `narwhals==2.6.0`, `et_xmlfile==2.0.0`.
4. **Caching, Scheduling & Background Queues (13 packages):**
   `APScheduler==3.11.3`, `Flask-Caching==2.3.1`, `redis==6.4.0`, `celery==5.5.3`, `kombu==5.5.4`, `billiard==4.2.2`, `amqp==5.3.1`, `vine==5.1.0`, `cachelib==0.13.0`, `tzlocal==5.4.4`, `pytz==2025.2`, `tzdata==2025.2`, `python-dateutil==2.9.0.post0`.
5. **Search, NoSQL & AI/LLM Packages (17 packages):**
   `elasticsearch==8.15.1`, `elastic-transport==8.17.1`, `pymongo==4.13.2`, `Flask-PyMongo==3.0.1`, `mongoengine==0.29.1`, `openai==2.1.0`, `litellm==1.75.8`, `langchain-openai==0.3.34`, `langchain-text-splitters==0.3.11`, `langgraph==0.6.8`, `langgraph-checkpoint==2.1.1`, `langgraph-prebuilt==0.6.4`, `langgraph-sdk==0.2.9`, `langsmith==0.4.32`, `smolagents==1.22.0`, `tiktoken==0.11.0`, `tokenizers==0.21.4`.
6. **Security & Cryptography (3 packages):**
   `cryptography==44.0.3`, `cffi==1.17.1`, `pycparser==2.22`.
7. **HTTP, Async & Network Clients (17 packages):**
   `aiohttp==3.12.15`, `aiohappyeyeballs==2.6.1`, `aiosignal==1.4.0`, `httpx==0.28.1`, `httpx-sse==0.4.1`, `httpcore==1.0.9`, `h11==0.16.0`, `requests==2.32.5`, `requests-toolbelt==1.0.0`, `urllib3==2.4.0`, `websocket-client==1.8.0`, `yarl==1.20.1`, `multidict==6.6.4`, `frozenlist==1.7.0`, `propcache==0.3.2`, `sniffio==1.3.1`, `anyio==4.9.0`.
8. **Validation, Parsing & Serialization (18 packages):**
   `pydantic==2.11.7`, `pydantic-settings==2.11.0`, `pydantic_core==2.33.2`, `annotated-types==0.7.0`, `marshmallow==3.26.1`, `dataclasses-json==0.6.7`, `jsonschema==4.25.1`, `jsonschema-specifications==2025.4.1`, `referencing==0.36.2`, `rpds-py==0.27.0`, `jsonpatch==1.33`, `jsonpointer==3.0.0`, `jiter==0.10.0`, `orjson==3.11.3`, `ormsgpack==1.10.0`, `PyYAML==6.0.2`, `zstandard==0.25.0`, `xxhash==3.6.0`.
9. **HTML, Markdown Processing & Scraping (6 packages):**
   `beautifulsoup4==4.13.4`, `soupsieve==2.7`, `lxml==6.0.0`, `markdown-it-py==4.0.0`, `markdownify==1.2.0`, `mdurl==0.1.2`.
10. **CLI, Logging, Testing & Runtime Utilities (40 packages):**
    `click==8.2.0`, `click-didyoumean==0.3.1`, `click-plugins==1.1.1.2`, `click-repl==0.3.0`, `colorama==0.4.6`, `rich==14.1.0`, `Pygments==2.19.2`, `prompt_toolkit==3.0.52`, `wcwidth==0.2.14`, `tqdm==4.67.1`, `sentry-sdk==2.28.0`, `python-dotenv==1.0.1`, `pytest==8.3.5`, `iniconfig==2.1.0`, `pluggy==1.5.0`, `setuptools==84.0.0`, `packaging==25.0`, `certifi==2025.4.26`, `charset-normalizer==3.4.2`, `idna==3.10`, `importlib_metadata==8.7.0`, `zipp==3.23.0`, `typing_extensions==4.13.2`, `typing-inspect==0.9.0`, `typing-inspection==0.4.1`, `mypy_extensions==1.1.0`, `attrs==25.3.0`, `six==1.17.0`, `filelock==3.19.1`, `distro==1.9.0`, `dnspython==2.7.0`, `regex==2025.7.34`, `primp==0.15.0`, `hf-xet==1.1.8`, `ddgs==9.5.4`, `networkx==3.5`, `pillow==11.3.0`, `fsspec==2025.7.0`, `gevent==25.9.1`, `zope.event==6.0`, `zope.interface==8.0.1`.
11. **Fault-Tolerance:**
    `tenacity==9.1.2`.

---

### 1.4.2 Frontend Technology Stack Comparison

| Dimension | Modern Architecture (`frontend-angular/`) | Legacy Architecture (`frontend/`) |
| :--- | :--- | :--- |
| **Framework Version** | **Angular 22** (`@angular/core`: `^22.2.0`) | **React 19** (`react`: `^19.1.0`, `react-dom`: `^19.1.0`) |
| **Design System** | **NG-ZORRO** (`ng-zorro-antd`: `^22.1.2`) + Tailwind CSS v4 | **Ant Design React** (`antd`: `^6.6.5`) + Styled Components |
| **Icons Library** | `@ant-design/icons-angular` (`^22.1.1`) | FontAwesome (`@fortawesome/react-fontawesome`: `^0.2.3`) |
| **Visualization Engine** | `echarts`: `^6.1.0`, `ngx-echarts`: `^22.0.0` | `echarts`: `^5.6.0`, `echarts-for-react`: `^3.0.2` |
| **State Management** | Angular Signals & Reactive RxJS (`rxjs`: `~7.8.0`) | Redux Toolkit (`@reduxjs/toolkit`: `^2.8.2`, `react-redux`: `^9.2.0`) |
| **Build & Tooling** | `@angular/build` (Vite / Esbuild engine), Node.js | `react-scripts`: `5.0.1` (Webpack 5 engine) |
| **Styling Framework** | Tailwind CSS v4 (`tailwindcss`: `^4.3.3`, PostCSS 8) | CSS Modules, Raw CSS, `styled-components: ^6.1.18` |
| **Test Runner** | **Vitest** (`vitest`: `^5.0.0`, `jsdom`: `^30.0.0`) | Jest (`@testing-library/react`: `^16.3.0`) |
| **TypeScript Version** | `typescript`: `~6.0.2` | `typescript`: `^4.9.5` |
| **Node / Browser Target** | Modern ESM (Chromium, Firefox, Safari) | Transpiled CommonJS / Webpack bundle |

---

## 1.5 Container, Runtime & Initialization Topology

### 1.5.1 Docker Compose Variant Analysis
Three compose files were inspected: `docker-compose.yaml` (active), `docker-compose copy.yaml`, and `docker-compose restore later.yaml`.

| Configuration | `docker-compose.yaml` (Active) | `docker-compose restore later.yaml` | `docker-compose copy.yaml` |
| :--- | :--- | :--- | :--- |
| **Backend Dockerfile** | `Dockerfile_dev` | `Dockerfile_dev` | `Dockerfile_dev` |
| **Backend Depends On** | `db` (condition: `service_healthy`), `redis` (`service_started`) | `db` (`service_healthy`), `redis` (`service_started`) | `db` (`service_started`), `redis` (`service_started`) |
| **Named Volumes Mounted to Backend** | `/app/app/vaults` -> `parquet_vaults`<br>`/app/app/uploads` -> `backend_uploads` | None (Local container storage only) | None (Local container storage only) |
| **Source Code Bind Mount** | Commented out (`# - ./backend:/app`) | Commented out (`# - ./backend:/app`) | Active (`- ./backend:/app`) |
| **Frontend Service** | Builds `./frontend` (React on port `3000:3000`) | Builds `./frontend` (React on port `3000:3000`) | Builds `./frontend` (React on port `3000:3000`) |
| **Database Container** | `postgres:13` with 5s healthcheck | `postgres:13` with 5s healthcheck | `postgres:13` without healthcheck |
| **Cache Container** | `redis:6` | `redis:6` | `redis:6` |
| **Volume Declarations** | `p_gdata`, `mg_data`, `node_modules`, `parquet_vaults`, `backend_uploads` | `p_gdata`, `mg_data`, `node_modules` | `p_gdata`, `mg_data`, `node_modules` |

### 1.5.2 Dockerfile vs. Dockerfile_dev Comparison
- **`backend/Dockerfile_dev` (Active Build Target):**
  - Base: `python:3.12-slim`.
  - Installs: `backend/requirements.txt` + `debugpy`.
  - Exposes: Port `5080` (Flask) and `5678` (Debugpy).
  - Entrypoint: `./init.sh`.
  - Command: `python run.py` (executes single-process Flask server with `debug=True`).
- **`backend/Dockerfile` (Production Target):**
  - Base: `python:3.12-slim`.
  - Enforces: Non-root user `appuser` (UID `5678`).
  - Command: `gunicorn --bind 0.0.0.0:5080 "app:create_app()" --timeout 120`.

### 1.5.3 Container Startup & Initialization Script Chain (`init.sh`)
When the backend container launches, `init.sh` executes the following sequence:

```mermaid
flowchart TD
    A["Container Start (init.sh)"] --> B["flask db upgrade"]
    B --> C["flask create-demo-user"]
    C --> D["flask load-lookup-data"]
    D --> E["flask create-metadata"]
    E --> F["flask create-default-folders"]
    F --> G["flask load-period-types"]
    G --> H["flask load-organisation-unit-metadata"]
    H --> I["flask load-organisation-mappings"]
    I --> J["exec python run.py (0.0.0.0:5080)"]
```

1. `flask db upgrade`: Applies all 20 Alembic migrations up to head revision `8104a782e2d0`.
2. `flask create-demo-user`: Seeds roles (`admin`, `user`), default user (`admin@repository.com`), organization (`Health Commission`), team (`Default`), and user mappings.
3. `flask load-lookup-data`: Seeds core lookup parameters.
4. `flask create-metadata`: Initializes standard metadata descriptors.
5. `flask create-default-folders`: Creates default workspace folders in PostgreSQL.
6. `flask load-period-types`: Loads DHIS2 period formats.
7. `flask load-organisation-unit-metadata`: Reads `backend/app/uploads/bauchi_organisation_hierarchy.csv` and inserts hierarchy rows into PostgreSQL.
8. `flask load-organisation-mappings`: Verifies and parses `backend/app/vaults/default/nhdars_hiv_matched_facility_list.parquet` and `nhmis_dhis2_matched_facility_list.parquet`.
9. `exec "$@"`: Transfers control to `python run.py`.

---

## 1.6 Baseline Discrepancies & Ghost Dependencies

The audit identified critical system discrepancies, dead services, and ghost dependencies:

| Discrepancy / Ghost Entity | Location Observed | Architectural Reality / Defect Description | Risk Level |
| :--- | :--- | :--- | :--- |
| **Uncontainerized Celery Worker** | `celery_worker.py`, `my_env.env`, `tasks.py` | Redis (`redis:6`) is containerized and `CELERY_BROKER_URL` is set, but **no Celery worker container is declared in `docker-compose.yaml`**. Any asynchronous task dispatched to Celery (`tasks.sync_dhis_data.delay()`) queues indefinitely in Redis and never executes. | **High** |
| **Uncontainerized Elasticsearch & Broken Client** | `search_repository.py`, `config.py`, `backend/requirements.txt` | `ELASTICSEARCH_URL` is configured (`http://localhost:9200`), but **no Elasticsearch container exists in compose**. Furthermore, `backend/app/commons/search_repository.py` calls `extensions.es`, but `es` is **never instantiated in `app/extensions.py`**, causing an immediate `AttributeError` if executed. | **High** |
| **Ghost MongoDB Dependency** | `docker-compose.yaml`, `backend/requirements.txt` | `pymongo==4.13.2`, `Flask-PyMongo==3.0.1`, and `mongoengine==0.29.1` are installed in `backend/requirements.txt`, and a volume `mg_data` is defined in `docker-compose.yaml`. However, **no MongoDB service exists in compose and zero Python files import MongoDB**. | **Medium** |
| **Ghost AI / LLM Dependencies** | `backend/requirements.txt`, `agent_service.py` | 12 LLM packages (`langchain`, `langgraph`, `litellm`, etc.) are installed. Only experimental modules `agent_service.py` and `agent_function_service.py` import `openai` and `smolagents`. None of these routes are active in the core user workflow. | **Low** |
| **Outdated Static Folder Target** | `backend/app/__init__.py` | Flask static folder is configured as `../../frontend/build` (the legacy React production build path) rather than `frontend-angular/`. In Docker, `frontend-angular` is not mounted or built. | **Medium** |
| **Parquet Storage Outage Root Cause** | `docker-compose.yaml` vs `restore later.yaml` | The dataset view outage was caused by storing uploaded parquet files in `/app/app/vaults/default/` without a named volume mount. Destroying the container deleted ingested Parquets. `docker-compose.yaml` currently resolves this via `parquet_vaults` and `backend_uploads` volumes. | **Remediated** |
| **Root vs. Backend Requirements Split** | Root `requirements.txt` vs `backend/requirements.txt` | Root lists 35 dependencies; backend lists 155. Developers installing from root `requirements.txt` encounter missing imports for `celery`, `redis`, `APScheduler`, `duckdb`, `polars`, etc. | **Medium** |

---

## 1.7 Existing Audit Documents & Test Suites Catalog

### 1.7.1 Audit & Architecture Documentation Inventory
The repository contains extensive architectural analysis documents detailing defects, UI standards, and migration parity:
1. `BACKEND_ISSUES.md` (17,131 bytes): Comprehensive backend defect catalog identifying storage persistence failures, missing Parquet artifacts, auth edge cases, and proposed patches.
2. `frontend-angular-baseline-audit.md` (27,987 bytes): Phase 0 technical baseline report evaluating React vs. Angular 22.
3. `frontend-angular/PARITY_VERIFICATION.md` (15,131 bytes): Complete verification report documenting 100% feature parity between React and Angular 22.
4. `frontend-angular/BACKEND_ISSUES.md` (10,796 bytes): Exact backend endpoint discrepancies encountered during Angular integration (e.g., DHIS2 parameter formatting, indicator calculation payloads).
5. `frontend-angular/ARCHITECTURE_CONVENTIONS.md` (5,222 bytes): Modern Angular 22 conventions (standalone-by-default, signal inputs, NG-ZORRO patterns).
6. `frontend-angular/docs/BASELINE_AUDIT.md` (27,973 bytes): Technical audit reference copy.
7. `frontend-angular/docs/UI_REDESIGN_SPEC.md` (26,922 bytes): Design system specification for Obsidian & Alabaster daylight palette.

### 1.7.2 Test Suite Inventory
- **Backend Pytest Suite (`backend/tests/` — 9 files):**
  - `conftest.py` (1,712 bytes): Pytest test client fixtures and mock database session.
  - `test_config.py` (1,023 bytes): Environment configuration tests.
  - `unit/test_user_model.py` (795 bytes): User password hashing and representation unit tests.
  - `functional/test_functional_login.py` (1,040 bytes): Authentication endpoint functional tests.
  - `functional/test_functional_users.py` (663 bytes): User management API tests.
  - `functional/test_functional_dataset.py` (1,331 bytes): Dataset CRUD API tests.
  - `functional/test_functional_generic_apis.py` (787 bytes): Generic health and lookup tests.
- **Frontend-Angular Vitest Suite (`frontend-angular/src/app/**/*.spec.ts` — 34 test suites):**
  - Root: `app.component.spec.ts`.
  - Core API & Auth (10 specs): `form-data.util.spec.ts`, `auth.guard.spec.ts`, `auth.interceptor.spec.ts`, `auth.service.spec.ts`, `analytics-api.service.spec.ts`, `connection-api.service.spec.ts`, `dataset-api.service.spec.ts`, `dhis-api.service.spec.ts`, `scheduler-api.service.spec.ts`, `workspace-api.service.spec.ts`.
  - Layout & Shared (4 specs): `app-shell.component.spec.ts`, `auth-shell.component.spec.ts`, `echarts-card.component.spec.ts`, `echarts-mapper.util.spec.ts`.
  - Feature Components (19 specs): Test coverage across all 19 feature components (`chart-studio`, `dashboards`, `facility-mart`, `indicators`, `login`, `register`, `forgot-password`, `reset-password`, `dataset-catalog`, `dataset-detail`, `database-import`, `dhis2-sync`, `facility-mapping`, `file-upload`, `harmonized-upload`, `profile`, `scheduler`, `teams`, `workspace-overview`).



---

# Section 2: Relational Data Model, Schema Migrations, Seed Data & Cryptographic Baseline

## 2.1 Complete Entity-Relationship & Table Inventory

The USHDRAT relational database schema is implemented across 5 SQLAlchemy model modules:
1. `backend/app/models/core.py` (Core Identity, RBAC, Multi-Tenancy, Sharing & Workspaces)
2. `backend/app/models/dataset.py` (Catalog, Metadata, Files, Columns, Full-Text Search & Connections)
3. `backend/app/models/scheduled_jobs.py` (Background Jobs & Execution Logs)
4. `backend/app/modules/visualize/models.py` (Visualizations, Dashboards & Favorites)
5. `backend/app/modules/data_source/models.py` (Public Health Data Elements, Facilities, Hierarchies & Indicators)
6. `backend/app/scheduler/service.py` (APScheduler Internal Persistence Table)

Across these modules, **45 database tables** are defined and managed.

```mermaid
erDiagram
    user ||--o{ user_roles : "assigned"
    roles ||--o{ user_roles : "contained in"
    user ||--o{ user_tokens : "owns"
    user ||--o{ login_attempts : "logs"
    app_organisation ||--o{ app_team : "contains"
    app_organisation ||--o{ app_organisation_user : "members"
    app_team ||--o{ app_team_user : "members"
    app_team ||--o{ app_team_user_invite : "invites"
    user ||--o{ dataset : "creates"
    category ||--o{ dataset : "categorizes"
    dataset ||--o{ dataset_files : "versions"
    dataset_files ||--o{ columns : "defines"
    dataset ||--o{ dataset_tags : "tagged"
    tags ||--o{ dataset_tags : "tags"
    dataset ||--o{ dataset_stats : "tracks"
    dataset ||--o{ chart : "visualized by"
    connections ||--o{ connection_logs : "records"
    connection_logs ||--o{ connection_logs_failed : "errors"
    organisation_unit_level ||--o{ organisation_unit : "ranks"
    organisation_unit ||--o{ organisation_unit : "parent/child"
    organisation_unit ||--o{ data_value : "reported at"
    data_element ||--o{ data_value : "measured in"
    period_type ||--o{ data_element : "cadence"
    scheduled_jobs ||--o{ job_executions : "executes"
```

---

### 2.1.1 Core / Identity, RBAC, Multi-Tenancy & Sharing Domain (`backend/app/models/core.py`)

#### 1. `user` (`User`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `db.Model`, `UserMixin`
- **Columns:**
  - `id`: `Integer`, Primary Key, autoincrement.
  - `username`: `String(80)`, unique, nullable (`True` to support OAuth-only profiles).
  - `password`: `String(500)`, nullable (`True` for OAuth profiles). Stores Werkzeug password hash.
  - `email`: `String(120)`, unique, nullable (`True` for OAuth profiles).
  - `oauth_provider`: `String(50)`, nullable (e.g., `'google'`, `'github'`).
  - `oauth_id`: `String(255)`, nullable.
  - `locked`: `Boolean`, default `False`.
  - `created_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`, onupdate `datetime.now(timezone.utc)`.
  - `first_name`: `String(50)`, nullable.
  - `last_name`: `String(50)`, nullable.
- **Relationships:**
  - `roles`: Many-to-Many with `Roles` via secondary table `user_roles`, `backref=db.backref('user', lazy='dynamic')`, `lazy='dynamic'`.
- **Serialization:** Custom `to_dict(include_relationships=True, exclude=None)` returning identity details, excluding password hashes by default.

#### 2. `roles` (`Roles`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(80)`, unique, nullable `False` (added in migration `dc1668fe4bef`).
  - `description`: `String(255)`, nullable.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
- **Serialization:** Custom `to_dict()`.

#### 3. `user_roles` (`UserRoles`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `user_id`: `Integer`, ForeignKey `user.id`.
  - `role_id`: `Integer`, ForeignKey `roles.id`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.

#### 4. `user_tokens` (`UserTokens`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `user_id`: `Integer`, ForeignKey `user.id`.
  - `token`: `String(500)`, unique, nullable `False` (64-character hex string generated via `secrets.token_hex(32)`).
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `expires_at`: `DateTime`, nullable `False` (30-day lifecycle).
  - `name`: `String(100)`, nullable.

#### 5. `login_attempts` (`LoginAttempts`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `user_id`: `Integer`, ForeignKey `user.id`, nullable `True`.
  - `ip_address`: `String(45)`.
  - `created_at`: `DateTime`.
  - `success`: `Boolean`, default `False`.
  - `user_agent`: `String(255)`.

#### 6. `app_organisation` (`Organisation`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, nullable `False`.
  - `active`: `Boolean`, default `True`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `slug`: `String(100)`, nullable `False`.
  - `uid`: `String(100)`, unique, nullable `False`.

#### 7. `app_custom_role` (`CustomRole`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, nullable `False` (seeded with `'admin'` and `'user'`).
  - `active`: `Boolean`, default `True`.

#### 8. `app_organisation_user` (`OrganisationUser`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `organisation_id`: `Integer`, ForeignKey `app_organisation.id`, nullable `False`.
  - `user_id`: `Integer`, ForeignKey `user.id`, nullable `False`.
  - `active`: `Boolean`, default `True`.
  - `user_role`: `Integer`, ForeignKey `app_custom_role.id`, nullable `False`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
- **Relationships:**
  - `user`: Many-to-One with `User`.

#### 9. `app_team` (`Team`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `organisation_id`: `Integer`, ForeignKey `app_organisation.id`, nullable `False`.
  - `name`: `String(100)`, nullable `False`.
  - `active`: `Boolean`, default `True`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `slug`: `String(100)`, nullable `False`.

#### 10. `app_team_user` (`TeamUser`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `team_id`: `Integer`, ForeignKey `app_team.id`, nullable `False`.
  - `user_id`: `Integer`, ForeignKey `user.id`, nullable `False`.
  - `active`: `Boolean`, default `True`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `user_role`: `Integer`, ForeignKey `app_custom_role.id`, nullable `False`.
- **Relationships:**
  - `user`: Many-to-One with `User`.
  - `role`: Many-to-One with `CustomRole`.

#### 11. `app_lookup` (`AppLookup`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key (fixed reference IDs 1–38).
  - `category`: `String(100)`, nullable `False` (`'db_status'`, `'db_type'`, `'data_source_type'`).
  - `value`: `String(100)`, nullable `False`.
  - `active`: `Boolean`, default `True`.

#### 12. `app_team_user_invite` (`TeamUserInvite`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `team_id`: `Integer`, ForeignKey `app_team.id`, nullable `False`.
  - `email`: `String(100)`, nullable `False`.
  - `user_role`: `Integer`, ForeignKey `app_custom_role.id`, nullable `False`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `token`: `String(100)`, nullable `False` (32-character hex string generated via `secrets.token_hex(16)`).
  - `status`: `Integer`, default `1` (1=Pending, 2=Accepted, 3=Revoked).

#### 13. `app_folder_category` (`FolderCategory`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, nullable `False`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `folder_type`: `String(100)`, nullable `False` (e.g., `'dataset'`).
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `uid`: `String(100)`, unique, nullable `False`.

#### 14. `app_folder_item` (`FolderItem`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `folder_category_id`: `Integer`, ForeignKey `app_folder_category.id`, nullable `False`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `item_id`: `Integer`, nullable `False` (polymorphic item reference, e.g. `dataset.id`).

#### 15. `user_shares` (`UserShare`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `user_id`: `Integer`, ForeignKey `user.id`, nullable `False`.
  - `item_id`: `Integer`, nullable `False`.
  - `item_type`: `String(50)`, nullable `False` (e.g. `'dataset'`, `'dashboard'`).
  - `role`: `Integer`, nullable `False` (1=Viewer, 2=Editor, 3=Admin).
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
- **Relationships:**
  - `user`: Many-to-One with `User`.

#### 16. `team_shares` (`TeamShare`)
- **Source File:** `backend/app/models/core.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `team_id`: `Integer`, ForeignKey `app_team.id`, nullable `False`.
  - `item_id`: `Integer`, nullable `False`.
  - `item_type`: `String(50)`, nullable `False`.
  - `role`: `Integer`, nullable `False`.
  - `created_at`: `DateTime`.
  - `updated_at`: `DateTime`.
- **Relationships:**
  - `team`: Many-to-One with `Team`.

---

### 2.1.2 Catalog, Metadata, Connections & Ingestion Domain (`backend/app/models/dataset.py`)

#### 17. `category` (`Category`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, unique, nullable `False`.

#### 18. `dataset` (`Dataset`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, nullable `False`.
  - `description`: `Text`, nullable `False`.
  - `is_public`: `Boolean`, default `True`.
  - `created_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`, onupdate `datetime.now(timezone.utc)`.
  - `user_id`: `Integer`, ForeignKey `user.id`.
  - `category_id`: `Integer`, ForeignKey `category.id`.
  - `source`: `String(100)`, nullable `True`.
  - `slug`: `String(255)`, unique `True`, index `True`.
  - `uid`: `String(255)`, unique `True`, index `True`.
  - `deleted`: `Boolean`, default `False`.
  - `connection_id`: `Integer`, ForeignKey `database_connections.id`, nullable `True`.
  - `table_name`: `String(200)`, nullable `True`.
  - `data_source_type_id`: `Integer`, ForeignKey `app_lookup.id`, nullable `True`.
  - `extras`: `JSON`, nullable `True` (Note: `HubApiResource` bug sets `dataset.extra = extra`, omitting persistence to `extras`).
- **Relationships:**
  - `user`: Many-to-One with `User`.
  - `category`: Many-to-One with `Category`.
  - `data_source_type`: Many-to-One with `AppLookup`.

#### 19. `tags` (`Tags`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, unique, nullable `False`.
  - `created_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.

#### 20. `dataset_tags` (`DatasetTags`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `dataset_id`: `Integer`, ForeignKey `dataset.id`.
  - `tag_id`: `Integer`, ForeignKey `tags.id`.

#### 21. `dataset_files` (`DatasetFiles`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `dataset_id`: `Integer`, ForeignKey `dataset.id`.
  - `file_path`: `String(255)`, nullable `False`.
  - `created_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `version_code`: `String(20)`, nullable `True` (e.g. `'v1'`, `'v2'`).
  - `rows`: `Integer`, nullable `True`.

#### 22. `columns` (`Columns`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, nullable `False`.
  - `data_type`: `String(100)`, nullable `False`.
  - `dataset_file_id`: `Integer`, ForeignKey `dataset_files.id`, nullable `True`.
  - `created_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `description`: `Text`, nullable `True`.
  - `hidden`: `Boolean`, default `False`.
  - `expression`: `Text`, nullable `True`.
  - `type`: `Text`, nullable `True`.

#### 23. `dataset_stats` (`DatasetStats`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `dataset_id`: `Integer`, ForeignKey `dataset.id`.
  - `user_id`: `Integer`, ForeignKey `user.id`.
  - `created_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
- **Known Defect:** `__repr__` references `self.value` which does not exist on this table.

#### 24. `dataset_search` (`DatasetSearch`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `dataset_id`: `Integer`, nullable `False`.
  - `name`: `Text`, nullable `False`.
  - `description`: `Text`, nullable `False`.
  - `tags`: `Text`, nullable `False`.
  - `category`: `Text`, nullable `False`.
  - `column_description`: `Text`, nullable `False`.
  - `uid`: `Text`, nullable `False`.
  - `user_id`: `Integer`, nullable `False`.
  - `slug`: `Text`, nullable `False`.
  - `created_at`: `DateTime`, nullable `False`.
  - `is_public`: `Boolean`, nullable `False`, default `True`.
  - `search_vector`: `TSVECTOR`, nullable `False`.
- **Indexes:** PostgreSQL GIN index `dataset_search_vector_idx` on `search_vector` (`postgresql_using='gin'`).

#### 25. `search_history` (`SearchHistory`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `user_id`: `Integer`, ForeignKey `user.id`.
  - `created_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `search_term`: `String(255)`, nullable `False`.

#### 26. `data_type` (`DataType`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `name`: `String(100)`, Primary Key.
  - `description`: `String(255)`, nullable `False`.

#### 27. `database_connections` (`DatabaseConnection`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, nullable `False`.
  - `db_type`: `Integer`, ForeignKey `app_lookup.id`, nullable `False`.
  - `host`: `String(100)`, nullable `False`.
  - `port`: `Integer`, nullable `False`.
  - `username`: `String(100)`, nullable `False`.
  - `password`: `ConfiguredStringEncryptedType(String(255))` (Symmetric AES encryption).
  - `database`: `String(100)`, nullable `False`.
  - `extras`: `JSON`, nullable `True`.
  - `status`: `Integer`, default `1`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, onupdate `datetime.now(timezone.utc)`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.

#### 28. `connections` (`Connection`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `host`: `String(100)`, nullable `False`.
  - `username`: `String(100)`, nullable `False`.
  - `password`: `ConfiguredStringEncryptedType(String(255))` (Symmetric AES encryption).
  - `connection_type`: `String(100)`, nullable `False`.
  - `extras`: `JSON`, nullable `True`.
  - `status`: `Integer`, default `1`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, onupdate `datetime.now(timezone.utc)`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `last_synced_at`: `DateTime`, nullable `True`.
  - `mapping_id`: `Integer`, ForeignKey `organisation_mapping.id`, nullable `True`.
- **Relationships:**
  - `mapping`: Many-to-One with `OrganisationMapping`.

#### 29. `connection_logs` (`ConnectionLog`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `connection_id`: `Integer`, ForeignKey `connections.id`, nullable `False`.
  - `message`: `Text`, nullable `False`.
  - `message_type`: `String(50)`, nullable `False` (`'INFO'`, `'ERROR'`, `'WARNING'`).
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.

#### 30. `connection_logs_failed` (`ConnectionLogFailed`)
- **Source File:** `backend/app/models/dataset.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `connection_log_id`: `Integer`, ForeignKey `connection_logs.id`, nullable `False`.
  - `failed_reason`: `Text`, nullable `False`.
  - `failed_data`: `JSON`, nullable `False`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.

---

### 2.1.3 Background Scheduling Domain (`backend/app/models/scheduled_jobs.py` & `service.py`)

#### 31. `scheduled_jobs` (`ScheduledJob`)
- **Source File:** `backend/app/models/scheduled_jobs.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(150)`, nullable `False`.
  - `task_name`: `String(100)`, nullable `False`, index `True`.
  - `trigger_type`: `String(20)`, nullable `False` (`'cron'`, `'interval'`, `'date'`).
  - `schedule_config`: `JSON`, nullable `False`.
  - `enabled`: `Boolean`, default `True`.
  - `timezone`: `String(50)`, default `'UTC'`.
  - `next_run_time`: `DateTime`, nullable `True`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`, onupdate `datetime.now(timezone.utc)`.
  - `arguments`: `JSON`, default `{}`.

#### 32. `job_executions` (`JobExecution`)
- **Source File:** `backend/app/models/scheduled_jobs.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `scheduled_job_id`: `Integer`, ForeignKey `scheduled_jobs.id`, nullable `False`, index `True`.
  - `status`: `String(20)`, nullable `False` (`'RUNNING'`, `'COMPLETED'`, `'FAILED'`).
  - `started_at`: `DateTime`, nullable `False`, default `datetime.now(timezone.utc)`.
  - `finished_at`: `DateTime`, nullable `True`.
  - `error_message`: `Text`, nullable `True`.
  - `result`: `JSON`, nullable `True`.
- **Relationships:**
  - `scheduled_job`: Many-to-One with `ScheduledJob`.

#### 33. `apscheduler_jobs`
- **Source File:** Managed directly by `SQLAlchemyJobStore` in `backend/app/scheduler/service.py` (and migration `8104a782e2d0`).
- **Columns:**
  - `id`: `VARCHAR(191)`, Primary Key.
  - `next_run_time`: `FLOAT`, index `True` (`ix_apscheduler_jobs_next_run_time`).
  - `job_state`: `BYTEA`, nullable `False` (Pickled Python callable).

---

### 2.1.4 Visualizations, Dashboards & Favorites Domain (`backend/app/modules/visualize/models.py`)

#### 34. `chart` (`Chart`)
- **Source File:** `backend/app/modules/visualize/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(100)`, nullable `False`.
  - `dataset_id`: `Integer`, ForeignKey `dataset.id`.
  - `data`: `JSON`, nullable `True`.
  - `dimensions`: `JSON`, nullable `True`.
  - `metrics`: `JSON`, nullable `True`.
  - `filters`: `JSON`, nullable `True`.
  - `options`: `JSON`, nullable `True`.
  - `uid`: `String(255)`, unique `True`, index `True`.
  - `is_public`: `Boolean`, default `True`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`, onupdate `datetime.now(timezone.utc)`.
  - `chart_type`: `JSON`, nullable `True`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
- **Relationships:**
  - `dataset`: Many-to-One with `Dataset`.
  - `created_by_user`: Many-to-One with `User`.
  - `updated_by_user`: Many-to-One with `User`.

#### 35. `dashboards` (`Dashboard`)
- **Source File:** `backend/app/modules/visualize/models.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `title`: `String(255)`, nullable `False`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `uid`: `String(255)`, unique `True`, index `True`.
  - `charts`: `JSON`, nullable `True` (Array of chart configuration placements).
  - `extra`: `JSON`, nullable `True`.
- **Relationships:**
  - `created_by_user`: Many-to-One with `User`.
  - `updated_by_user`: Many-to-One with `User`.

#### 36. `fav_stars` (`FavStar`)
- **Source File:** `backend/app/modules/visualize/models.py`
- **Inherits:** `BaseModel`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `user_id`: `Integer`, ForeignKey `user.id`.
  - `obj_id`: `Integer`, nullable `False`.
  - `obj_type`: `String(50)`, nullable `False` (e.g. `'chart'`, `'dashboard'`).

---

### 2.1.5 Public Health Data Sources, Facilities & Metadata Domain (`backend/app/modules/data_source/models.py`)

#### 37. `period_type` (`PeriodType`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key (fixed reference IDs 1–7: Daily, Weekly, Monthly, Quarterly, Yearly, Semiannual, Bimonthly).
  - `name`: `String(50)`, nullable `False`.
  - `description`: `Text`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `is_active`: `Boolean`, default `True`.

#### 38. `data_element` (`DataElement`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(255)`, nullable `False`.
  - `description`: `Text`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `is_active`: `Boolean`, default `True`.
  - `period_type_id`: `Integer`, ForeignKey `period_type.id`.
  - `data_source_id`: `String(255)`, nullable `True` (DHIS2 UID altered from integer in migration `17bb39c19282`).
  - `last_synced_at`: `DateTime`, nullable `True`.
- **Relationships:**
  - `period_type`: Many-to-One with `PeriodType`.

#### 39. `organisation_unit_level` (`OrganisationUnitLevel`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key (fixed IDs: 1=State, 2=LGA, 3=Ward, 4=Facility).
  - `name`: `String(50)`, nullable `False`.

#### 40. `organisation_unit` (`OrganisationUnit`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key (seeded from `bauchi_organisation_hierarchy.csv`).
  - `name`: `String(255)`, nullable `False`.
  - `organisation_unit_code`: `String(255)`, nullable `True` (added in migration `91c006c7e59e`).
  - `description`: `Text`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `is_active`: `Boolean`, default `True`.
  - `parent_id`: `Integer`, ForeignKey `organisation_unit.id`, nullable `True`.
  - `level_id`: `Integer`, ForeignKey `organisation_unit_level.id`, nullable `True`.
- **Relationships:**
  - `parent`: Self-referential Many-to-One.
  - `children`: Self-referential One-to-Many (`backref=backref('parent', remote_side=[id])`).
  - `level`: Many-to-One with `OrganisationUnitLevel`.
  - `props`: One-to-Many with `OrganisationUnitProperty`.

#### 41. `organisation_unit_attribute` (`OrganisationUnitAttribute`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key (fixed IDs: 1=Ownership, 2=Level of Care).
  - `name`: `String(50)`, nullable `False`.

#### 42. `organisation_unit_property` (`OrganisationUnitProperty`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `organisation_unit_id`: `Integer`, ForeignKey `organisation_unit.id`, nullable `False`.
  - `attribute_id`: `Integer`, ForeignKey `organisation_unit_attribute.id`, nullable `False`.
  - `value`: `String(255)`, nullable `False`.
- **Relationships:**
  - `organisation_unit`: Many-to-One with `OrganisationUnit`.
  - `attribute`: Many-to-One with `OrganisationUnitAttribute`.

#### 43. `data_value` (`DataValue`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `data_element_id`: `Integer`, ForeignKey `data_element.id`, nullable `False`.
  - `value`: `Float`, nullable `False`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `is_active`: `Boolean`, default `True`.
  - `organisation_unit_id`: `Integer`, ForeignKey `organisation_unit.id`, nullable `False`.
  - `report_date`: `Date`, nullable `False` (added in migration `866e7096e15c`).
- **Relationships:**
  - `data_element`: Many-to-One with `DataElement`.
  - `organisation_unit`: Many-to-One with `OrganisationUnit`.

#### 44. `organisation_mapping` (`OrganisationMapping`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key (seeded IDs: 1=NDARS, 2=NHMIS).
  - `name`: `String(255)`, nullable `False`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `column_definitions`: `JSON`, nullable `False`.
  - `file_name`: `String(255)`, nullable `False` (points to parquet in `backend/app/vaults/default/`).
  - `master_facility_columns`: `Text`, nullable `True` (added in migration `6c9e950857da`).
- **Relationships:**
  - `created_user`: Many-to-One with `User`.
  - `updated_user`: Many-to-One with `User`.

#### 45. `indicator` (`Indicator`)
- **Source File:** `backend/app/modules/data_source/models.py`
- **Inherits:** `db.Model`
- **Columns:**
  - `id`: `Integer`, Primary Key.
  - `name`: `String(255)`, nullable `False`.
  - `code`: `String(50)`, nullable `True`.
  - `description`: `Text`, nullable `True`.
  - `type`: `String(50)`, nullable `False`.
  - `factor`: `Integer`, default `100`.
  - `created_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `updated_at`: `DateTime`, default `datetime.now(timezone.utc)`.
  - `created_by`: `Integer`, ForeignKey `user.id`.
  - `updated_by`: `Integer`, ForeignKey `user.id`.
  - `numerator`: `JSON`, nullable `False`.
  - `denominator`: `JSON`, nullable `False`.
  - `thresholds`: `JSON`, nullable `True`.
  - `status`: `Integer`, default `1`.
- **Relationships:**
  - `created_user`: Many-to-One with `User`.
  - `updated_user`: Many-to-One with `User`.

---

## 2.2 Alembic Migration History & Schema Drift Analysis

### 2.2.1 Chronological Migration Chain (Revisions 1 to 20)

| Rev # | Migration ID | Down Revision | Script Name | Core DDL Operations |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `aa4a2d0b67ed` | `None` | `aa4a2d0b67ed_initial_migration.py` | Created baseline tables: `category`, `roles`, `tags`, `user`, `dataset`, `login_attempts`, `search_history`, `user_roles`, `user_tokens`, `columns`, `dataset_files`, `dataset_stats`, `dataset_tags`, and `dataset_search` with GIN vector index. |
| **2** | `e03dde0f6220` | `aa4a2d0b67ed` | `e03dde0f6220_changing_the_identifier_on_columns_.py` | `columns`: dropped `dataset_id`, added `dataset_file_id` FK. |
| **3** | `4f57efa62d42` | `e03dde0f6220` | `4f57efa62d42_adding_rows_to_dataset_files_table.py` | `dataset_files`: added `rows` (`Integer`). |
| **4** | `b1c2bbb53128` | `4f57efa62d42` | `b1c2bbb53128_adding_lock_to_users_and_delete_to_.py` | `user`: added `locked`, `created_at`, `updated_at`. `dataset`: added `deleted` (`Boolean`). |
| **5** | `dc1668fe4bef` | `b1c2bbb53128` | `dc1668fe4bef_add_first_name_and_last_name_to_user.py` | Large schema expansion: Created `app_custom_role`, `app_lookup`, `app_subscription_plans`, `column_stats`, `data_type`, `app_folder_category`, `app_organisation`, `dashboards`, `database_connections`, `fav_stars`, `user_shares`, `app_folder_item`, `app_organisation_subscriptions`, `app_organisation_user`, `app_team`, `app_team_user`, `app_team_user_invite`, `chart`, `sql_query`, `team_shares`. Altered `dataset` (added `extras`, `slug`, `uid`, `hidden`, dropped `license`), `user` (added `first_name`, `last_name`), and `roles` (added `name`). |
| **6** | `f43851ae1f07` | `dc1668fe4bef` | `f43851ae1f07_drop_databases.py` | Dropped `sql_query` table. |
| **7** | `44d4588a09c6` | `f43851ae1f07` | `44d4588a09c6_adding_datasource_tables.py` | Dropped `app_organisation_subscriptions`, `app_subscription_plans`, and `column_stats`. Created `organisation_unit`, `period_type`, `data_element`, `data_value`. |
| **8** | `91c006c7e59e` | `44d4588a09c6` | `91c006c7e59e_adding_orgunit_code.py` | `organisation_unit`: added `organisation_unit_code` (`String(255)`). |
| **9** | `6a33c84f3229` | `91c006c7e59e` | `6a33c84f3229_adding_org_unit_support_tables.py` | Created `organisation_unit_attribute`, `organisation_unit_level`, `organisation_unit_property`. Added `level_id` FK to `organisation_unit`. |
| **10** | `004acdfcbca1` | `6a33c84f3229` | `004acdfcbca1_remove_properties_column.py` | `organisation_unit_attribute`: dropped redundant `properties` column. |
| **11** | `e65b06e5ab7b` | `004acdfcbca1` | `e65b06e5ab7b_adding_mapping_table.py` | Created `organisation_mapping` table. |
| **12** | `866e7096e15c` | `e65b06e5ab7b` | `866e7096e15c_adding_period_to_data_value.py` | `data_value`: added `report_date` (`Date`). |
| **13** | `03e68738bc84` | `866e7096e15c` | `03e68738bc84_adding_indicator_table.py` | Created `indicator` table. |
| **14** | `5019b300cb60` | `03e68738bc84` | `5019b300cb60_add_expression_to_column.py` | `columns`: added `expression` (`Text`), `type` (`Text`). |
| **15** | `0a1cd5fa05e0` | `5019b300cb60` | `0a1cd5fa05e0_add_connection_table.py` | Created `connections` and `connection_logs`. |
| **16** | `d9dfe5c0aee0` | `0a1cd5fa05e0` | `d9dfe5c0aee0_remove_name_from_connection.py` | `connections`: dropped `name` column. |
| **17** | `c11ea2b31453` | `d9dfe5c0aee0` | `c11ea2b31453_add_log_tables.py` | Created `connection_logs_failed`. Refactored `connection_logs` (added `last_synced_at`, `mapping_id`, dropped audit timestamps). |
| **18** | `6c9e950857da` | `c11ea2b31453` | `6c9e950857da_add_master_column_to_mapping.py` | `organisation_mapping`: added `master_facility_columns` (`Text`). |
| **19** | `17bb39c19282` | `6c9e950857da` | `17bb39c19282_change_data_source_id_to_string.py` | `data_element`: converted `data_source_id` from `Integer` to `String(255)` to support alphanumeric DHIS2 UIDs. |
| **20** | `8104a782e2d0` | `17bb39c19282` | `8104a782e2d0_adding_scheduler_tables.py` | Created `scheduled_jobs`, `job_executions`, and `apscheduler_jobs` tables. |

---

### 2.2.2 Verified Schema Drift & Model Bugs

The cross-check between migration version DDLs and SQLAlchemy models uncovered multiple points of schema drift, phantom models, and code bugs:

```mermaid
flowchart LR
    subgraph Drift["Schema Drift & Code Inconsistencies"]
        A["ColumnStats Model"] -.->|Dropped in Rev 7| B["Table column_stats (Missing)"]
        A -.->|Still Imported In| C["chart_util.py / agent_service.py"]
        D["HubApiResource.create_dataset_from_dhis"] -->|Writes to dataset.extra| E["dataset.extras (Not Persisted)"]
        F["DatasetStats.__repr__"] -->|Calls self.value| G["Non-existent Column (Crashes)"]
        H["AppLookup Category Overwrites"] -->|Line 178 Replaces 18 Categories| I["Only 6 Categories Seeded"]
    end
```

1. **`ColumnStats` Zombie Code Path:**
   - In migration `dc1668fe4bef` (Rev 5), table `column_stats` was created.
   - In migration `44d4588a09c6` (Rev 7), table `column_stats` was explicitly dropped via `op.drop_table('column_stats')`.
   - The model class was subsequently removed from `backend/app/modules/visualize/models.py`.
   - **Defect:** Multiple visualization services (`backend/app/modules/visualize/services/chart_util.py`, `agent_service.py`, `agent_function_service.py`, `function_call_service.py`, `chart_predictor.py`) still execute:
     ```python
     from app.modules.visualize.models import Chart, ColumnStats
     column_stats = db.session.query(ColumnStats).filter_by(table_id=dataset_id).all()
     ```
   - Invoking any of these services produces an unhandled `ImportError: cannot import name 'ColumnStats' from 'app.modules.visualize.models'`.
2. **`Dataset.extras` Attribute Name Mismatch:**
   - In `backend/app/models/dataset.py`, the JSON column on `Dataset` is defined as `extras = Column(JSON, nullable=True)`.
   - In `backend/app/views/hub_api.py` line 440 (`create_dataset_from_dhis`), the code executes:
     ```python
     extra = {
         "url": connection.host,
         "username": connection.username,
         "password": encrypt_string(password) if password else None,
         "connection_id": connection_id,
         ...
     }
     dataset.extra = extra  # BUG: Attribute is named 'extras'
     db.session.add(dataset)
     db.session.commit()
     ```
   - Python assigns `extra` as an ad-hoc in-memory instance attribute. It is ignored by SQLAlchemy's mapper and never persisted to the `extras` column in PostgreSQL.
3. **`DatasetStats.__repr__` Crash:**
   - In `backend/app/models/dataset.py` lines 174–175:
     ```python
     def __repr__(self):
         return f'<DatasetStat {self.value}>'
     ```
   - `DatasetStats` has only `id`, `dataset_id`, `user_id`, and `created_at`. Calling `repr()` on a query result produces an `AttributeError: 'DatasetStats' object has no attribute 'value'`.
4. **Dropped `sql_query` Table:**
   - Created in Rev 5 and dropped in Rev 6 (`f43851ae1f07_drop_databases.py`). The Python models properly omitted `sql_query`.
5. **Dropped Billing/Subscription Tables:**
   - Created in Rev 5 (`app_subscription_plans`, `app_organisation_subscriptions`) and dropped in Rev 7 (`44d4588a09c6_adding_datasource_tables.py`). They are completely absent from Python models, reflecting an abandoned monetization subsystem.

---

## 2.3 JSON / JSONB Column Payload Specifications

Ten database columns store semi-structured JSON payloads. The audit reconciled the schemas across backend endpoints and Angular TypeScript interfaces:

### 1. `dataset.extras`
Stores provider-specific configuration for automated ingestion:
```json
{
  "source_type": "dhis",
  "connection_id": 1,
  "dx": ["fbfJHSPpUQD", "cYeuwXiokRi"],
  "ou": ["s5DPBsdoE8b"],
  "url": "https://play.dhis2.org/2.40.0",
  "username": "admin",
  "password": "gAAAAABl...FernetEncrypted...",
  "period_type": "Monthly",
  "start_date": "2024-01-01"
}
```

### 2. `database_connections.extras`
Stores database connection parameters:
```json
{
  "ssl": true,
  "sslmode": "require",
  "schema": "public",
  "charset": "utf8mb4",
  "connect_timeout": 30
}
```

### 3. `connections.extras`
Stores external API connection configurations:
```json
{
  "api_version": "v1",
  "auth_type": "basic",
  "timeout": 60,
  "headers": {
    "Accept": "application/json"
  }
}
```

### 4. `connection_logs_failed.failed_data`
Captures rejected records during batch sync:
```json
{
  "row_number": 412,
  "raw_payload": {
    "org_unit": "Unknown_Clinic",
    "value": "null",
    "period": "202403"
  },
  "error": "Organisation unit 'Unknown_Clinic' could not be resolved against Master Facility List",
  "status_code": 422
}
```

### 5. `chart` Visual Payloads
- **`chart.dimensions`:** Array of dimension column names: `["state", "reporting_year"]`.
- **`chart.metrics`:** Array of typed metric definitions:
  ```json
  [
    {
      "column": "hiv_positive_count",
      "value": "hiv_positive_count",
      "name": "Total HIV Positive",
      "aggregation": "sum",
      "chart_type": "bar",
      "color": "#1890ff",
      "label": "HIV Positives"
    }
  ]
  ```
- **`chart.filters`:** Array of filter operators:
  ```json
  [
    {
      "column": "state",
      "operator": "=",
      "value": "Bauchi"
    }
  ]
  ```
- **`chart.options`:** ECharts configuration overrides:
  ```json
  {
    "title": {"text": "State Epidemiological Distribution", "left": "center"},
    "tooltip": {"trigger": "axis"},
    "legend": {"bottom": 0},
    "grid": {"left": "3%", "right": "4%", "bottom": "10%", "containLabel": true}
  }
  ```
- **`chart.data`:** Cached aggregate query results returned from DuckDB:
  ```json
  [
    {"state": "Alkaleri", "Total HIV Positive": 482},
    {"state": "Bauchi", "Total HIV Positive": 1250}
  ]
  ```
- **`chart.chart_type`:** Chart renderer specification (`"bar"`, `"line"`, `"pie"`, `"scatter"`, or composite metadata).

### 6. `dashboards.charts` & `dashboards.extra`
- **`charts`:** Array of positioned dashboard cards:
  ```json
  [
    {
      "chart_id": 5,
      "w": 6,
      "h": 8,
      "x": 0,
      "y": 0,
      "minW": 3,
      "minH": 4
    }
  ]
  ```
- **`extra`:** Dashboard layout and global filter settings:
  ```json
  {
    "theme": "alabaster",
    "refresh_interval": 300,
    "global_filters": {"year": "2026"}
  }
  ```

### 7. `organisation_mapping.column_definitions`
Column definitions matching raw ingested files to facility IDs:
```json
[
  {"name": "master_hf_id", "data_type": "string"},
  {"name": "master_hf_name", "data_type": "string"},
  {"name": "master_lga", "data_type": "string"},
  {"name": "master_ward", "data_type": "string"},
  {"name": "master_level_of_care", "data_type": "string"},
  {"name": "master_ownership", "data_type": "string"},
  {"name": "dataset_org_unit_id", "data_type": "string"}
]
```

### 8. `indicator.numerator`, `indicator.denominator`, `indicator.thresholds`
- **`numerator` / `denominator`:** Expression block trees generated by the arithmetic indicator builder:
  ```json
  [
    {"type": "element", "value": "14", "label": "Number of HIV Positives on ART"},
    {"type": "operator", "value": "/", "label": "÷"},
    {"type": "element", "value": "12", "label": "Total Estimated PLHIV"},
    {"type": "operator", "value": "*", "label": "×"},
    {"type": "number", "value": "100", "label": "100"}
  ]
  ```
- **`thresholds`:** Visual health status alert boundaries:
  ```json
  {
    "low": 50,
    "medium": 75,
    "high": 90,
    "color_low": "#cf1322",
    "color_medium": "#faad14",
    "color_high": "#389e0d"
  }
  ```

### 9. `scheduled_jobs.schedule_config` & `scheduled_jobs.arguments`
- **`schedule_config`:** Trigger definition payload:
  ```json
  {
    "hour": 8,
    "minute": 0,
    "day_of_week": "*"
  }
  ```
- **`arguments`:** Parameters injected into task worker:
  ```json
  {
    "dataset_id": 4,
    "incremental": true
  }
  ```

### 10. `job_executions.result`
Execution metrics recorded upon task completion:
```json
{
  "records_read": 14250,
  "records_inserted": 14200,
  "records_failed": 50,
  "duration_seconds": 3.42,
  "status": "COMPLETED"
}
```

---

## 2.4 Startup CLI Seeders, Fixed Lookup IDs & Reference Data Inventory

During container startup, `backend/init.sh` executes 8 CLI commands in order:
```sh
flask db upgrade
flask create-demo-user
flask load-lookup-data
flask create-metadata
flask create-default-folders
flask load-period-types
flask load-organisation-unit-metadata
flask load-organisation-mappings
```

### 2.4.1 Comprehensive CLI Seeder Audit

| CLI Command | Idempotency Logic | External Files Required | Records & Hardcoded Primary Keys Seeded |
| :--- | :--- | :--- | :--- |
| `create-demo-user` | Checks `User.query.filter_by(username='admin@repository.com')`. If missing, creates user and assigns roles. Checks `Organisation.query.filter_by(name='Health Commission')` and `Team.query.filter_by(name='Default')`. | None | - Roles: `admin` (ID 1), `user` (ID 2)<br>- User: `admin@repository.com` / `securepassword`<br>- Organisation: `Health Commission` (slug: `hmc`)<br>- Team: `Default` |
| `drop-all-tables` | **Defective Dummy:** Only calls `db.session.remove()`. Does NOT drop any tables or data. | None | None |
| `create-metadata` | Checks `Category.query.filter_by(name=c)`. Checks `DataType.query.filter_by(name=dt)`. | None | - Categories: `Demographic`, `Health`, `Economic`, `Agriculture`, `Financial`, `Other`, `Clinical` *(Note: original 18 categories overwritten in code)*<br>- Data Types: `bool`, `int`, `float`, `date`, `time`, `datetime`, `binary`, `json`, `string` |
| `create-default-folders` | Iterates `User.query.all()`. For each user, checks `FolderCategory.query.filter_by(name='Default', created_by=user.id)`. Attaches unfiled datasets to `FolderItem`. | None | Default user workspace folders (`folder_type='dataset'`) |
| `load-lookup-data` | For each item in `lookup_categories`, queries `AppLookup.query.filter_by(id=item['id'])`. If missing, inserts with fixed ID; if present, updates `value`, `category`, `active`. | None | Fixed IDs 1 through 38 across `db_status`, `db_type`, and `data_source_type` (See 2.4.2) |
| `load-period-types` | Queries `PeriodType.query.filter_by(id=period_type['id'])`. Inserts or updates. | None | Fixed IDs 1 through 7: `Daily`, `Weekly`, `Monthly`, `Quarterly`, `Yearly`, `Semiannual`, `Bimonthly` |
| `load-organisation-unit-metadata` | 1. Seeds `OrganisationUnitLevel` IDs 1–4.<br>2. Seeds `OrganisationUnitAttribute` IDs 1–2.<br>3. Reads CSV and inserts 844 `OrganisationUnit` records. | `backend/app/uploads/bauchi_organisation_hierarchy.csv` | - Levels: `State` (1), `LGA` (2), `Ward` (3), `Facility` (4)<br>- Attributes: `Ownership` (1), `Level of Care` (2)<br>- 844 facility/org unit records |
| `load-organisation-mappings` | Checks `OrganisationMapping.query.filter_by(id=values['id'])`. Inserts if missing. **Verifies Parquet files on disk.** | `backend/app/vaults/default/nhdars_hiv_matched_facility_list.parquet`<br>`backend/app/vaults/default/nhmis_dhis2_matched_facility_list.parquet` | - ID 1: `"NDARS Mapping"`<br>- ID 2: `"NHMIS Mapping"` |

---

### 2.4.2 Complete Catalog of Fixed Primary Key IDs (`app_lookup`)

Business logic across the backend and frontend relies on hardcoded primary keys in `app_lookup`:

| ID | Category | Value | Active Status | Hardcoded Business References |
| :---: | :--- | :--- | :---: | :--- |
| **1** | `db_status` | Active | True | Connection test status active |
| **2** | `db_status` | Inactive | True | Connection test status inactive |
| **3** | `db_type` | PostgreSQL | True | `backend/app/views/connection.py`: `db_type == 3` selects PostgreSQL dialect |
| **4** | `db_type` | MySQL | True | `db_type == 4` selects MySQL dialect / PyMySQL |
| **5** | `db_type` | SQLite | False | Disabled connector |
| **6** | `db_type` | SQL Server | False | Disabled connector |
| **7** | `db_type` | Oracle | False | Disabled connector |
| **8** | `db_type` | MongoDB | False | Disabled connector |
| **9** | `db_type` | Redshift | False | Disabled connector |
| **10** | `db_type` | Snowflake | False | Disabled connector |
| **11** | `db_type` | BigQuery | False | Disabled connector |
| **12** | `db_type` | MariaDB | False | Disabled connector |
| **13** | `db_type` | Cassandra | False | Duplicate 1 (Disabled) |
| **14** | `db_type` | Elasticsearch | False | Duplicate 1 (Disabled) |
| **15** | `db_type` | Teradata | False | Duplicate 1 (Disabled) |
| **16** | `db_type` | Vertica | False | Duplicate 1 (Disabled) |
| **17** | `db_type` | Hadoop HDFS | False | Duplicate 1 (Disabled) |
| **18** | `db_type` | Databricks | False | Duplicate 1 (Disabled) |
| **19** | `db_type` | Azure SQL Database | False | Duplicate 1 (Disabled) |
| **20** | `db_type` | Azure Synapse Analytics | False | Duplicate 1 (Disabled) |
| **21** | `db_type` | Amazon Aurora | False | Duplicate 1 (Disabled) |
| **22** | `db_type` | Cassandra | False | Duplicate 2 (Disabled) |
| **23** | `db_type` | Elasticsearch | False | Duplicate 2 (Disabled) |
| **24** | `db_type` | Teradata | False | Duplicate 2 (Disabled) |
| **25** | `db_type` | Vertica | False | Duplicate 2 (Disabled) |
| **26** | `db_type` | Hadoop HDFS | False | Duplicate 2 (Disabled) |
| **27** | `db_type` | Databricks | False | Duplicate 2 (Disabled) |
| **28** | `db_type` | Azure SQL Database | False | Duplicate 2 (Disabled) |
| **29** | `db_type` | Azure Synapse Analytics | False | Duplicate 2 (Disabled) |
| **30** | `db_type` | Amazon Aurora | False | Duplicate 2 (Disabled) |
| **31** | `db_type` | Amazon DynamoDB | False | Disabled NoSQL connector |
| **32** | `db_type` | Amazon S3 | False | Disabled storage connector |
| **33** | `data_source_type` | File | True | File-based dataset (`.csv`, `.parquet`, `.xlsx`) |
| **34** | `data_source_type` | Database | True | Database table import; referenced explicitly in `hub_api.py:304` (`id=34`) |
| **35** | `data_source_type` | DHIS2 | True | DHIS2 synchronization source |
| **36** | `data_source_type` | API | True | Generic REST API connection |
| **37** | `data_source_type` | Cloud Storage | True | Reserved storage connector |
| **38** | `data_source_type` | Devices | True | Reserved IoT / Medical telemetry connector |

---

### 2.4.3 Auto-Seeded Scheduled Job (`SchedulerService.start()`)
When the Flask application context initializes in `backend/app/scheduler/service.py`, `SchedulerService.start()` inspects the database and seeds the system maintenance job if not present:
- **Job Name:** `"Data Refresh [Daily]"`
- **Task Name:** `"run_analytics_table"`
- **Trigger Type:** `"cron"`
- **Schedule Configuration:** `{"hour": 8, "minute": 0}` (fires daily at 08:00 UTC)
- **Timezone:** `"UTC"`
- **Arguments:** `{}`

---

### 2.4.4 Dormant Reference Data (`backend/app/vaults/datasets.py`)
`backend/app/vaults/datasets.py` contains 758 lines defining a static list of 12 UNAIDS public health datasets (`datasets = [...]`).
- **Audit Finding:** The file contains pure data dictionaries and **zero executable seeder functions**.
- **Codebase Search:** No file in `backend/app/commons/cli.py`, `init.sh`, or any module imports or references `vaults/datasets.py`.
- **Status:** **Dormant specification.** It was intended as a seeder for UNAIDS indicators but was never wired into the Flask CLI or database initialization routine.

---

## 2.5 Cryptographic, Hashing & Token Specifications (Data Continuity Baseline)

To guarantee zero data loss and flawless authentication continuity during migration to Spring Boot, all cryptographic routines must match existing Python implementations:

### 2.5.1 User Password Hashing (`User.set_password` / `User.check_password`)
- **Library:** Werkzeug `3.1.3` (`werkzeug.security`).
- **Algorithm:** **`scrypt`** (Standard in Werkzeug $\ge 3.0$ on OpenSSL 1.1.1+).
  - Parameters: $N=32768, r=8, p=1$.
  - Salt Length: 16 random bytes (hex or base64 encoded).
  - Stored String Format: `scrypt:32768:8:1$<salt>$<hash>` (Total length $\sim 160$ characters, fitting within `String(500)`).
- **Fallback Compatibility:** Werkzeug's `check_password_hash` transparently verifies legacy `pbkdf2:sha256:600000$<salt>$<hash>` strings if present in the database.

### 2.5.2 Database Column Encryption (`ConfiguredStringEncryptedType` in `db_encrypt.py`)
Used to encrypt database connection passwords in `database_connections.password` and `connections.password`:
- **Underlying Implementation:** `sqlalchemy_utils.types.encrypted.encrypted_type.StringEncryptedType`.
- **Cipher & Mode:** **AES-128-CBC** with PKCS7 padding (`AesEngine`).
- **Key Derivation:** SHA-256 digest computed from `Config.SECRET_KEY`, truncated to the first 16 bytes (128 bits).
- **Storage Encoding:** Standard Base64 encoded string stored in PostgreSQL `VARCHAR(255)`.

### 2.5.3 Symmetric Application Encryption & The Critical `SECRET_KEY` Bug (`app_security.py`)
`backend/app/commons/app_security.py` provides Fernet symmetric encryption used in `hub_api.py:431` to encrypt DHIS2 credentials:
- **Cipher:** Fernet (AES-128 in CBC mode with HMAC-SHA256 authentication).
- **Key Derivation in `generate_key()`:**
  ```python
  secret_key = os.environ.get('SECRET_KEY', 'default_secret_key_change_me')
  key = base64.urlsafe_b64encode(secret_key.encode("utf-8").ljust(32)[:32])
  ```
- **CRITICAL BUG IDENTIFIED (Key Divergence):**
  - In `backend/config.py`:
    ```python
    SECRET_KEY = get_env_variable('SECRET_KEY', default="8WoHInO02yvGgYUYWCLQAY0Giowa_ww628JoVow7kDE=")
    ```
  - In `backend/app/commons/app_security.py`:
    ```python
    secret_key = os.environ.get('SECRET_KEY', 'default_secret_key_change_me')
    ```
  - When `SECRET_KEY` is omitted from `my_env.env` (as is currently the case in the workspace):
    - `ConfiguredStringEncryptedType` uses `"8WoHInO02yvGgYUYWCLQAY0Giowa_ww628JoVow7kDE="`.
    - `app_security.py` uses `"default_secret_key_change_me"`.
  - **Remediation Requirement:** In the new architecture, a single authoritative `SECRET_KEY` must be injected and unified across all decryption routines.

### 2.5.4 Password Reset JWT (`backend/app/routes/auth.py`)
- **Library:** `PyJWT==2.10.1`.
- **Algorithm:** **`HS256`** (HMAC using SHA-256).
- **Signing Key:** `Config.SECRET_KEY`.
- **Payload Claims:**
  - `'email'`: User email address string.
  - `'exp'`: Expiration timestamp (`datetime.now(timezone.utc) + timedelta(hours=24)`).
- **Transport URL:** `${FRONTEND_URL}/reset-password/{token}`.

### 2.5.5 Opaque Bearer Tokens & Invites
1. **API Access Tokens (`user_tokens`):**
   - Generated via: `secrets.token_hex(32)`.
   - Length: **64 lowercase hexadecimal characters**.
   - Lifecycle: 30 days (`created_at + timedelta(days=30)`).
   - Invalidation: Hard-deleted on logout or token revocation (`/api/v1/user_tokens/<id>`).
2. **Team Member Invitation Tokens (`app_team_user_invite`):**
   - Generated via: `secrets.token_hex(16)`.
   - Length: **32 lowercase hexadecimal characters**.
   - Status transitions: `1` (Pending) $\rightarrow$ `2` (Accepted).


---

# Section 3: Identity, Access Control, Multi-Tenancy, Workspace & Generic CRUD Baseline

## 3.1 Generic CRUD Architecture (BaseResource, Query DSL, Role Decorator & JSON Serialization)

The backend exposes the majority of its RESTful entity operations through `BaseResource` (`backend/app/commons/resource.py`), an extensible `flask_restful.Resource` subclass providing declarative pagination, sorting, search, filtering, access control, and model serialization.

```mermaid
flowchart TD
    Req["Incoming HTTP Request"] --> AuthDec["@optional_login_required"]
    AuthDec -->|Check login_required_endpoints| AuthCheck{"current_user.is_authenticated?"}
    AuthCheck -->|No| R401["HTTP 401 Unauthorized"]
    AuthCheck -->|Yes| RoleCheck{"roles_allowed non-empty?"}
    RoleCheck -->|No| Exec["Execute Resource Method"]
    RoleCheck -->|Yes| RoleMatch{"user.roles ∩ roles_allowed?"}
    RoleMatch -->|Mismatch / [''] bug| R403["HTTP 403 Forbidden"]
    RoleMatch -->|Match| Exec
    Exec --> MethodCheck{"HTTP Method"}
    MethodCheck -->|GET /:id| SingleGet["model.query.get_or_404(id) -> to_dict()"]
    MethodCheck -->|GET (list)| QueryDSL["Apply Query DSL (filter, search, sort, paging)"]
    MethodCheck -->|POST| ReqParse["self.parser.parse_args() -> db.session.add(item)"]
    MethodCheck -->|PUT /:id| PutParse["Update attributes -> db.session.commit()"]
    MethodCheck -->|DELETE /:id| DelItem["db.session.delete(item) -> HTTP 204"]
```

### 3.1.1 Request Parsing Mechanics (`reqparse.RequestParser`)
During resource instantiation (`BaseResource.__init__`, lines 42–59):
```python
self.parser = reqparse.RequestParser()
for column in model.__table__.columns:
    self.parser.add_argument(column.name, type=str)
```
- **String Coercion Risk:** Every column is bound with `type=str`. If a client sends nested JSON objects (such as `schedule_config`, `column_definitions`, `arguments`, `metrics`, `filters`, `options`), `RequestParser` coerces them into raw string representations rather than retaining native Python dictionaries or lists.
- **Form vs. JSON Ingestion:** `reqparse.RequestParser.parse_args()` inspects `request.values` (querystring + form data) followed by `request.json`. If a payload contains complex structures, subclasses must bypass `self.parser` and directly invoke `request.get_json()` (as seen in `UserTokensResource`, `TeamResource`, and `DatasetFilesResource`).
- **Boolean Serialization Flaw in `BaseResource.post` (lines 189–195):**
  ```python
  args = self.parser.parse_args()
  item = self.model(**args)  # Instantiated with string values 'true'/'false'
  for key, value in args.items():
      if isinstance(value, str) and value.lower() in ['true', 'false']:
          args[key] = value.lower() == 'true'  # Mutation occurs AFTER item is created!
  ```
  The boolean coercion loop modifies `args` *after* `item` has already been instantiated, passing raw strings into SQLAlchemy boolean fields unless corrected by the DB driver.

---

### 3.1.2 BaseResource Query DSL (`BaseResource.get`, lines 72–185)
When `id` is omitted, `BaseResource.get()` builds an dynamic SQLAlchemy query matching Angular's `buildHttpParams` utility (`frontend-angular/src/app/core/api/query-params.util.ts`):

1. **Filtering (`filter` parameter, lines 136–146):**
   - Syntax: `?filter=key1:val1,key2:val2`
   - Splits on comma `,` and colon `:`, retrieving `getattr(self.model, key) == value`.
   - Used heavily by Angular for relational queries (e.g., `?filter=team_id:4`).
2. **Search (`search` parameter, lines 121–134):**
   - Syntax: `?search=col1:term1,col2:term2`
   - Generates case-insensitive substrings using `column_attr.ilike(f'%{value}%')`.
   - Combines multiple search terms using SQLAlchemy `or_(*filters)`.
3. **Sorting (`sort` parameter, lines 148–158):**
   - Suffix-based parsing:
     - `_desc`: `sort="created_at_desc"` $\rightarrow$ `query.order_by(model.created_at.desc())`.
     - `_asc`: `sort="name_asc"` $\rightarrow$ `query.order_by(model.name.asc())`.
4. **User-Initiated Isolation (`self.user_initiated`, lines 101–109):**
   - When enabled on a resource (`FolderCategoryResource`), automatically appends `query.filter_by(created_by=current_user.id)` or `query.filter_by(user_id=current_user.id)` to enforce multi-tenant isolation.
5. **Pagination & Paging Override (lines 159–180):**
   - Default: `page=1`, `pagesize=20`.
   - Paginated response payload:
     ```json
     {
       "total": 145,
       "page": 1,
       "items": [...]
     }
     ```
   - Unpaginated override: `?paging=false` executes `query.all()` and returns `{"total": len(items), "page": 1, "items": [...]}` without database-level limits.

---

### 3.1.3 Access Control Decorator & The `roles_required_endpoints` Bug
Access control is evaluated dynamically by `optional_login_required` (`resource.py`, lines 13–37):
```python
def optional_login_required(login_required_endpoints, roles_required_endpoints, method_name):
    def decorator(func):
        @wraps(func)
        def decorated_function(*args, **kwargs):
            login_required_flag = login_required_endpoints.get(method_name, True)
            roles_allowed = roles_required_endpoints.get(method_name, [])

            if login_required_flag:
                if not current_user.is_authenticated:
                    return make_response(jsonify({"message": "Authentication required"}), 401)

                if roles_allowed:
                    user_roles = [role.name for role in current_user.roles]
                    if not any(role in user_roles for role in roles_allowed):
                        return make_response(jsonify({"message": "Forbidden: Insufficient permissions"}), 403)

                return login_required(func)(*args, **kwargs)
            else:
                return func(*args, **kwargs)
```

#### THE `['']` PERMISSION LOCKOUT DEFECT:
- In `backend/app/views/dataset_file.py` line 22:
  ```python
  roles_required_endpoints={'get': [''], 'post': [], 'put': [''], 'delete': ['']}
  ```
- In `backend/app/modules/data_source/views.py` line 138 (`PeriodTypeResource`):
  ```python
  roles_required_endpoints={'get': [], 'post': [''], 'put': [''], 'delete': ['']}
  ```
- **Root Cause Analysis:** The developer configured `['']` (a single-element list containing an empty string) intending to represent "no specific role required". However, in Python:
  - `bool([''])` evaluates to `True`.
  - The check `if roles_allowed:` triggers.
  - The authorization logic tests `if not any(role in user_roles for role in ['']):`.
  - No authenticated user possesses a role named `""` (roles are `'admin'`, `'user'`).
  - **Result:** Authenticated users attempting `PUT`/`DELETE` on `DatasetFilesResource` or `POST`/`PUT`/`DELETE` on `PeriodTypeResource` receive an unconditional `403 Forbidden: Insufficient permissions`.

---

### 3.1.4 JSON Serialization Engine (`backend/app/commons/encoders.py`)
Flask responses in `BaseResource` are formatted via `CustomJSONEncoder` and `CustomJSONProvider`:
- `datetime` and `date`: Converted to ISO-8601 strings (`obj.isoformat()`).
- `decimal.Decimal`: Coerced to standard Python `float(obj)`.
- `polars.Series`: Transformed to native list via `obj.to_list()`.
- `polars.DataFrame`: Converted to columnar dictionary via `obj.to_dict(as_series=False)`.
- Objects with `.to_dict()`: Evaluated and returned.
- `set`: Converted to JSON-compliant `list(obj)`.

---

## 3.2 Authentication & Account Lifecycle Contract (auth_blueprint vs. Angular Auth Layer)

All authentication endpoints are registered under `auth_blueprint` (`backend/app/routes/auth.py`).

| Route & Method | Auth Protection | Request Payload Schema | Success Response | Status | Database Side-Effects |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **`POST /signUp`** | Public | `{"email": str, "password": str, "firstName": str?, "lastName": str?}` | `{"message": "User created successfully"}` | `200` | 1. Inserts into `user`.<br>2. Generates 64-char token into `user_tokens` (30-day exp).<br>3. Assigns role `'user'` into `user_roles`.<br>4. Inserts `"Default"` dataset folder into `app_folder_category`. |
| **`POST /login`** | Public | `{"email": str, "password": str}` | `{"token": str, "user": {...}}` | `200` | 1. Inserts record into `login_attempts` (`success=True/False`).<br>2. Invokes Flask-Login `login_user(user, remember=True)`.<br>3. Returns existing `user_tokens.token` and `user.to_dict()`. |
| **`POST /logout`** | `@login_required` | None | `"Logged out"` (Raw text/string) | `200` | Calls Flask-Login `logout_user()`. **Note:** Does NOT revoke or delete the token from `user_tokens`. |
| **`POST /forgot-password`** | Public | `{"email": str}` | `{"message": "Password reset email sent"}` | `200` | Generates 24h `HS256` JWT with claims `{'email': email, 'exp': ...}`. Dispatches email via `EmailService.send_email`. |
| **`POST /reset-password`** | Public | `{"token": str, "password": str}` | `{"message": "Password reset successfully"}` | `200` | Verifies JWT signature and `exp`. Hashes new password with `generate_password_hash` and commits to `user.password`. |
| **`POST /update-profile`** | `@login_required` | `{"first_name": str, "last_name": str, "email": str}` | `{"message": "User profile updated successfully", "data": {...}}` | `200` | Updates `first_name`, `last_name`, `email` on `current_user`. Returns updated `user.to_dict()`. |
| **`POST change-password`** | `@login_required` | `{"newPassword": str, "confirmPassword": str}` | `{"message": "Password updated successfully"}` | `200` | Verifies passwords match. Updates `current_user.password`. **Vulnerability:** Route lacks leading slash; does not check existing password. |

---

## 3.3 Dual Authentication Mechanics & Token Security Audit (@login_required vs. @token_required)

The application implements two parallel authentication patterns across its API surface:

```mermaid
sequenceDiagram
    autonumber
    actor Client as Angular 22 Client
    participant Interceptor as authInterceptor
    participant Flask as Flask Application
    participant FlaskLogin as Flask-Login Session
    participant DB as PostgreSQL (user_tokens)

    Client->>Interceptor: HTTP API Call
    Note over Interceptor: Attaches Authorization: Bearer <token><br/>Sets withCredentials: true
    Interceptor->>Flask: HTTP Request with Cookie + Bearer Token
    alt Endpoint uses @login_required (BaseResource, auth.py)
        Flask->>FlaskLogin: Inspect session['_user_id']
        FlaskLogin-->>Flask: current_user authenticated
    else Endpoint uses @token_required (hub_api.py, scheduler_routes.py)
        Flask->>DB: SELECT * FROM user_tokens WHERE token = :token
        Note over DB: Security Defect: expires_at is NEVER checked!
        DB-->>Flask: Return user_token record
        Flask->>Flask: Inject kwargs['user'] = user.user_id
    end
    Flask-->>Client: HTTP 200 OK Response
```

### 3.3.1 Critical Defect: `@token_required` Token Expiration Bypass
In `backend/app/commons/route.py` lines 18–22:
```python
user = UserTokens.query.filter_by(token=token).first()
if not user:
    return jsonify({'error': 'Invalid token'}), 403
kwargs['user'] = user.user_id
return f(*args, **kwargs)
```
- **Finding:** While `auth.py` explicitly computes `expires_at = datetime.now(timezone.utc) + timedelta(days=30)` upon token generation, `@token_required` **completely omits any check against `user.expires_at`**.
- **Impact:** Once generated, an access token remains valid indefinitely, allowing API access even years after its intended 30-day lifecycle has lapsed.

### 3.3.2 Session Cookie vs. Bearer Token Bridge
- Flask-Login's `@login_required` relies strictly on `session['_user_id']` stored in an encrypted browser cookie.
- It does **not** recognize the HTTP `Authorization: Bearer <token>` header.
- Angular resolves this architectural split in `frontend-angular/src/app/core/auth/auth-interceptor/auth.interceptor.ts`:
  ```typescript
  export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const token = authService.token();
    let headers = req.headers;
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`).set('x-access-token', token);
    }
    const modifiedReq = req.clone({
      headers,
      withCredentials: true, // Guarantees Flask session cookies accompany every request
    });
    return next(modifiedReq);
  };
  ```
  By combining `withCredentials: true` with bearer header injection, Angular bridges the gap between Flask-Login endpoints and token-gated endpoints.

---

## 3.4 Core Identity, Multi-Tenancy (Organisations/Teams), Folders, Sharing & Workspace Endpoints

The core endpoints are defined across `views/core.py`, `views/share.py`, and `views/workspace.py`:

### 3.4.1 Identity & RBAC Resources (`backend/app/views/core.py`)
1. **`UserResource` (`/api/v1/users`):** Full CRUD for user administration. Individual serialization returns `to_dict()`.
2. **`RolesResource` (`/api/v1/roles`):** Global role catalog (`'admin'`, `'user'`).
3. **`UserRolesResource` (`/api/v1/user_roles`):** Cross-table mapping users to roles.
4. **`LoginAttemptsResource` (`/api/v1/login_attempts`):** Audit trail of IP addresses and user agents.
5. **`CustomRoleResource` (`/api/v1/custom_roles`):** Tenant-level role catalog (`'admin'`, `'user'`). Configured with `roles_required_endpoints={'post': ['admin'], 'put': ['admin'], 'delete': ['admin']}`.
6. **`AppLookupResource` (`/api/v1/app_lookups`):** System enumeration lookup table (IDs 1–38).

---

### 3.4.2 User Token Management (`UserTokensResource`, `/api/v1/user_tokens`)
Overrides default `BaseResource` methods:
- **`GET /api/v1/user_tokens` (lines 48–60):** Enforces user scoping by querying `UserTokens.query.filter_by(user_id=current_user.id).all()`. Returns `{"items": [...]}`.
- **`POST /api/v1/user_tokens` (lines 62–79):**
  - Expects `{"name": "TokenName"}`.
  - Generates 64-char hex token via `secrets.token_hex(32)` with 30-day expiration.
  - **Namespace Pollution Defect (line 65):**
    ```python
    existing_token = UserTokens.query.filter_by(name=data['name']).first()
    if not existing_token:
        # creates token
    return {"message": "Token already exists"}, 409
    ```
    The query filters globally across the table instead of scoping to `user_id=current_user.id`. If User A names a token `"CLI"`, User B is forbidden from creating a token named `"CLI"`.
- **`DELETE /api/v1/user_tokens/<id>` (lines 81–86):** Hard-deletes token scoped to `id=id, user_id=current_user.id`.

---

### 3.4.3 Multi-Tenancy: Organisations & Teams
1. **`OrganisationResource` (`/api/v1/organisations`):** Root tenant entities (`Health Commission`).
2. **`OrganisationUserResource` (`/api/v1/organisation_users`):** Organization membership linking users, organizations, and custom roles.
3. **`TeamResource` (`/api/v1/teams`):** Sub-tenant workspaces.
   - **`POST /api/v1/teams` Override (lines 141–153):** Automatically resolves the user's organization:
     ```python
     user_org_id = db.session.query(OrganisationUser.organisation_id).filter_by(user_id=current_user.id).first()
     team.organisation_id = user_org_id[0] if user_org_id else None
     team.slug = team.name
     ```
4. **`TeamUserResource` (`/api/v1/team_users`):** Team membership records.
5. **`TeamUserInviteResource` (`/api/v1/team_user_invites`):**
   - **`POST /api/v1/team_user_invites` Override (lines 186–198):** Generates 32-character invite token via `secrets.token_hex(16)`, assigns `created_by=current_user.id`, and stores status `1` (Pending).

---

### 3.4.4 Folder Hierarchy (`FolderCategoryResource` & `FolderItemResource`)
1. **`FolderCategoryResource` (`/api/v1/folder_categories`):**
   - Configured with `user_initiated=True`, ensuring users only view their own folders.
   - **`PUT /api/v1/folder_categories/<id>` (lines 221–232):** Renames folder category and records `updated_by` and `updated_at`.
2. **`FolderItemResource` (`/api/v1/folder_items`):**
   - **Hierarchical Tree Synthesis (lines 244–285):** Custom `GET` builds a nested 2-level tree structure specifically designed for frontend tree navigators:
     - Level 1 Nodes: User folder categories (`key: "c-{id}"`, `title: name`, `level: 1`).
     - Level 2 Nodes: Contained datasets (`key: item.id`, `title: dataset.name`, `item_id: dataset.id`, `level: 2`).
     - Synthetic Virtual Node: Automatically appends a `"Public"` category node aggregating all datasets where `is_public=True`.

---

### 3.4.5 Resource Sharing (`ShareResource`, `backend/app/views/share.py`)
Provides access delegation for datasets and dashboards across users and teams:

1. **`GET /api/v1/shares?item_id=&item_type=` (lines 16–33):**
   - Protected by `@login_required`.
   - Cached for 60 seconds via Redis `@cache.cached(timeout=60, query_string=True)`.
   - Returns:
     ```json
     {
       "users_share": [{"id": 1, "user_id": 2, "role": 1, ...}],
       "teams_share": [{"id": 1, "team_id": 3, "role": 2, ...}]
     }
     ```
2. **`POST /api/v1/shares` (lines 35–81):**
   - Ingests `shared_with_users` and `shared_with_teams`.
   - Upserts entries into `user_shares` and `team_shares`.
   - **Defect 1 (Crash on Partial Payload, line 45):**
     If the payload provides only `shared_with_teams` (omitting `shared_with_users`), `users_share = data.get('shared_with_users')` evaluates to `None`. The loop `for user_share in users_share:` raises an unhandled `TypeError: 'NoneType' object is not iterable`.
   - **Defect 2 (Missing IDs in Response, line 62):**
     Inserts use `db.session.bulk_save_objects(u_shares)`. In SQLAlchemy, bulk save does not refresh generated primary keys back into instance memory. In the response `[u_share.to_dict() for u_share in u_shares]`, `id` is returned as `None`.
3. **`DELETE /api/v1/shares` (lines 83–87):**
   - **CRITICAL DEFECT (STUB IMPLEMENTATION):**
     ```python
     def delete(self):
         """Delete a dataset share by id."""
         share_id = request.args.get('id', type=int)
         return {'message': f'Dataset share {share_id} deleted'}, 200
     ```
     The endpoint **executes no database query or deletion**. It accepts `share_id` and immediately returns HTTP 200 while leaving the share record active in PostgreSQL.

---

### 3.4.6 Workspace Overview (`WorkspaceResource`, `backend/app/views/workspace.py`)
- Endpoint: `GET /api/v1/workspaces`.
- Gated by `@login_required`.
- Aggregates the 6 most recent assets created by `current_user.id`:
  - `charts`: `Chart.query.filter_by(created_by=current_user.id).order_by(Chart.created_at.desc()).limit(6).all()`.
  - `dashboards`: `Dashboard.query.filter_by(created_by=current_user.id).order_by(Dashboard.created_at.desc()).limit(6).all()`.
  - `datasets`: `Dataset.query.filter_by(user_id=current_user.id).order_by(Dataset.created_at.desc()).limit(6).all()`.
  - `queries`: Static empty list `[]` (legacy placeholder following the removal of `sql_query`).
- Formatted via `CustomJSONEncoder` and returned with HTTP 200.

---

## 3.5 Verified Defects, Stubs & Security Vulnerabilities in Identity/Core Layer

The exhaustive audit verified 9 specific defects and architectural hazards:

| Defect # | Category | Affected File & Lines | Defect Mechanism | Severity |
| :---: | :--- | :--- | :--- | :---: |
| **D1** | Access Control Lockout | `backend/app/commons/resource.py:25-30`<br>`views/dataset_file.py:22`<br>`modules/data_source/views.py:138` | `roles_required_endpoints={'get': ['']}` evaluates `bool(['']) == True`. Because no user possesses role `""`, authenticated requests fail with HTTP 403 Forbidden. | **High** |
| **D2** | Token Expiration Bypass | `backend/app/commons/route.py:18-22` | `@token_required` queries `UserTokens.query.filter_by(token=token).first()` without comparing `user.expires_at` against UTC now. Expired tokens grant perpetual access. | **Critical** |
| **D3** | Stub Implementation | `backend/app/views/share.py:83-87` | `ShareResource.delete()` returns `{'message': ...}, 200` without deleting any record from `UserShare` or `TeamShare`. Revocation is completely inoperative. | **High** |
| **D4** | Multi-Tenant Collision | `backend/app/views/core.py:65-76` | `UserTokensResource.post()` checks `UserTokens.query.filter_by(name=data['name']).first()` globally. One user's token name blocks all other users from using that name. | **Medium** |
| **D5** | Missing Password Check | `backend/app/routes/auth.py:228-245` | `change_password()` checks `newPassword == confirmPassword` but never validates the user's current password. | **High** |
| **D6** | Route Decorator Syntax | `backend/app/routes/auth.py:228` | `@auth_blueprint.route('change-password')` lacks leading slash `/`. While Flask normalizes blueprint routes, this introduces routing discrepancies across WSGI proxies. | **Low** |
| **D7** | Casing Inconsistency | `backend/app/routes/auth.py:220-222`<br>vs. `backend/app/models/core.py:66-67` | `update_user_profile()` expects `first_name` and `last_name`, whereas `User.to_dict()` outputs `firstName` and `lastName`. | **Medium** |
| **D8** | NoneType Iteration Crash | `backend/app/views/share.py:41-45` | `ShareResource.post()` iterates `users_share` without a null-check. Payloads omitting `shared_with_users` crash with `TypeError: 'NoneType' object is not iterable`. | **Medium** |
| **D9** | Null ID in Bulk Insert | `backend/app/views/share.py:62-80` | `bulk_save_objects(u_shares)` does not populate primary keys onto instance objects. The response serializer returns `id: null` for created shares. | **Medium** |


---

# Section 4: Dataset Catalog, File Ingestion, Schema Inference & Parquet Storage Baseline

## 4.1 Dataset Catalog & Metadata Resources Contract (/api/v1/datasets, categories, columns, tags, data_types)

The dataset catalog and its supporting metadata endpoints are implemented in `backend/app/views/dataset.py` as subclasses of `BaseResource`.

```mermaid
graph TD
    Client["Client / Angular Frontend"] --> Routes{"API Endpoint"}
    Routes -->|/api/v1/datasets| DatasetRes["DatasetResource (BaseResource)"]
    Routes -->|/api/v1/categories| CategoryRes["CategoryResource (BaseResource)"]
    Routes -->|/api/v1/columns| ColumnsRes["ColumnsResource (Custom GET)"]
    Routes -->|/api/v1/tags| TagsRes["TagsResource (Admin GET Lockout)"]
    Routes -->|/api/v1/data_types| DataTypeRes["DataTypeResource (BaseResource)"]
    Routes -->|/api/v1/dataset_tags| DTagsRes["DatasetTagsResource (BaseResource)"]
    Routes -->|/api/v1/dataset_stats| DStatsRes["DatasetStatsResource (BaseResource)"]
    Routes -->|/api/v1/search_history| SearchRes["SearchHistoryResource (BaseResource)"]
    Routes -->|/api/v1/database_connections| DBConnRes["DatabaseConnectionResource (User-Initiated)"]
```

### 4.1.1 Catalog Resource Endpoints Matrix (`backend/app/views/dataset.py`)

| Resource Class | Endpoint Route | Allowed Methods | Auth & Role Rules | Custom Implementation & Defect Summary |
| :--- | :--- | :--- | :--- | :--- |
| **`CategoryResource`** | `/api/v1/categories`<br>`/api/v1/categories/<id>` | `GET`, `POST`, `PUT`, `DELETE` | `GET`: Public<br>`POST/PUT/DELETE`: Login Required | Standard `BaseResource`. Returns global category list (`Demographic`, `Health`, `Economic`, `Agriculture`, `Financial`, `Other`, `Clinical`). |
| **`DatasetResource`** | `/api/v1/datasets`<br>`/api/v1/datasets/<id>` | `GET`, `POST`, `PUT`, `DELETE` | All methods require login | **`PUT /:id` Defect (lines 49–53):** Queries `last_dataset_file = DatasetFiles.query.filter_by(dataset_id=dataset.id).first()`. If a dataset has no files yet, `last_dataset_file.id` on line 52 throws `AttributeError: 'NoneType' object has no attribute 'id'`. Lines 49–53 also contain dead code querying `category` and `column_names` for an unfinished Elasticsearch update. |
| **`ColumnsResource`** | `/api/v1/columns`<br>`/api/v1/columns/<id>` | `GET`, `POST`, `PUT`, `DELETE` | `GET`: Public<br>`POST/PUT/DELETE`: Login Required | **Contract Violation on Collection GET (lines 71–86):** Overrides `BaseResource.get()`. `GET /api/v1/columns` without an ID returns `HTTP 400 {"message": "Dataset ID is required"}`. In `GET /api/v1/columns/<id>`, `id` is interpreted as `dataset_file_id` (foreign key) rather than column primary key `columns.id`. |
| **`TagsResource`** | `/api/v1/tags`<br>`/api/v1/tags/<id>` | `GET`, `POST`, `PUT`, `DELETE` | `roles_required_endpoints = {'get': ['admin'], 'post': [], 'put': ['admin'], 'delete': ['admin']}` | **Admin Lockout Defect (lines 100–104):** `roles_required_endpoints['get'] = ['admin']` strictly forbids regular users from reading tags via `GET /api/v1/tags` (`HTTP 403 Forbidden`). |
| **`DatasetTagsResource`** | `/api/v1/dataset_tags`<br>`/api/v1/dataset_tags/<id>` | `GET`, `POST`, `PUT`, `DELETE` | `GET`: Public<br>`POST/PUT/DELETE`: Login Required | Cross-table resource linking `dataset.id` to `tags.id`. |
| **`DatasetStatsResource`**| `/api/v1/dataset_stats`<br>`/api/v1/dataset_stats/<id>` | `GET`, `POST`, `PUT`, `DELETE` | `GET`: Public<br>`POST/PUT/DELETE`: Login Required | Audit access counter. `__repr__` crashes due to missing `self.value` attribute. |
| **`SearchHistoryResource`**| `/api/v1/search_history`<br>`/api/v1/search_history/<id>` | `GET`, `POST`, `PUT`, `DELETE` | `GET`: Public<br>`POST/PUT/DELETE`: Login Required | Records search queries per user. |
| **`DataTypeResource`** | `/api/v1/data_types`<br>`/api/v1/data_types/<id>` | `GET`, `POST`, `PUT`, `DELETE` | `GET`: Public<br>`POST/PUT/DELETE`: Login Required | Returns system supported data types (`bool`, `int`, `float`, `date`, `time`, `datetime`, `binary`, `json`, `string`). |
| **`DatabaseConnectionResource`** | `/api/v1/database_connections`<br>`/api/v1/database_connections/<id>` | `GET`, `POST`, `PUT`, `DELETE` | All methods require login; `user_initiated=True` | Manages external relational database connection profiles. Passwords encrypted with `ConfiguredStringEncryptedType`. |

---

### 4.1.2 Slug Generation & Access Control Logic (`backend/app/models/dataset.py`)

#### 1. Slug Generation (`slugify` & `generate_unique_slug`, lines 46–66)
```python
def slugify(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')

@classmethod
def generate_unique_slug(cls, base_text: str):
    base_slug = cls.slugify(base_text)
    slug = base_slug
    counter = 1
    while cls.query.filter_by(slug=slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1
    return slug
```
- **Collision Resolution:** Iteratively appends `-1`, `-2`, etc., checking PostgreSQL uniqueness via `cls.query.filter_by(slug=slug).first()`.
- **Concurrency Risk:** In high-concurrency environments, race conditions between `generate_unique_slug` and `db.session.commit()` can violate the unique index `ix_dataset_slug`.

#### 2. Access Control Method (`Dataset.has_access`, lines 72–75)
```python
def has_access(self, user):
    if self.is_public:
        return True
    return self.user_id == user.id
```
- **Type Mismatch Crash (`ISSUE-02`):**
  - When invoked from routes protected by `@token_required` (`backend/app/commons/route.py`), the decorator injects `kwargs['user'] = user.user_id` as an `int`.
  - When `has_access(user)` evaluates `self.user_id == user.id`, passing an `int` crashes with:
    `AttributeError: 'int' object has no attribute 'id'`.
- **Resource Sharing Bypass:**
  - `has_access()` **never queries `UserShare` or `TeamShare`**. Even if a dataset is explicitly shared with another user or team, non-owner users are rejected with `HTTP 403 Access denied`.

---

## 4.2 End-to-End File Ingestion & Parquet Conversion Pipeline (/hub_api/upload & POST /hub_api)

Dataset creation from files is a 2-stage workflow:

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Angular Client
    participant Upload as POST /hub_api/upload
    participant Storage as File System (uploads/ & vaults/)
    participant HubPost as POST /hub_api
    participant DB as PostgreSQL (dataset, dataset_files, columns)

    User->>Upload: Stage 1: Multipart File Upload ('file')
    Upload->>Storage: Save file to uploads/ (or vaults/default/ if .parquet)
    Upload->>Upload: get_file_schema(nrows=20)
    Upload-->>User: Returns {file_path, file_schema, rows} (rows capped at 20!)

    User->>HubPost: Stage 2: Publish Dataset ('json' multipart payload)
    Note over HubPost: Validates payload, assigns slug, checks .parquet
    alt File is CSV / Excel
        HubPost->>Storage: convert_file_to_parquet(save_path, parquet_path)
        HubPost->>Storage: os.remove(save_path)
    else File is Parquet
        Note over HubPost: CRITICAL DEFECT: save_path is UNBOUND!<br/>os.remove(save_path) crashes with UnboundLocalError!
    end
    HubPost->>DB: Insert dataset, dataset_files, columns, folder_item
    HubPost-->>User: HTTP 200 {dataset.to_dict()}
```

### 4.2.1 Stage 1: File Upload & Staging (`HubApiResource.upload_file`, lines 630–675)
- **Endpoint:** `POST /hub_api/upload`
- **Authentication:** `@login_required` (session cookie required).
- **Allowed Formats:** `.csv`, `.xls`, `.xlsx`, `.json`, `.parquet`, `.sas7bdat`, `.dta`, `.sav`, `.tsv`.
- **Target Storage Destination:**
  - Non-Parquet files: `backend/app/uploads/{secure_filename}`.
  - Parquet files: `backend/app/vaults/default/{secure_filename}`.
- **Output Response Schema:**
  ```json
  {
    "file_path": "health_indicators_2024.csv",
    "file_schema": [
      {"name": "facility_id", "data_type": "string", "description": ""},
      {"name": "patients_seen", "data_type": "int", "description": ""}
    ],
    "rows": 20
  }
  ```

---

### 4.2.2 Stage 2: Dataset Publication (`HubApiResource.post`, lines 506–614)
- **Endpoint:** `POST /hub_api`
- **Authentication:** `@login_required`.
- **Contract Payload:** Multipart form-data containing:
  - Key `"json"`: Stringified JSON object (`CreateFileDatasetPayload`).
  - Optional Key `"file"`: Binary upload stream.
- **Route Registration Inconsistency:**
  - Registered in `backend/app/routes/hub_api_blueprint.py` line 73 at `@hub_api_blueprint.route('/hub_api', methods=['POST'])`.
  - In functional tests (`backend/tests/functional/test_functional_dataset.py:29`), tests target `POST /api/v1/hub_api`. On the live server, `/api/v1/hub_api` does not exist and returns `HTTP 404`.

#### CRITICAL INGESTION BUGS IN `HubApiResource.post`:
1. **`UnboundLocalError` on `.parquet` Ingestion (lines 549–558 vs. 605):**
   ```python
   if not filename.endswith(".parquet"):
       save_path = os.path.join(root, "uploads", filename)
       parquet_path = f'{root}/vaults/default/{parquet_file_name}'
       file_path = convert_file_to_parquet(save_path, parquet_path)
   else:
       file_path = os.path.join(root, "vaults", "default", parquet_file_name)
   ...
   os.remove(save_path)  # Line 605: Crashes if filename ends with .parquet!
   ```
   If a user uploads a native `.parquet` file, `save_path` is never defined. Line 605 throws `UnboundLocalError: cannot access local variable 'save_path'`. The exception handler catches it, rolls back the transaction, and returns `HTTP 500`.
2. **Missing Parquet File Renaming / Relocation:**
   In `upload_file()` (line 652), the parquet file was saved under `vaults/default/{filename}`. In `post()` (lines 546 & 558), `file_path` is set to `vaults/default/{slug}.parquet`. The file is never copied or renamed to `{slug}.parquet`. Subsequent read queries (`get_dataset`, `get_data`) fail because `{slug}.parquet` does not exist on disk!
3. **`FolderItem` Not-Null Constraint Violation (line 597):**
   ```python
   folder_item = FolderItem(folder_category_id=folder_id, item_id=dataset.id, created_by=current_user.id)
   db.session.add(folder_item)
   db.session.commit()
   ```
   If `folder_id` is omitted by the user, `folder_category_id` is passed as `None`. In `backend/app/models/core.py`, `FolderItem.folder_category_id` has `nullable=False`. PostgreSQL rejects the insert with `IntegrityError: null value in column "folder_category_id" of relation "app_folder_item" violates not-null constraint`, rolling back the dataset creation.
4. **Missing `self.model` in `HubApiResource.put` & `delete` (lines 615–627):**
   `HubApiResource` inherits from `flask_restful.Resource` and does not define `self.model`. Executing `PUT /hub_api/<id>` or `DELETE /hub_api/<id>` crashes with `AttributeError: 'HubApiResource' object has no attribute 'model'`.

---

### 4.2.3 Dataset File Versioning (`DatasetFilesResource.post`, `views/dataset_file.py`)
- **Endpoint:** `POST /api/v1/dataset_files`
- **Authentication:** `@login_required`.

#### FATAL DEFECTS IN `DatasetFilesResource.post`:
1. **`datetime.time` Method Collision (lines 1 & 47, 57):**
   ```python
   from datetime import time  # Imports the datetime.time class, NOT python's time module!
   ...
   timestamp = int(time.time())  # Line 47 & 57: CRASH!
   ```
   Calling `time.time()` on the `datetime.time` class raises `AttributeError: type object 'datetime.time' has no attribute 'time'`. Any file upload where a file with the same name already exists crashes immediately.
2. **Empty `file_path` Saved to Database (lines 35, 45, 70):**
   ```python
   full_name = ""
   if not filename.endswith(".parquet"):
       save_path = os.path.join(root, "uploads", filename)
       parquet_path = f'{root}/vaults/default/{file_name}.parquet'
       if os.path.exists(parquet_path):
           ...
           full_name = f'{file_name}_{timestamp}.parquet'
       file_path = convert_file_to_parquet(save_path, parquet_path)
   ...
   dataset_files = DatasetFiles(dataset_id=dataset_id, file_path=full_name, ...)
   ```
   If `parquet_path` does *not* already exist, lines 46–49 are skipped, and `full_name` remains `""`. The database records `DatasetFiles.file_path = ""`, permanently breaking all future parquet reads for that version.
3. **`UnboundLocalError` in Parquet Branch (line 55):**
   In the `else:` branch (`filename.endswith(".parquet")`), line 55 tests `if os.path.exists(file_path):` *before* `file_path` is assigned on line 61, throwing `UnboundLocalError`.

---

## 4.3 Schema Inference & Type Coercion Mechanics (get_file_schema, check_datatype & convert_file_to_parquet)

Implemented in `backend/app/utils/dataset_utils.py`:

### 4.3.1 Row-Count Truncation Bug (`get_file_schema`, lines 117–157, `ISSUE-03`)
```python
if ext == '.csv':
    df = pd.read_csv(file_path, on_bad_lines='skip', nrows=20)
...
rows = df.shape[0]  # Line 142
...
return {'schema': json_output, 'rows': rows}
```
- **Defect Mechanism:** To sample column types rapidly without memory exhaustion, CSV, TSV, and Excel files are loaded with `nrows=20`.
- **Impact:** `df.shape[0]` returns at most `20`. This truncated count is sent to the client and persisted into `DatasetFiles.rows = rows`, corrupting catalog metadata for all tabular files larger than 20 rows.

---

### 4.3.2 Destructive Date Coercion (`convert_file_to_parquet`, lines 44–53)
```python
for col in df.columns:
    if df[col].dtype == 'object':
        try:
            converted = pd.to_datetime(df[col], errors='coerce')
            if not np.all(pd.isnull(converted)):
                df[col] = converted
        except Exception:
            pass
```
- **Catastrophic Data Loss Mechanism:**
  - For string/object columns, pandas attempts conversion via `pd.to_datetime(df[col], errors='coerce')`.
  - Any string that fails date parsing is converted to `NaT` (`null`).
  - The check `if not np.all(pd.isnull(converted)):` triggers if **even a single row** parses as a date (e.g. a string `"2024"`, `"March"`, or `"12/1"` in a column of 100,000 facility names or comments).
  - The entire column is overwritten with `converted`, permanently destroying all other 99,999 text values by converting them to `null`!

---

### 4.3.3 Type Inference Rules (`check_datatype`, lines 161–266)
Inspects the first non-null cell value and classifies into 9 supported types:
1. `'bool'`: Python boolean or string matching `true`, `false`, `yes`, `no`, `0`, `1`.
2. `'int'`: Native `int` or regex `^-?\d+$`.
3. `'float'`: Native `float` or regex `^-?\d+\.\d+$`.
4. `'date'`: Parses via `datetime.strptime` with format `%Y-%m-%d`.
5. `'time'`: Regex `^\d{2}:\d{2}(:\d{2})?$`.
6. `'datetime'`: Parses via `datetime.fromisoformat` or `%Y-%m-%d %H:%M:%S`.
7. `'json'`: Verifies `json.loads(value)` succeeds on string inputs starting with `{` or `[`.
8. `'binary'`: `bytes` or `bytearray`.
9. `'string'`: Default fallback for all remaining text.

---

## 4.4 Dataset Detail, Versioning & DuckDB Tabular Query Engine (/hub_api/<slug>/*)

Routes are defined in `backend/app/routes/hub_api_blueprint.py` and handled by `HubApiResource` in `backend/app/views/hub_api.py`:

| HTTP Method & Route | Route Decorators | Method Invoked | Parameters | Key Responsibilities & Known Defects |
| :--- | :--- | :--- | :--- | :--- |
| **`GET /hub_api/<slug>`** | **None** (Unguarded) | `get_dataset(slug, version)` | Query: `version` | Returns dataset metadata, tags, user, columns, versions, and first 10 preview rows.<br>**Defect:** `dataset.is_public` checked before `if not dataset:` (crashes with 500 on missing slug). |
| **`GET /hub_api/<int:id>`** | `@login_required` | `get_dataset(slug=id, version)` | Query: `version` | Alias lookup by dataset primary key ID. |
| **`GET /hub_api/<slug>/schema`** | `@login_required`<br>`@token_required` | `get_schema(user, slug)` | None | **Missing Method Defect (`ISSUE-06` / `BE-01`):** `get_schema` does not exist on `HubApiResource`. Crashes with `AttributeError`. |
| **`GET /hub_api/<slug>/summary`** | `@login_required`<br>`@token_required` | `get_summary(user, slug, fields)` | Query: `fields` | **Missing Method Defect (`ISSUE-06` / `BE-01`):** `get_summary` does not exist on `HubApiResource`. Crashes with `AttributeError`. |
| **`GET /hub_api/<slug>/versions`** | `@login_required`<br>`@token_required` | `get_versions(user, slug)` | None | Returns version list from `DatasetFiles`. |
| **`GET /hub_api/<slug>/data`** | `@login_required`<br>`@token_required` | `get_data(...)` | Query: `version`, `page_size`, `page`, `shuffle` | Paginated tabular DuckDB query execution. |
| **`POST /hub_api/<slug>/data`** | `@login_required`<br>`@token_required` | `get_data(...)` | Body: `version`, `page_size`, `page`, `shuffle`, `filters` | Sliced tabular query execution supporting arbitrary filter conditions. |

---

### 4.4.1 DuckDB Query Engine & Query Syntax Flaws (`get_data`, lines 170–221)

#### 1. SQL Query Generation
```python
where_clause = " AND ".join(conditions) if conditions else "1=1"
query = f"SELECT * FROM read_parquet('{Config.PARQUET_PATH}{file.file_path}') WHERE {where_clause}"

offset = (page - 1) * limit
query += f" OFFSET {offset}  LIMIT {limit}"

if shuffle and limit:
    query += f" USING SAMPLE {limit}"
```

#### 2. Identified SQL Defects:
- **Invalid Clause Ordering:**
  DuckDB SQL syntax requires sample clauses (`USING SAMPLE ...`) on the table reference or *before* pagination offsets. Appending `USING SAMPLE` after `OFFSET ... LIMIT ...` causes:
  `Parser Error: syntax error at or near "USING"`.
- **`NoneType.to_dicts()` Crash (`ISSUE-01`):**
  If `query_data(query)` fails (due to invalid syntax, missing Parquet files, or column errors), it returns `None`. Line 216 evaluates `"data": df.to_dicts()`, immediately crashing with:
  `AttributeError: 'NoneType' object has no attribute 'to_dicts'`.
- **SQL Injection Vulnerabilities:**
  Filter values and column fields are formatted using raw string interpolation (`f"{field} {op} {val}"` and `f"{field} IN ({value_list})"`). While `allowed_ops` restricts operators, `field` names and string `value` contents are not escaped or parameterized.

---

### 4.4.2 Angular Client Workarounds (`DatasetApiService` & `DatasetDetailComponent`)
Because `/schema` and `/summary` crash with `AttributeError`, Angular's typed access layer (`frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:114-121`) intentionally bypasses them:
- Columns, preview rows, tags, and version metadata are extracted entirely from `GET /hub_api/<slug>`.
- Tabular paging and filtering are routed through `POST /hub_api/<slug>/data` via `DatasetApiService.getDataPage()`.

---

## 4.5 Verified Defects, Data Corruption Risks & Crash Paths in Catalog/Ingestion Layer

| Defect # | Category | Affected File & Lines | Defect Mechanism | Severity |
| :---: | :--- | :--- | :--- | :---: |
| **D10** | Missing Method Crash | `backend/app/routes/hub_api_blueprint.py:36-45, 61-70`<br>`backend/app/views/hub_api.py` | Routes `/hub_api/<slug>/schema` and `/hub_api/<slug>/summary` call non-existent methods `get_schema()` and `get_summary()` on `HubApiResource`, throwing `AttributeError` (`BE-01` / `ISSUE-06`). | **High** |
| **D11** | Null Dereference (HTTP 500) | `backend/app/views/hub_api.py:63-72` | `if dataset.is_public is False:` executes before `if not dataset:`. Non-existent slugs crash with `AttributeError: 'NoneType' object has no attribute 'is_public'`, returning HTTP 500 instead of 404. | **High** |
| **D12** | Catastrophic Data Loss | `backend/app/utils/dataset_utils.py:44-53` | `convert_file_to_parquet()` overwrites text columns with date conversions if *any single row* matches a date, turning all other rows in that column into `NaT`/`null`. | **Critical** |
| **D13** | Ingestion Crash on Parquet | `backend/app/views/hub_api.py:549-558, 605` | For `.parquet` uploads, `save_path` is never initialized. `os.remove(save_path)` on line 605 throws `UnboundLocalError`, aborting publication of native Parquet datasets. | **Critical** |
| **D14** | Missing Parquet File Relocation | `backend/app/views/hub_api.py:546, 558, 652` | `upload_file()` stages parquet under original filename, but `post()` expects `{slug}.parquet` without renaming it. Data queries fail due to missing files. | **Critical** |
| **D15** | Missing Folder DB Constraint | `backend/app/views/hub_api.py:597`<br>`backend/app/models/core.py` | `FolderItem` has `nullable=False` on `folder_category_id`. If `folder_id` is omitted in the upload payload, the insert violates the DB constraint and rolls back the dataset creation. | **High** |
| **D16** | Python `time` Module Import Collision | `backend/app/views/dataset_file.py:1, 47, 57` | Imports `from datetime import time`. Calls to `time.time()` crash with `AttributeError: type object 'datetime.time' has no attribute 'time'` when duplicate filenames exist. | **High** |
| **D17** | Empty File Path Persistence | `backend/app/views/dataset_file.py:35, 45, 70` | For non-parquet uploads that do not yet exist on disk, `full_name` remains `""`, saving an empty string to `DatasetFiles.file_path` in PostgreSQL. | **High** |
| **D18** | Parquet UnboundLocalError | `backend/app/views/dataset_file.py:55, 61` | In `DatasetFilesResource.post()`, line 55 checks `os.path.exists(file_path)` before `file_path` is defined on line 61 (`UnboundLocalError`). | **High** |
| **D19** | Row-Count Truncation | `backend/app/utils/dataset_utils.py:119, 142` | `get_file_schema()` samples `nrows=20` and returns `rows = df.shape[0]`. All tabular files larger than 20 rows are recorded as having exactly 20 rows (`ISSUE-03`). | **Medium** |
| **D20** | Invalid DuckDB SQL Syntax | `backend/app/views/hub_api.py:202-207` | Appends `USING SAMPLE {limit}` after `OFFSET ... LIMIT ...`, causing a DuckDB SQL parser syntax error. | **High** |
| **D21** | Null Query Pointer Crash | `backend/app/views/hub_api.py:216`<br>`backend/app/utils/dataset_utils.py:72` | If DuckDB execution fails, `query_data()` returns `None`. `df.to_dicts()` crashes with `AttributeError: 'NoneType' object has no attribute 'to_dicts'` (`ISSUE-01`). | **High** |
| **D22** | Collection GET Lockout | `backend/app/views/dataset.py:71-86` | `ColumnsResource.get()` requires an ID and returns HTTP 400 on `GET /api/v1/columns`. Collection browsing is broken. | **Medium** |
| **D23** | Admin Tags Lockout | `backend/app/views/dataset.py:100-104` | `TagsResource` enforces `roles_required_endpoints={'get': ['admin']}`, blocking regular users from viewing tags. | **Medium** |
| **D24** | Missing Dataset Files Crash | `backend/app/views/dataset.py:49-53`<br>`views/hub_api.py:108-110` | Code accesses `last_dataset_file.id` or `file.id` without checking if `file` is `None`, crashing when datasets have no associated files. | **Medium** |
| **D25** | Unimplemented Put/Delete Methods | `backend/app/views/hub_api.py:615-627` | `HubApiResource.put()` and `delete()` reference `self.model.query.get(id)`, which crashes because `HubApiResource` has no `self.model` attribute. | **Medium** |


---

# Section 5: External Data, DHIS2 Synchronization & Harmonized ETL Baseline

## 5.1 External Relational Database Synchronization Pipeline

### 5.1.1 Architectural Overview & REST Entry Points
USHDRAT provides relational database ingestion capabilities allowing users to connect to remote SQL databases, inspect schemas and tables, and extract table data into local Parquet datasets. This capability is exposed through two overlapping API surfaces:
1. **Generic Connection Management (`BaseResource`):**
   - `GET/POST/PUT/DELETE /api/v1/database_connections`: Backed by `DatabaseConnectionResource(BaseResource)` in `backend/app/views/connection.py`, handling persistence of connection parameters (`name`, `host`, `port`, `database`, `username`, encrypted `password`, and `db_type`) in PostgreSQL.
   - Frontend driver: `ConnectionApiService.getDatabaseConnections()` in `frontend-angular/src/app/core/services/connection-api-service/connection-api.service.ts`.
2. **Live Introspection & Testing (`ConnectionResource`):**
   - `GET /api/v1/connections/<id>`: Introspects tables for connection `<id>`. If `?table_name=<table_name>` is supplied, introspects column schemas.
   - `POST /api/v1/connections`: Validates connectivity for on-the-fly connection credentials without saving.
   - `DELETE /api/v1/connections/<connection_id>`: Purports to delete a connection.
   - Backend file: `backend/app/views/connection.py:8-97`.
3. **Database Dataset Materialization (`POST /hub_api/post_db`):**
   - Handled by `HubApiResource.create_dataset_from_db()` in `backend/app/views/hub_api.py:270-339`.
   - Frontend driver: `ConnectionApiService.createDatasetFromDb()` in `frontend-angular/src/app/core/services/connection-api-service/connection-api.service.ts`.

```
+---------------------------------------------------------------------------------------------------+
|                            External Relational Database Ingestion Flow                            |
+---------------------------------------------------------------------------------------------------+
  Angular UI                   Flask Backend                                  Remote Database
  [Database Import]            [ConnectionResource]                           [Postgres/MySQL/MSSQL]
         |                                |                                             |
         |-- POST /api/v1/connections --->|-- test_connection(conn_str) -------------->|
         |<-- { connected: true } --------|<-- TCP Handshake / ping --------------------|
         |                                |                                             |
         |-- GET /api/v1/connections/1 -->|-- get_tables(conn_str) -------------------->|
         |<-- { tables: [...] } ----------|<-- SELECT table_name FROM info_schema ------|
         |                                |                                             |
         |-- GET ?table_name=patients --->|-- get_table_schema(conn_str, 'patients') -->|
         |<-- { columns: [...] } ---------|<-- Column metadata -------------------------|
         |                                |                                             |
         |                       [HubApiResource]                                       |
         |-- POST /hub_api/post_db ------>|                                             |
         |   (multipart json config)      |-- pd.read_sql("SELECT * FROM ...") -------->|
         |                                |<-- Remote recordset ------------------------|
         |                                |-- write to <slug>.parquet                   |
         |                                |-- db.session.add(Dataset, DatasetFiles)     |
         |                                |-- search_repository.add_document()          |
         |                                |   (CRASHES: AttributeError: es missing)     |
         |                                |   (ROLLBACKS transaction)                   |
         |<-- HTTP 500 (Rollback) --------|                                             |
+---------------------------------------------------------------------------------------------------+
```

### 5.1.2 Remote Connection Lifecycle, Introspection & Protocol Drivers
Database connections are mapped by integer identifier `db_type`:
- `3`: PostgreSQL (dialect: `postgresql://`)
- `4`: MySQL (dialect: `mysql://` / `pymysql`)
- `5`: SQLite (dialect: `sqlite:///`)
- `6`: Microsoft SQL Server (dialect: `mssql+pyodbc://`)

#### A. Connection Testing (`backend/app/utils/database_utils.py:194-209`)
Connection testing is executed via SQLAlchemy `create_engine()`:
```python
def test_connection(connection_string):
    try:
        engine = create_engine(connection_string)
        with engine.connect() as connection:
            return True
    except Exception as e:
        print(f"Error testing connection: {e}")
        return False
```
**Defects Identified:**
- `ConnectionResource.post()` (`connection.py:70-87`) builds connection strings by unescaped string formatting: `f"postgresql://{data.get('username')}:{data.get('password')}@{data.get('host')}:{data.get('port')}/{data.get('database')}"`. If passwords or usernames contain URI-reserved characters (e.g. `@`, `:`, `/`, `?`), connection string parsing crashes or authenticates with corrupted credentials.
- `ConnectionResource.post()` only contains `if db_type == 3`, `elif db_type == 4`, `elif db_type == 5`. It rejects MSSQL (`db_type == 6`) with `{"message": "Unsupported database type"}, 400`, creating a feature mismatch with `get_table_schema()` which attempts to support MSSQL.

#### B. Table & Schema Introspection (`backend/app/utils/database_utils.py:12-92`)
- `get_tables(conn_str, db_type)` utilizes `sqlalchemy.inspect(engine).get_table_names()`.
- `get_table_schema(conn_str, table_name, db_type)` uses `inspect(engine).get_columns(table_name)`.
- **Syntax Error (`ISSUE-07`):** Lines 50 in `connection.py` and 15 in `database_utils.py` contain:
  ```python
  elif connection.db_type in 6:  # mssql
  ```
  In Python, evaluating `in 6` raises `TypeError: argument of type 'int' is not iterable`. Any attempt to introspect an MSSQL database immediately crashes the process with an unhandled 500 error.

#### C. In-Memory Deletion Bug (`ISSUE-08`)
In `backend/app/views/connection.py:89-96`:
```python
def delete(self, connection_id):
    """Delete a connection by ID"""
    global connections
    connection = next((c for c in connections if c["id"] == connection_id), None)
    if not connection:
        return {"message": "Connection not found"}, 404
    connections = [c for c in connections if c["id"] != connection_id]
    return {"message": "Connection deleted"}, 200
```
`ConnectionResource.delete()` declares `global connections`, but no module-level `connections` variable exists in `connection.py`. Any `DELETE /api/v1/connections/<id>` invocation crashes with `NameError: name 'connections' is not defined`. Meanwhile, the real database model `DatabaseConnection` is never queried or deleted by this endpoint.

### 5.1.3 Remote Data Extraction & Materialization (`create_dataset_from_db`)
In `backend/app/views/hub_api.py:270-339`, `create_dataset_from_db()` executes the following pipeline:
1. Parses JSON form data payload from `request.form.get("json")`.
2. Extracts `connection_id` and queries `DatabaseConnection.query.get(connection_id)`.
3. Generates a unique slug via `Dataset.generate_unique_slug(name)`.
4. Executes `convert_table_data_to_parquet(table_name, parquet_path, connection)` (`backend/app/utils/database_utils.py:168-191`):
   ```python
   def convert_table_data_to_parquet(table_name, parquet_path, connection):
       query = f"SELECT * FROM {table_name}"
       df = pd.read_sql(query, con=connection.get_connection_uri())
       df.to_parquet(parquet_path, index=False)
   ```
   **Security Vulnerability:** `table_name` is directly interpolated into raw SQL without escaping or identifier validation, enabling SQL injection against the target database.
   **Memory Exhaustion Risk:** `pd.read_sql` loads the entire remote table into RAM before writing to Parquet. If the remote table has millions of rows, the Flask worker process crashes due to Out-Of-Memory (OOM).
5. Instantiates and commits `Dataset`, `DatasetFiles`, and `Columns` catalog entries.
6. **Fatal Elasticsearch Crash:** Line 323 calls `add_document(DATASET_INDEX, doc_id=str(dataset.id), body=...)`. `add_document` in `backend/app/repositories/search_repository.py` attempts to access `extensions.es`. Because `es` is not initialized or exported in `app.extensions`, this raises `AttributeError: module 'app.extensions' has no attribute 'es'`.
7. The exception is caught at line 335, which executes `db.session.rollback()` and returns HTTP 500 (`An error occurred while creating the dataset from the database connection.`). All database rows created during ingestion are rolled back, leaving orphaned `.parquet` files on disk.
8. **Missing Folder DB Constraint:** If migration 017 (`nullable=False` on `folder_id`) is applied, `dataset.folder_id` is null because `folder_id` is never assigned in `create_dataset_from_db`, causing an `IntegrityError` rollback.

---

## 5.2 Master Facility List & Cross-Source Organizational Mapping

### 5.2.1 Data Model Architecture & Hierarchy
Health facility records and administrative hierarchies are modeled across six relational tables in `backend/app/modules/data_source/models.py`:

```
+---------------------------------------------------------------------------------------------------+
|                         Organizational Unit & Facility Hierarchy Schema                           |
+---------------------------------------------------------------------------------------------------+
  +---------------------------+       +---------------------------+
  |  organisation_unit_level  |       |   organisation_mapping    |
  +---------------------------+       +---------------------------+
  | id: Integer (PK)          |       | id: Integer (PK)          |
  | name: String(255)         |       | name: Text                |
  +-------------+-------------+       | file_name: Text           |
                | 1                   | master_facility_columns:  |
                |                     |   Text                    |
                | N                   | column_definitions: JSON  |
  +-------------v-------------+       | created_by: User.id (FK)  |
  |     organisation_unit     |       +---------------------------+
  +---------------------------+                     |
  | id: Integer (PK)          |                     | Parquet File in /vaults/
  | name: String(255)         |                     | (e.g. mfl_nigeria.parquet)
  | organisation_unit_code:   |<--------------------+ Matches facility code
  |   String(255)             |
  | parent_id: FK (self-ref)  |
  | level_id: FK (level)      |
  +-------------+-------------+
                | 1
                | N
  +-------------v-------------+       +---------------------------+
  | organisation_unit_property|       | organisation_unit_attrib. |
  +---------------------------+       +---------------------------+
  | id: Integer (PK)          |       | id: Integer (PK)          |
  | organisation_unit_id: FK  |------>| name: Text                |
  | attribute_id: FK ---------+   N:1 +---------------------------+
  | value: Text               |
  +---------------------------+
```

1. `organisation_unit`: Recursive self-referencing tree representing:
   - Level 1: Country / National
   - Level 2: State / Province
   - Level 3: Local Government Area (LGA) / District
   - Level 4: Ward / Sub-district
   - Level 5: Health Facility
2. `organisation_unit_level`: Categorical names (`State`, `LGA`, `Ward`, `Facility`).
3. `organisation_unit_property` & `organisation_unit_attribute`: EAV (Entity-Attribute-Value) extension pattern storing arbitrary facility metadata (e.g. ownership, facility type, operational status).
4. `organisation_mapping`: Stores the metadata linking external data sources to the Master Facility List:
   - `file_name`: Path to the staged Master Facility List Parquet file in `Config.PARQUET_PATH`.
   - `master_facility_columns`: Primary matching key column inside the Master Facility List Parquet file (e.g. `dhis2_uid`, `facility_code`, `datim_id`).
   - `column_definitions`: Inferred JSON schema array `[{"name": "...", "data_type": "..."}]`.

### 5.2.2 Mapping Upload & Schema Introspection Workflow
Managed by `OrganisationMappingResource.post()` (`backend/app/modules/data_source/views.py:159-247`):
1. Accepts `file` (Excel `.xls`, `.xlsx`, or `.csv`) and `json` metadata string (containing `name` and optional `id` for updates).
2. Saves upload to `Config.UPLOAD_PATH` using `secure_filename`.
3. Converts to Parquet via `convert_file_to_parquet()` in `app/utils/dataset_utils.py` and stores in `Config.PARQUET_PATH`.
4. Extracts schema via `get_file_schema()` and transforms it into JSON array:
   ```json
   [
     {"name": "facility_id", "data_type": "INTEGER"},
     {"name": "facility_name", "data_type": "VARCHAR"},
     {"name": "dhis2_uid", "data_type": "VARCHAR"},
     {"name": "state", "data_type": "VARCHAR"},
     {"name": "lga", "data_type": "VARCHAR"}
   ]
   ```
5. Upserts `OrganisationMapping` record in PostgreSQL.

### 5.2.3 Cross-Source Organizational Unit Matching Mechanics
When external data is synchronized (via DHIS2 sync or file datasource upload), DuckDB performs in-memory joining against the Master Facility List Parquet:
```sql
CREATE TABLE joined_data AS
SELECT d.*, m."{mapping.master_facility_columns}" as "organisation_id"
FROM dhis_data d
LEFT JOIN mapping_file m
ON d.organisation_unit_id = m."{mapping_org_column}";
```

#### The N+1 Resolution Bottleneck (`get_organisation_unit_id`)
After DuckDB performs the join, the mapped code is converted to an internal `OrganisationUnit.id` via pandas `.apply()`:
```python
# backend/app/modules/data_source/utils.py:136-153
def get_organisation_unit_id(value) -> Optional[int]:
    if value is None:
        return None
    from .models import OrganisationUnit
    org_unit = db.session.query(OrganisationUnit).filter_by(organisation_unit_code=value).first()
    return org_unit.id if org_unit else None
```
**Performance Defect:** For an ingestion payload of 50,000 rows, this code fires **50,000 distinct SQL queries** sequentially over the database connection. This causes extreme network latency, connection pool starvation, and request timeouts.

---

## 5.3 Harmonized Tabular Ingestion & Unpivot ETL Pipeline (`FileDatasourceAPI`)

### 5.3.1 Wide-to-Long Harmonization Architecture (`POST /api/v1/file-datasource`)
Health indicators collected from flat spreadsheets (e.g. routine monthly facility reporting templates) arrive in **wide format**, where each column represents a distinct clinical indicator or commodity:

| facility_code | month | malaria_cases | tb_screened | antenatal_visits |
| :--- | :--- | :--- | :--- | :--- |
| FAC-001 | 2025-01 | 42 | 12 | 85 |
| FAC-002 | 2025-01 | 18 | 5 | 34 |

The `FileDatasourceAPI` in `backend/app/modules/data_source/views.py:253-439` unpivots, harmonizes, and ingests these wide files into the unified long-format `DataValue` table:

```
+---------------------------------------------------------------------------------------------------+
|                        FileDatasourceAPI Wide-to-Long Harmonization Pipeline                       |
+---------------------------------------------------------------------------------------------------+
  Excel / CSV Upload
         |
         v
  convert_file_to_parquet() ---------------------> staged.parquet
         |
         v
  DuckDB in-memory registration -----------------> CREATE TABLE uploaded_file
         |
         v
  Clean whitespace from column names ------------> ALTER TABLE ... RENAME COLUMN
         |
         v
  LEFT JOIN with Master Facility List Parquet ---> CREATE TABLE joined_data
         |
         v
  Dynamic DataElement Provisioning --------------> Auto-insert missing DataElement into PostgreSQL
         |
         v
  DuckDB Dynamic UNPIVOT ------------------------> CREATE TABLE unpivoted_data
         |                                         UNPIVOT (value FOR data_element_id IN (...))
         v
  JOIN with PostgreSQL DataElement table --------> Resolve data_element_id by element name
         |
         v
  Python Normalization (.apply()) ---------------> parse_date(period) -> report_date
         |                                         get_organisation_unit_id() -> unit_id (N+1 query)
         v
  Bulk Insert into PostgreSQL -------------------> db.session.add(DataValue) & db.session.commit()
+---------------------------------------------------------------------------------------------------+
```

### 5.3.2 Step-by-Step Execution Trace

#### Step 1: Ingestion & Column Name Sanitization
The endpoint parses multipart payload `file` and `json` (containing `org_mapping_id`, `data_file_org_column`, `mapping_org_column`, `master_facility_id_column`, `period_column`, and `mappings`). It converts the file to Parquet, mounts it in DuckDB, and strips leading/trailing whitespace from column names:
```python
columns = con.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'uploaded_file'").fetchall()
for (column_name,) in columns:
    cleaned_name = column_name.strip()
    if cleaned_name != column_name:
        con.execute(f'ALTER TABLE uploaded_file RENAME COLUMN "{column_name}" TO "{cleaned_name}"')
```

#### Step 2: Auto-Provisioning Missing Data Elements
For every mapped metric column, it verifies whether a corresponding `DataElement` exists in PostgreSQL. If missing, it automatically creates one:
```python
for mapping in value_col_mappings:
    source_column_name = mapping.get("source_column_name")
    existing_data_element = DataElement.query.filter_by(name=source_column_name).first()
    if existing_data_element:
        mapping["data_element"] = existing_data_element.id
    else:
        new_data_element = DataElement(name=source_column_name, period_type_id=3)
        db.session.add(new_data_element)
        db.session.commit()
        mapping["data_element"] = new_data_element.id
```

#### Step 3: Dynamic DuckDB UNPIVOT SQL Generation
The service projects only the mapped value columns, the period column, and the joined facility column into `filtered_uploaded_file`, and executes a native DuckDB `UNPIVOT`:
```sql
CREATE TABLE unpivoted_data AS
SELECT
    data_element_id,
    value,
    "{period_col}" AS period,
    "{organisation_col}" AS organisation_unit_code
FROM filtered_uploaded_file
UNPIVOT (value FOR data_element_id IN ("malaria_cases", "tb_screened", "antenatal_visits"));
```

#### Step 4: Element Resolution & Relational Insertion
The unpivoted data is joined against `data_elements` in DuckDB to resolve the numeric `data_element_id`:
```sql
CREATE TABLE final_data AS
SELECT d.id as data_element_id, u.value, u.period, u.organisation_unit_code
FROM unpivoted_data u
JOIN data_elements d
ON u.data_element_id = d.name;
```
Finally, `report_date` is parsed via `get_period_start()` and `organisation_unit_id` is resolved via `get_organisation_unit_id()`. Rows with unmatched facilities are filtered out, and the resulting records are committed to `data_value`.

### 5.3.3 Consolidated Analytics Mart Generation (`DataSetCreator` & `run_analytics_table`)
Once raw data values are stored, USHDRAT provides a multidimensional transformation engine to aggregate, pivot, compute indicator formulas, and attach administrative hierarchies. This is implemented in two locations:
1. **Interactive Endpoint (`DataSetCreator.post()` in `modules/data_source/views.py:488-748`):** Direct HTTP trigger.
2. **Background Scheduler Task (`run_analytics_table` in `scheduler/task.py:22-215`):** Asynchronous cron/job trigger.

Both implementations execute an identical 6-step analytical pipeline in an in-memory DuckDB instance:

```sql
-- Step 1: Attach PostgreSQL database directly inside DuckDB
INSTALL postgres; LOAD postgres;
ATTACH '<SQLALCHEMY_DATABASE_URI>' AS postgres_db (TYPE POSTGRES, READ_ONLY);

-- Step 2: Create long-format table normalized by period type
CREATE OR REPLACE TABLE data_long AS
SELECT
    ou.id AS organisation_unit_id,
    dv.data_element_id,
    de.name AS data_element,
    CASE de.period_type_id
        WHEN 1 THEN strftime(dv.report_date, '%Y-%m-%d')
        WHEN 2 THEN 'W' || lpad(weekofyear(dv.report_date)::VARCHAR, 2, '0') || ' ' || isoyear(dv.report_date)
        WHEN 3 THEN strftime(dv.report_date, '%b %Y')
        WHEN 4 THEN 'Q' || quarter(dv.report_date) || ' ' || year(dv.report_date)
        WHEN 5 THEN year(dv.report_date)::VARCHAR
        WHEN 6 THEN 'H' || (CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 2 END) || ' ' || year(dv.report_date)
    END AS period,
    CASE de.period_type_id
        WHEN 1 THEN CAST(dv.report_date AS DATE)
        WHEN 2 THEN CAST(date_trunc('week', dv.report_date) AS DATE)
        WHEN 3 THEN CAST(date_trunc('month', dv.report_date) AS DATE)
        WHEN 4 THEN CAST(date_trunc('quarter', dv.report_date) AS DATE)
        WHEN 5 THEN CAST(date_trunc('year', dv.report_date) AS DATE)
        WHEN 6 THEN make_date(year(dv.report_date), CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 7 END, 1)
    END AS period_start,
    CASE de.period_type_id
        WHEN 1 THEN CAST(dv.report_date AS DATE)
        WHEN 2 THEN CAST(date_trunc('week', dv.report_date) AS DATE) + INTERVAL 6 DAY
        WHEN 3 THEN CAST(date_trunc('month', dv.report_date) + INTERVAL 1 MONTH - INTERVAL 1 DAY AS DATE)
        WHEN 4 THEN CAST(date_trunc('quarter', dv.report_date) + INTERVAL 3 MONTH - INTERVAL 1 DAY AS DATE)
        WHEN 5 THEN CAST(date_trunc('year', dv.report_date) + INTERVAL 1 YEAR - INTERVAL 1 DAY AS DATE)
        WHEN 6 THEN CAST(make_date(year(dv.report_date), CASE WHEN month(dv.report_date) <= 6 THEN 1 ELSE 7 END, 1) + INTERVAL 6 MONTH - INTERVAL 1 DAY AS DATE)
    END AS period_end,
    TRY_CAST(dv.value AS DOUBLE) AS value
FROM postgres_db.data_value dv
JOIN postgres_db.data_element de ON de.id = dv.data_element_id
JOIN postgres_db.organisation_unit ou ON ou.id = dv.organisation_unit_id;

-- Step 3: Pivot metrics wide by data element
CREATE OR REPLACE TABLE data_pivot AS
PIVOT data_long ON data_element USING sum(value)
GROUP BY organisation_unit_id, period, period_start, period_end;

-- Step 4: Unpack and calculate dynamic clinical indicators
CREATE OR REPLACE TABLE indicator_components AS
SELECT i.id AS indicator_id, 'numerator' AS part, b->>'value' AS data_element_id
FROM postgres_db.indicator i, UNNEST(from_json(CAST(i.numerator AS VARCHAR), '["JSON"]')) AS t(b)
WHERE b->>'type' = 'element'
UNION ALL
SELECT i.id, 'denominator', b->>'value'
FROM postgres_db.indicator i, UNNEST(from_json(CAST(i.denominator AS VARCHAR), '["JSON"]')) AS t(b)
WHERE b->>'type' = 'element';

CREATE OR REPLACE TABLE indicator_values AS
WITH parts AS (
    SELECT c.indicator_id, d.organisation_unit_id, d.period, d.period_start, d.period_end,
           sum(d.value) FILTER (WHERE c.part = 'numerator') AS numerator,
           sum(d.value) FILTER (WHERE c.part = 'denominator') AS denominator
    FROM indicator_components c
    JOIN data_long d ON CAST(d.data_element_id AS VARCHAR) = c.data_element_id
    GROUP BY ALL
)
SELECT i.name AS indicator, p.organisation_unit_id, p.period, p.period_start, p.period_end,
       p.numerator, p.denominator,
       CASE WHEN p.denominator > 0 THEN p.numerator / p.denominator * i.factor END AS value
FROM parts p
JOIN postgres_db.indicator i ON i.id = p.indicator_id
WHERE i.status = 'Active';

-- Step 5: Join pivoted indicators back to base pivot
CREATE OR REPLACE TABLE data_pivot_with_indicators AS
WITH ind AS (
    PIVOT (
        SELECT organisation_unit_id, period, period_start, period_end, indicator, value
        FROM indicator_values
    ) ON indicator USING max(value)
    GROUP BY organisation_unit_id, period, period_start, period_end
)
SELECT * FROM data_pivot FULL JOIN ind USING (organisation_unit_id, period, period_start, period_end);

-- Step 6: Rollup administrative hierarchy and save data_full.parquet
CREATE OR REPLACE VIEW facility_hierarchy AS
SELECT f.id AS facility_id, f.name AS facility_name, w.name AS Ward, l.name AS LGA, s.name AS State
FROM postgres_db.organisation_unit f
JOIN postgres_db.organisation_unit_level fl ON fl.id = f.level_id AND fl.name = 'Facility'
LEFT JOIN postgres_db.organisation_unit w ON w.id = f.parent_id
LEFT JOIN postgres_db.organisation_unit l ON l.id = w.parent_id
LEFT JOIN postgres_db.organisation_unit s ON s.id = l.parent_id;

SELECT h.facility_id, h.facility_name, h.Ward, h.LGA, h.State, p.* EXCLUDE (organisation_unit_id)
FROM data_pivot_with_indicators p
JOIN facility_hierarchy h ON h.facility_id = p.organisation_unit_id;
```

**Mart Output:** The resulting dataset is written to `data_full.parquet` in `Config.PARQUET_PATH`. In `DataSetCreator.post()`, it also registers or updates a dataset named `"Full Analytics Dataset"`, hardcoding `data_source_type_id = 34`, creates a `DatasetFiles` version, and registers all column expressions in `Columns`.

---

## 5.4 DHIS2 API Integration & Background Synchronization Architecture

### 5.4.1 Architectural Overview & Dual Implementation Problem
USHDRAT connects to District Health Information Software 2 (DHIS2) instances to extract aggregated health statistics, map them against national facility registries, and ingest them into the common analytics mart. 
However, an audit of the codebase reveals **two diverging implementations**:
1. **The Active Production Implementation:**
   - Entry point: `DHISResource.post` in `backend/app/modules/dhis/views.py`.
   - Ingestion worker: `sync_dhis2_data('connection_id')` registered in `backend/app/scheduler/task.py:218`.
   - Execution mechanism: In-process APScheduler background scheduler (`scheduler_service`).
2. **The Abandoned / Broken Celery Implementation:**
   - File: `backend/app/modules/dhis/tasks.py`.
   - Line 17 contains commented-out decorator `# @celery.task(name="dhis.fetch_dataframe")`.
   - Line 175 references `current_user.id` which raises exceptions when invoked without Flask request context.
   - Line 212 stores a non-serializable Pandas Series in `log_summary`.
   - This file represents abandoned dead code that diverges from `scheduler/task.py`.

```
+---------------------------------------------------------------------------------------------------+
|                         DHIS2 Synchronization & Chained Ingestion Engine                          |
+---------------------------------------------------------------------------------------------------+
  Angular UI                   Flask API (/api/v1/dhis)                    APScheduler Worker
  [DHIS2 Sync]                 [DHISResource.post]                         [sync_dhis2_data]
       |                                |                                           |
       |-- POST (type='login') -------->|-- HTTP BasicAuth /api/me ---------------->| (DHIS2 API)
       |<-- { org_units, data_sets } ---|<-- User profile & auth OK ----------------|
       |                                |                                           |
       |-- POST (type='sync_now') ----->|                                           |
       |   (connection_id: 42)          |-- scheduler_service.create_job() -------->|
       |<-- { message: "Sync started" } |   (run_date: now + 5s)                    |
                                                                                    |-- HTTP GET /api/analytics.json
                                                                                    |-- convert_dhis2_to_dataframe()
                                                                                    |-- DuckDB in-memory register
                                                                                    |-- DuckDB LEFT JOIN mapping parquet
                                                                                    |-- Upsert missing DataElement
                                                                                    |-- Resolve report_date & unit_id
                                                                                    |-- Bulk upsert into DataValue
                                                                                    |-- ConnectionLog updated (COMPLETED)
                                                                                    |
                                                                                    |-- Chained Job Trigger:
                                                                                        scheduler.create_job(
                                                                                          task_name="run_analytics_table",
                                                                                          run_date=now + 60s
                                                                                        )
                                                                                        |
                                                                                        v
                                                                                    Regenerates data_full.parquet
+---------------------------------------------------------------------------------------------------+
```

### 5.4.2 Ingestion Handler Modes (`DHISResource.post` in `modules/dhis/views.py`)
`DHISResource` processes three operation types via `type_of_process`:
1. `login`: Tests credentials against remote DHIS2 endpoint `GET {base_url}/api/me`, `/api/dataSets`, `/api/dataElements`, and `/api/indicators`. Returns structure payload to client.
2. `fetch_data_structure`: Upserts `Connection` record, initializes `extras` (`dx`, `ou`, `start_date`, `period_type`, `mapping_org_column`), and schedules job:
   ```python
   scheduler_service.create_job(
       name=f"Sync DHIS2 Data [{connection.id}]",
       task_name="sync_dhis2_data('connection_id')",
       trigger_type="date",
       schedule_config={"run_date": (datetime.now(timezone.utc) + timedelta(seconds=60)).isoformat()},
       arguments={"connection_id": connection.id}
   )
   ```
3. `sync_now`: Triggers immediate background sync by creating an APScheduler date trigger job scheduled 5 seconds in the future.

### 5.4.3 Background ETL Extraction & Upsert Flow (`scheduler/task.py:218-481`)
When `sync_dhis2_data('connection_id')` is invoked by APScheduler:
1. **Connection & Log Initialization:** Loads `Connection` record. Creates `ConnectionLog` record with `message_type="STARTED"`.
2. **Date & Period Calculation:**
   - Reads `start_date` and `period_type` from `connection.extras`.
   - Generates period codes via `get_dhis2_periods_range(start_date, end_date, period_type)`.
   - **Critical Period Loop Defect:** In `backend/app/services/dhis_data_service.py:98`, weekly period calculation contains:
     ```python
     if to_dhis2_period(current, 'weekly') == periods[-1]:
     ```
     `to_dhis2_period()` expects an integer `period_type` (2 for weekly). Passing the string `'weekly'` immediately raises `ValueError: Unsupported period type: weekly`. If a weekly date range crosses a period boundary, the sync task crashes!
3. **Analytics API Call:** Issues HTTP GET to remote DHIS2 `/api/analytics.json` with dimensions `dx`, `ou`, and `pe`, using HTTP Basic Authentication (`connection.username`, `connection.password`) with timeout `(10, 120)`.
4. **Dataframe Ingestion:** Converts response via `convert_dhis2_to_dataframe()` (`dhis_data_service.py:158-204`), mapping metadata IDs from `metaData.items`.
5. **Mapping Join in DuckDB:** Mounts dataframe in memory and joins against `mapping_file.parquet` matching `d.organisation_unit_id = m.{mapping_org_column}`.
6. **Data Element Synchronization:** Iterates distinct `(data, data_id)` pairs. If missing from `DataElement` table, inserts them into PostgreSQL with `commit()`.
7. **Period Normalization & Facility Resolution:**
   - Maps `Period` to `report_date` via `get_period_start()`.
   - Maps `organisation_id` to `org_unit_id` via `get_organisation_unit_id()` (N+1 query bottleneck).
   - Rows with unmatched `org_unit_id` or `data_element_id` are purged and logged.
8. **DataValue Upsert:** Checks existing records matching `(data_element_id, organisation_unit_id, report_date)`:
   - If not found: adds new `DataValue(..., created_by=actor_id)`.
   - If found: updates `existing_data_value.value = data_value.value`, `updated_at`, and `updated_by`.
   - Commits batch to database.
9. **Chained Analytics Refresh:** Upon successful ingestion, the task updates `connection.last_synced_at`, marks `ConnectionLog` as `COMPLETED`, and automatically schedules `run_analytics_table` 60 seconds later to regenerate `data_full.parquet`.
10. **Failure Handling:** Catches all exceptions, updates `ConnectionLog` to `FAILED`, and inserts error payload into `ConnectionLogFailed`.

### 5.4.4 Dataset Creation via DHIS2 (`/hub_api/post_dhis`)
Handled by `HubApiResource.create_dataset_from_dhis()` in `backend/app/views/hub_api.py:340-490`:
- Uses `DHISDataProcessorInMemoryDuckDB.process_data_batches_by_dates()` (`app/modules/dhis/utils/dhis_etl_data_processor.py`) to query remote DHIS2 and stream batches into Parquet via `COPY to_append TO path (FORMAT PARQUET, APPEND TRUE)`.
- **Attribute Typo Bug:** Line 440 sets `dataset.extra = extra`. The SQLAlchemy model defines `extras = db.Column(db.JSON)`. The extra configuration is lost or ignored.
- **Hardcoded Lookup Crash:** Line 469 executes `app_lookup = AppLookup.query.filter_by(id=34).first()` and hardcodes `dataset.data_source_type_id = 35`.
- **Missing Elasticsearch Crash:** Line 471 calls `add_document(DATASET_INDEX, ...)` which throws `AttributeError: module 'app.extensions' has no attribute 'es'`, aborting and rolling back the dataset creation.

---

## 5.5 Verified Defects & Crash Paths in External Integrations & ETL

| Defect # | Category | Affected File & Lines | Defect Mechanism | Severity |
| :---: | :--- | :--- | :--- | :---: |
| **D26** | Syntax Error (`ISSUE-07`) | `backend/app/views/connection.py:50`<br>`backend/app/utils/database_utils.py:15` | `elif connection.db_type in 6:` raises `TypeError: argument of type 'int' is not iterable`. Testing or introspecting MSSQL crashes immediately. | **Critical** |
| **D27** | Undefined Variable Crash (`ISSUE-08`) | `backend/app/views/connection.py:89-96` | `ConnectionResource.delete()` declares `global connections` (undefined in module), raising `NameError: name 'connections' is not defined`. Live connection deletion fails. | **High** |
| **D28** | SQL Injection Risk | `backend/app/utils/database_utils.py:170` | `convert_table_data_to_parquet()` formats `SELECT * FROM {table_name}` directly without sanitizing or quoting `table_name`. | **High** |
| **D29** | OOM Memory Exhaustion | `backend/app/utils/database_utils.py:171` | `pd.read_sql()` pulls entire remote database tables into RAM at once instead of chunking, causing worker OOM crashes on large tables. | **High** |
| **D30** | Database Import Transaction Rollback | `backend/app/views/hub_api.py:323, 335-338` | `create_dataset_from_db()` calls `add_document()` which accesses non-existent `extensions.es`. Crashes with `AttributeError` and executes `db.session.rollback()`. | **Critical** |
| **D31** | DHIS2 Dataset Creation Crash | `backend/app/views/hub_api.py:471, 498-502` | `create_dataset_from_dhis()` calls `add_document()` which accesses non-existent `extensions.es`. Crashes with `AttributeError` and executes `db.session.rollback()`. | **Critical** |
| **D32** | Model Attribute Typo | `backend/app/views/hub_api.py:440` | `create_dataset_from_dhis()` sets `dataset.extra = extra` instead of `dataset.extras`. Configuration dictionary is lost. | **Medium** |
| **D33** | DHIS2 Weekly Period Calculation Crash | `backend/app/services/dhis_data_service.py:98` | Calls `to_dhis2_period(current, 'weekly')` with string `'weekly'` instead of integer `2`, raising `ValueError: Unsupported period type: weekly`. | **High** |
| **D34** | N+1 Query Performance Collapse | `backend/app/modules/data_source/utils.py:151`<br>`backend/app/scheduler/task.py:355` | `final_data_df["org_unit_id"].apply(get_organisation_unit_id)` issues an individual SQL SELECT query per row in pandas, causing severe timeouts on large datasets. | **High** |
| **D35** | Abandoned Celery Task Crash | `backend/app/modules/dhis/tasks.py:17, 175, 212` | Commented out `@celery.task` decorator; references `current_user.id` outside request context; serializes raw pandas boolean Series in `log_summary`. | **Medium** |
| **D36** | Stubbed Method in ETL Processor | `backend/app/modules/dhis/utils/dhis_etl_data_processor.py:51-53` | `DHISETLDataProcessor.process_minimal()` has `if 1==1: return pd.DataFrame()`, stubbing out the entire method and returning empty data. | **Medium** |
| **D37** | Plaintext Password URI Formatting | `backend/app/views/connection.py:75-81` | Connection URLs are formatted without URL-encoding usernames or passwords, breaking connections when passwords contain `@`, `:`, `/`, or `?`. | **Medium** |
| **D38** | Hardcoded Magic IDs in Analytics Mart | `backend/app/modules/data_source/views.py:702`<br>`backend/app/views/hub_api.py:439, 469` | Hardcodes `data_source_type_id = 34` / `35` and `AppLookup.id = 34`. Fails with foreign key or null dereference errors if reference seeds do not match exact IDs. | **Medium** |


---

# Section 6: Analytical Engine, Visualization & Facility Mart Baseline

## 6.1 Dynamic Chart Studio & Query Execution Architecture

### 6.1.1 Architectural Overview & REST Entry Points
USHDRAT provides an interactive visualization engine allowing users to build and preview dynamic charts from local Parquet datasets. This system is exposed through several dedicated REST endpoints:
1. **Interactive Query Engine (`ChartDataResource` in `backend/app/modules/visualize/views/core.py:25-147`):**
   - `POST /api/v1/chart-data`: Accepts JSON configuration (`dataset_id`, `version`, `columns`, `metrics`, `filters`), compiles a DuckDB query via `sqlglot`, executes the query against the target Parquet file, and returns formatted chart series and labels.
   - `GET /api/v1/chart-data`: Retrieves distinct column values for populating dropdown filters via `get_unique_values_from_parquet()` (cached for 180 seconds via Flask-Caching).
2. **Saved Chart Catalog (`ChartResource(BaseResource)` in `backend/app/modules/visualize/views/core.py:158-248`):**
   - `GET /api/v1/charts`: Lists saved charts with pagination, search, and filtering.
   - `GET /api/v1/charts/<id>`: Retrieves a saved chart by ID.
   - `POST /api/v1/charts`: Creates or updates a chart configuration with multipart form-data (`chart` JSON string and optional `file` thumbnail image).
   - `PUT /api/v1/charts/<id>`: Updates an existing chart configuration.
   - `DELETE /api/v1/charts/<id>`: Deletes a chart.
   - `GET /charts/thumbnail/<filename>`: Serves chart thumbnail preview images from `Config.CHART_THUMBNAIL_PATH`.
3. **Frontend Client Drivers:**
   - `AnalyticsApiService.queryChartData()` and `AnalyticsApiService.getUniqueValues()` in `frontend-angular/src/app/core/services/analytics-api-service/analytics-api.service.ts`.
   - `ChartStudioComponent` in `frontend-angular/src/app/features/analytics/chart-studio/chart-studio.component.ts`.
   - Chart rendering mapper: `mapChartDataToEChartsOption()` in `frontend-angular/src/app/shared/echarts-mapper/echarts-mapper.util.ts`.

```
+---------------------------------------------------------------------------------------------------+
|                        Dynamic Chart Studio & Query Execution Pipeline                            |
+---------------------------------------------------------------------------------------------------+
  Angular UI                     Flask API (/api/v1/chart-data)                  DuckDB Engine
  [ChartStudioComponent]         [ChartDataResource.post]                       [read_parquet]
          |                                 |                                           |
          |-- POST /api/v1/chart-data ----->|                                           |
          |   { dataset_id, columns,        |-- Load Dataset & DatasetFiles             |
          |     metrics, filters }          |-- build_chart_query(chart_data, path) --->|
          |                                 |   (Compiles SQL via sqlglot)              |
          |                                 |                                           |
          |                                 |-- query_data(sql) ----------------------->|
          |                                 |                                           |-- Executes on Parquet
          |                                 |<-- Polars / PyArrow DataFrame ------------|<-- Aggregated recordset
          |                                 |                                           |
          |                                 |-- Extract result['labels']                |
          |                                 |-- Extract result['data']                  |
          |                                 |-- Map col['type'] = metric['chart_type']  |
          |                                 |   (CRASH: IndexError if metrics is empty) |
          |<-- HTTP 200 { labels, data } ---|                                           |
          |                                                                             |
          |-- ECharts Mapping --------------> Renders Bar / Line / Area / Pie / Scatter
+---------------------------------------------------------------------------------------------------+
```

### 6.1.2 Dynamic SQL Compilation via `sqlglot` (`build_chart_query`)
Query compilation is decoupled from string concatenation by using `sqlglot` Abstract Syntax Trees (AST) in `backend/app/utils/dataset_utils.py:496-541`:

```python
from sqlglot import exp

FILTER_OPS = {
    "=": exp.EQ,
    "!=": exp.NEQ,
    "<>": exp.NEQ,
    ">": exp.GT,
    ">=": exp.GTE,
    "<": exp.LT,
    "<=": exp.LTE,
}

def build_chart_query(chart_data, parquet_file: str) -> str:
    # 1. Source: FROM read_parquet('...')
    source = exp.Table(
        this=exp.Anonymous(
            this="read_parquet",
            expressions=[exp.Literal.string(parquet_file)],
        )
    )
    query = exp.select().from_(source)

    # 2. Dimensions (SELECT + GROUP BY)
    if chart_data.columns:
        cols = [exp.column(col) for col in chart_data.columns]
        query = query.select(*cols).group_by(*cols)

    # 3. Metrics (Aggregations)
    if chart_data.metrics:
        for metric in chart_data.metrics:
            query = query.select(
                exp.func(metric["aggregation"], exp.column(metric["value"]))
                .as_(metric["name"], quoted=True)
            )
    else:
        query = query.select(exp.Count(this=exp.Star()).as_("COUNT(*)", quoted=True))

    # 4. Filters (combined with AND)
    for f in chart_data.filters or []:
        op_cls = FILTER_OPS.get(f["operator"])
        if op_cls is None:
            raise ValueError(f"Unsupported operator: {f['operator']}")
        query = query.where(op_cls(this=exp.column(f["column"]), expression=exp.convert(f["value"])))

    # 5. Emit DuckDB SQL dialect
    return query.sql(dialect="duckdb")
```

#### Supported Capabilities & Constraints
1. **Aggregations:** Standard SQL functions (`sum`, `avg`, `min`, `max`, `count`) are generated via `exp.func(metric["aggregation"], exp.column(metric["value"]))`.
2. **Filter Operators:** Strictly validated against whitelist `FILTER_OPS` (`=`, `!=`, `<>`, `>`, `>=`, `<`, `<=`). Operands are converted using `exp.convert(f["value"])` preventing SQL injection. Unsupported operators raise `ValueError`.
3. **Implicit Conjunction:** Multiple filter predicates are conjoined exclusively using `AND`. Disjunction (`OR`) or nested condition trees are not supported.
4. **Dialect Target:** Emits native DuckDB SQL syntax (`read_parquet` table function, quoted identifiers).

### 6.1.3 Response Transformation & Verified Crash Paths in `ChartDataResource.post`
After DuckDB executes the query via `query_data(query)`, `ChartDataResource.post()` transforms the tabular DataFrame into chart series:
1. `result['labels']`: Projected dimension arrays:
   ```python
   result['labels'] = [{"column_name": col, "values": df[col].to_list()} for col in chart_data.columns]
   ```
2. `col_data`: Numeric series values for metrics:
   ```python
   col_data = [{"column_name": col, "values": df[col].to_list()} for col in df.columns if col not in chart_data.columns]
   ```
3. **Fatal IndexError Defect (Lines 87–89):**
   ```python
   for i, col in enumerate(col_data):
       col['type'] = chart_data.metrics[i]['chart_type']
   ```
   - When the user queries without specifying explicit metrics (e.g., exploring record counts across dimensions), `build_chart_query()` automatically falls back to `COUNT(*)` as a metric column.
   - However, `chart_data.metrics` is an empty list (`[]`).
   - `col_data` contains 1 column (`COUNT(*)`), but `chart_data.metrics` has length 0.
   - Evaluating `chart_data.metrics[0]` immediately raises `IndexError: list index out of range`, aborting the request with an unhandled HTTP 500 error!
   - Similarly, if `metrics` is `None`, it raises `TypeError: 'NoneType' object is not subscriptable`.
   - If any metric object in `chart_data.metrics` omits the `'chart_type'` property, it raises `KeyError: 'chart_type'`.

### 6.1.4 Chart Persistence Mechanics (`ChartResource.post`)
In `backend/app/modules/visualize/views/core.py:174-248`:
- Accepts multipart form data with a `chart` JSON string and optional `file` binary thumbnail.
- Cleans client-sent relational and metadata keys:
  ```python
  data.pop("dataset", None)
  data.pop("created_by_user", None)
  data.pop("updated_by_user", None)
  ```
- Assigns ownership: `chart.created_by = current_user.id`.
- Upserts chart: If `chart.id` exists, it updates `name`, `dataset_id`, `dimensions`, `metrics`, `filters`, `options`, `chart_type`, `uid`, `is_public`, `data`, and `updated_by`. Otherwise, generates a new `uid = str(uuid.uuid4())` and commits.
- Saves thumbnail to `f"{Config.CHART_THUMBNAIL_PATH}/{chart.uid}.{ext}"` and sets `chart.file_path`.

---

## 6.2 Dashboard Composition & Metadata

### 6.2.1 Data Model & Persistence Structure
Dashboards aggregate multiple saved charts into a configurable grid layout. Modeled in `backend/app/modules/visualize/models.py:81-102`:
- `Dashboard`:
  - `id`: Integer (PK)
  - `title`: String(255) (nullable=False)
  - `uid`: String (unique=True, default=UUIDv4)
  - `charts`: JSONB (nullable=False, default=[]) — Stores an array of serialized `SavedChart` objects.
  - `extra`: JSONB (nullable=True) — Stores arbitrary layout metadata, including `colSpans` (mapping chart IDs to grid column spans e.g. `{"42": 2, "43": 1}`) and dashboard descriptions.
  - `created_by` & `updated_by`: Integer (FK to `user.id`).
  - `created_at` & `updated_at`: DateTime (UTC).

### 6.2.2 Dashboard REST API Operations (`DashboardResource`)
Managed by `DashboardResource(BaseResource)` in `backend/app/modules/visualize/views/core.py:252-313`:
- `POST /api/v1/dashboards`: Creates a new dashboard from multipart form data (`dashboard` JSON string and optional `file` thumbnail).
- `PUT /api/v1/dashboards/<id>`: Updates existing dashboard attributes:
  ```python
  dashboard.title = data.get('title', dashboard.title)
  dashboard.charts = data.get('charts', dashboard.charts)
  dashboard.updated_at = datetime.now(timezone.utc)
  dashboard.updated_by = current_user.id
  dashboard.extra = data.get('extra', dashboard.extra)
  ```

#### Identified Defects in Dashboard Management
1. **Commented-Out Thumbnail Persistence:** In `DashboardResource.post()` line 281:
   ```python
   # dashboard.file_path = file_path
   ```
   The `Dashboard` model in `models.py` has **no `file_path` column**. The uploaded thumbnail is saved to disk at `Config.DASHBOARD_THUMBNAIL_PATH/{dashboard.uid}.{ext}`, but no record of the filename or extension is persisted in the database.
2. **Missing Input Validation (HTTP 500):** If `request.form.get('dashboard')` contains invalid JSON, `json.loads(data)` throws an unhandled `json.JSONDecodeError`, returning an internal server error rather than HTTP 400.
3. **Unchecked Authentication:** If `current_user` is anonymous, `dashboard.created_by = current_user.id` crashes with `AttributeError`.

---

## 6.3 Arithmetic Health Indicators & Formula Translation

### 6.3.1 Relational Indicator Model & Tokenized Expressions
Clinical health indicators (such as immunization rates, TB cure rates, or maternal mortality ratios) are represented in `backend/app/modules/data_source/models.py:219-257` (`Indicator`):
- `id`: Integer (PK)
- `name`: Text (e.g. `"BCG Immunization Coverage Rate"`)
- `code`: Text (e.g. `"IND_BCG_COV"`)
- `factor`: Float (e.g. `100.0` for percentages, `1000.0` or `100000.0` for population ratios)
- `numerator`: JSON (Tokenized array of formula blocks)
- `denominator`: JSON (Tokenized array of formula blocks)
- `thresholds`: JSON (Target threshold boundaries)
- `status`: Text (`"Active"` or `"Inactive"`)

#### Tokenized Formula Block Structure
The frontend DAG/formula builder formats `numerator` and `denominator` as an array of AST tokens:
```json
[
  {"type": "element", "value": "14", "label": "BCG Doses Administered"},
  {"type": "operator", "value": "+", "label": "+"},
  {"type": "element", "value": "15", "label": "BCG Outreach Doses"}
]
```

### 6.3.2 Formula Translation via `blocks_to_sql` (`backend/app/modules/data_source/utils.py:158-200`)
```python
ALLOWED_OPERATORS = {"+", "-", "*", "/", "(", ")"}

def blocks_to_sql(blocks):
    parts = []
    for b in blocks:
        btype, val, label = b.get("type"), str(b.get("value", "")).strip(), b.get("label")
        if btype == "element":
            parts.append(f"'{label}'")
        elif btype == "operator":
            if val not in ALLOWED_OPERATORS:
                raise ValueError(f"Unsupported operator: {val!r}")
            parts.append(val)
        elif btype in ("number", "constant"):
            parts.append(str(float(val)).rstrip("0").rstrip("."))
        else:
            raise ValueError(f"Unknown block type: {btype!r}")
    return " ".join(parts)

def indicator_to_sql(indicator):
    num = blocks_to_sql(indicator.numerator)
    den = blocks_to_sql(indicator.denominator)
    factor = indicator.factor or "1"
    return f'(({num}) / NULLIF(({den}), 0) * {factor}.0)'
```

#### Identified Defect: String Literal Wrapping in `blocks_to_sql`
In line 174, element blocks append `f"'{label}'"` (the human-readable label wrapped in **single quotes**).
In SQL standards and DuckDB, single quotes denote a **text string literal**, not a column identifier.
For example, an indicator formula translates to:
```sql
(('BCG Doses Administered' + 'BCG Outreach') / NULLIF(('Live Births'), 0) * 100.0.0)
```
Evaluating arithmetic addition or division on text string literals causes SQL parser and runtime type errors. Column identifiers must be enclosed in double quotes (e.g. `"BCG Doses Administered"`) or mapped to data element IDs.

### 6.3.3 Mart Engine Formula Divergence
In the Facility Mart generator (`DataSetCreator` and `run_analytics_table`), the backend **completely bypasses `indicator_to_sql()`**.
Instead, DuckDB extracts data elements directly from the JSON blocks:
```sql
CREATE OR REPLACE TABLE indicator_components AS
    SELECT i.id AS indicator_id, 'numerator' AS part, b->>'value' AS data_element_id
    FROM postgres_db.indicator i,
        UNNEST(from_json(CAST(i.numerator AS VARCHAR), '["JSON"]')) AS t(b)
    WHERE b->>'type' = 'element'
    UNION ALL
    SELECT i.id, 'denominator', b->>'value'
    FROM postgres_db.indicator i,
        UNNEST(from_json(CAST(i.denominator AS VARCHAR), '["JSON"]')) AS t(b)
    WHERE b->>'type' = 'element';
```
Then calculates indicator values:
```sql
CREATE OR REPLACE TABLE indicator_values AS
WITH parts AS (
    SELECT
        c.indicator_id, d.organisation_unit_id, d.period, d.period_start, d.period_end,
        sum(d.value) FILTER (WHERE c.part = 'numerator')   AS numerator,
        sum(d.value) FILTER (WHERE c.part = 'denominator') AS denominator
    FROM indicator_components c
    JOIN data_long d ON CAST(d.data_element_id AS VARCHAR) = c.data_element_id
    GROUP BY ALL
)
SELECT
    i.name AS indicator, p.organisation_unit_id, p.period, p.period_start, p.period_end,
    p.numerator, p.denominator,
    CASE WHEN p.denominator > 0 THEN p.numerator / p.denominator * i.factor END AS value
FROM parts p
JOIN postgres_db.indicator i ON i.id = p.indicator_id
WHERE i.status = 'Active';
```
**Architectural Consequence:**
The Mart Engine **ignores all arithmetic operators and constants** in `numerator` and `denominator`. It performs a simple sum of all data elements in the numerator and divides by the sum of all data elements in the denominator. Complex formulas involving subtraction (e.g. `Element_A - Element_B`), multiplication, or weighting constants are flattened into plain sums.

---

## 6.4 Facility Analytics Mart Generation Pipeline (`data_full.parquet`)

### 6.4.1 Execution Engine Architecture
The consolidated analytics mart (`data_full.parquet`) flattens millions of normalized EAV rows in `data_value` into a wide, query-ready multidimensional cube. It is executed via:
1. `DataSetCreator.post()` (`POST /api/v1/data-set-creator` in `modules/data_source/views.py:488-748`).
2. Scheduled task `build_full_analytics_dataframe()` (`run_analytics_table` in `scheduler/task.py:22-215`).

```
+---------------------------------------------------------------------------------------------------+
|                        Facility Analytics Mart Transformation Flow                                |
+---------------------------------------------------------------------------------------------------+
  PostgreSQL (data_value, data_element, organisation_unit, indicator)
          |
          |-- ATTACH '<uri>' AS postgres_db (TYPE POSTGRES, READ_ONLY)
          v
  Step 1: In-Memory Normalization (data_long)
          - Evaluates period_type_id (1=Daily, 2=Weekly, 3=Monthly, 4=Quarterly, 5=Yearly, 6=SemiAnnual)
          - Computes standardized period label, period_start date, and period_end date
          v
  Step 2: Metric Pivot (data_pivot)
          - PIVOT data_long ON data_element USING sum(value)
          v
  Step 3: Indicator Unpack & Calculation (indicator_components -> indicator_values)
          - UNNEST(from_json(numerator/denominator)) WHERE type = 'element'
          - Computes (numerator / denominator * factor) for Active indicators
          v
  Step 4: Indicator Pivot & Merge (data_pivot_with_indicators)
          - PIVOT indicator_values ON indicator USING max(value)
          - FULL JOIN data_pivot USING (organisation_unit_id, period, period_start, period_end)
          v
  Step 5: Administrative Hierarchy Rollup (facility_hierarchy)
          - Recursively rolls up Facility -> Ward -> LGA -> State
          - JOIN facility_hierarchy ON facility_id = organisation_unit_id
          v
  Step 6: Materialization & Cataloging
          - df.to_parquet('data_full.parquet')
          - Register Dataset("Full Analytics Dataset") & DatasetFiles(version_code=today)
          - Register all columns in Columns table
+---------------------------------------------------------------------------------------------------+
```

### 6.4.2 Temporal Normalization Rules across Period Types
`data_long` transforms report dates based on `DataElement.period_type_id`:

| Period Type ID | Period Frequency | Period String Output (`period`) | Period Start Date (`period_start`) | Period End Date (`period_end`) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Daily | `strftime(dv.report_date, '%Y-%m-%d')` | `CAST(dv.report_date AS DATE)` | `CAST(dv.report_date AS DATE)` |
| **2** | Weekly | `'W' || lpad(weekofyear(report_date), 2, '0') || ' ' || isoyear(report_date)` | `date_trunc('week', report_date)` | `date_trunc('week', report_date) + INTERVAL 6 DAY` |
| **3** | Monthly | `strftime(dv.report_date, '%b %Y')` | `date_trunc('month', report_date)` | `date_trunc('month', report_date) + INTERVAL 1 MONTH - INTERVAL 1 DAY` |
| **4** | Quarterly | `'Q' || quarter(report_date) || ' ' || year(report_date)` | `date_trunc('quarter', report_date)` | `date_trunc('quarter', report_date) + INTERVAL 3 MONTH - INTERVAL 1 DAY` |
| **5** | Yearly | `year(report_date)::VARCHAR` | `date_trunc('year', report_date)` | `date_trunc('year', report_date) + INTERVAL 1 YEAR - INTERVAL 1 DAY` |
| **6** | Semi-Annual | `'H' || (CASE WHEN month <= 6 THEN 1 ELSE 2 END) || ' ' || year` | `make_date(year, month <= 6 ? 1 : 7, 1)` | `period_start + INTERVAL 6 MONTH - INTERVAL 1 DAY` |

### 6.4.3 Hierarchy Rollup & Parquet Catalog Synchronization
The hierarchy view recursively traverses the self-referencing `organisation_unit` tree:
```sql
CREATE OR REPLACE VIEW facility_hierarchy AS
SELECT
    f.id    AS facility_id,
    f.name  AS facility_name,
    w.name  AS Ward,
    l.name  AS LGA,
    s.name  AS State
FROM postgres_db.organisation_unit f
JOIN postgres_db.organisation_unit_level fl ON fl.id = f.level_id AND fl.name = 'Facility'
LEFT JOIN postgres_db.organisation_unit w ON w.id = f.parent_id
LEFT JOIN postgres_db.organisation_unit l ON l.id = w.parent_id
LEFT JOIN postgres_db.organisation_unit s ON s.id = l.parent_id;
```
The final result projects hierarchy columns first (`facility_id`, `facility_name`, `Ward`, `LGA`, `State`), followed by all pivoted metrics and indicators, writing directly to `data_full.parquet` in `Config.PARQUET_PATH`.

---

## 6.5 APScheduler Background Orchestration & API Controls

### 6.5.1 Architecture & ThreadPool Configuration
USHDRAT utilizes an in-process `BackgroundScheduler` from `APScheduler` configured in `backend/app/scheduler/service.py`:
- **Job Store:** `SQLAlchemyJobStore(url=Config.SQLALCHEMY_DATABASE_URI, tablename="apscheduler_jobs")`. Job execution metadata and trigger definitions are durably stored in PostgreSQL.
- **Worker Pool:** `ThreadPoolExecutor(10)`. Can execute up to 10 background worker threads simultaneously.
- **Job Execution Policy:**
  - `coalesce: True` (merges multiple missed triggers into a single run).
  - `max_instances: 1` (prevents overlapping concurrent runs of the same task).
  - `misfire_grace_time: 60` (allows 60 seconds of grace time before dropping missed executions).

### 6.5.2 Task Registry & Registered Tasks (`backend/app/scheduler/task.py`)
Tasks are discovered and registered via `@task_registry.register(task_name)`:
1. `"run_analytics_table"`: Calls `build_full_analytics_dataframe()`, regenerating `data_full.parquet`. Bootstrapped on service startup as `"Data Refresh [Daily]"` running at 08:00 UTC daily (`cron: hour=8, minute=0`).
2. `"sync_dhis2_data('connection_id')"`: Fetches remote DHIS2 analytics, maps facilities, upserts `data_value`, and automatically schedules `"run_analytics_table"` to execute 60 seconds later.

### 6.5.3 REST API Endpoints (`backend/app/routes/scheduler_routes.py`)
Prefix: `/api/v1/scheduler`
- `GET /tasks`: Returns list of all registered callable task identifiers from `task_registry`.
- `POST /jobs`: Validates and registers a new scheduled job (`name`, `task_name`, `trigger_type`, `schedule_config`, `timezone`, `arguments`).
- `GET /jobs`: Lists all configured jobs, including serialized `next_run_time`.
- `GET /jobs/<int:job_id>/executions`: Retrieves the last 100 execution log records for a job.
- `POST /jobs/<int:job_id>/pause`: Pauses active schedule.
- `POST /jobs/<int:job_id>/resume`: Resumes paused schedule.
- `DELETE /jobs/<int:job_id>`: Removes job from APScheduler memory, persistent job store, and `ScheduledJob` table.

### 6.5.4 Execution Lifecycle & State Tracking (`backend/app/scheduler/executor.py`)
All background tasks execute through `execute_scheduled_task(scheduled_job_id, task_name, arguments)`:
1. Initializes inside Flask application context (`with _flask_app.app_context():`).
2. Creates `JobExecution(scheduled_job_id=job.id, status="running", started_at=now())`.
3. Verifies `job.enabled`: if disabled, updates `status="skipped"`.
4. Executes task callable from `task_registry`.
5. On success: records `status="success"`, stores result JSON, and sets `finished_at`.
6. On error: catches exception, records `status="failed"`, writes exception message to `error_message`, and sets `finished_at`.

---

## 6.6 Verified Defects & Crash Paths in Analytics Layer

| Defect # | Category | Affected File & Lines | Defect Mechanism | Severity |
| :---: | :--- | :--- | :--- | :---: |
| **D39** | Fatal IndexError | `backend/app/modules/visualize/views/core.py:87-89` | `col['type'] = chart_data.metrics[i]['chart_type']` crashes with `IndexError` whenever a chart query is executed with zero explicit metrics (e.g. `COUNT(*)` fallback). | **Critical** |
| **D40** | TypeError / KeyError | `backend/app/modules/visualize/views/core.py:88` | If `chart_data.metrics` is `None` or an element lacks the `'chart_type'` key, throws `TypeError` or `KeyError`, returning an unhandled HTTP 500. | **High** |
| **D41** | Invalid SQL String Literal | `backend/app/modules/data_source/utils.py:174` | `blocks_to_sql()` wraps element labels in single quotes (`'label'`), producing syntactically invalid SQL arithmetic expressions (`'BCG' / 'Pop'`). | **High** |
| **D42** | Mart Engine Formula Flattening | `backend/app/modules/data_source/views.py:612-634`<br>`backend/app/scheduler/task.py:129-159` | DuckDB mart generator ignores arithmetic operators and constants in `Indicator.numerator/denominator`, reducing all indicator formulas to simple element sums. | **High** |
| **D43** | Unpersisted Dashboard Thumbnail | `backend/app/modules/visualize/views/core.py:281`<br>`backend/app/modules/visualize/models.py:81` | `DashboardResource.post()` comments out `dashboard.file_path = file_path`. The `Dashboard` model lacks a `file_path` column; thumbnail links are never stored in PostgreSQL. | **Medium** |
| **D44** | Dashboard Anonymous User Crash | `backend/app/modules/visualize/views/core.py:273, 302` | `dashboard.created_by = current_user.id` crashes with `AttributeError` if the request is executed without an active authenticated session. | **Medium** |
| **D45** | Single AND-Only Filter Constraint | `backend/app/utils/dataset_utils.py:535-539` | `build_chart_query()` only supports consecutive `AND` filter predicates. Complex logical disjunctions (`OR`, parentheses) are not supported. | **Medium** |
| **D46** | In-Memory Dataset Summary Leak | `backend/app/modules/visualize/services/chart_util.py:45-51` | `explain_dataset_summary()` creates a DuckDB connection and loads the entire Parquet file into an in-memory table `t` without closing the connection (`con.close()`), leaking memory over time. | **Medium** |
| **D47** | Chart Studio Metric / Dimension Type Mismatch | `frontend-angular/src/app/shared/echarts-mapper/echarts-mapper.util.ts:25-45`<br>`backend/app/modules/visualize/views/core.py:82-85` | Backend separates labels (`chart_data.columns`) and metric data (`col_data`). If a metric column has the same name as a dimension, it is silently excluded from `col_data`. | **Medium** |


---

# Section 7: Legacy UI Cross-Check & Master Triage Matrix

## 7.1 Legacy React Application Cross-Check

### 7.1.1 Architectural Comparison & Route Alignment
An audit of the legacy React SPA codebase (`frontend/src/`) was conducted to ensure no undocumented backend API endpoints, hidden business workflows, or administrative screens were missed during the migration to Angular 22 (`frontend-angular/`) or during the Phase 1 backend baseline audit.

The legacy React frontend was built with React 18, React Router v6, Redux Toolkit (`frontend/src/store/`), and Axios (`frontend/src/api/http.api.ts`). Its API consumption surface is distributed across:
- `frontend/src/api/` (`auth.api.ts`, `dataset.api.ts`, `category.api.ts`, `tag.api.ts`, `data_type.api.ts`, `dataset_column.api.ts`, `schedulerApi.ts`, `crud.ts`).
- `frontend/src/pages/` (`datasets/`, `visualizations/`, `account/`, `metadata/`, `Workspace.tsx`, `Connections.tsx`).
- `frontend/src/components/` (`ConnectionsModal.tsx`, `DatasetUpload.tsx`, `chart_components/`).

### 7.1.2 Legacy Endpoints vs. Angular 22 Verification
Every API call made by the React client was mapped against the Angular 22 implementation and the Flask backend routes audited in Sections 1–6:

| Subsystem / Feature | Legacy React Call (`frontend/src/`) | Angular 22 Service Call (`frontend-angular/src/`) | Flask Backend Route | Status & Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Authentication** | `auth.api.ts:login()` | `AuthService.login()` | `POST /login` | **Matched.** Both send `{ email, password }`. |
| **Registration** | `auth.api.ts:signUp()` | `AuthService.register()` | `POST /signUp` | **Matched.** Both send `{ firstName, lastName, email, password, organisation }`. |
| **Password Recovery** | `auth.api.ts:forgotPassword()` | `AuthService.forgotPassword()` | `POST /forgot-password` | **Matched.** Both send `{ email }`. |
| **Password Reset** | `auth.api.ts:resetPassword()` | `AuthService.resetPassword()` | `POST /reset-password` | **Matched.** Both send `{ password, confirmPassword, token }`. |
| **Password Change** | `auth.api.ts:setNewPassword()` | `AuthService.changePassword()` | `POST /change-password` | **Matched.** Both send `{ oldPassword, newPassword, confirmPassword }`. |
| **Profile Update** | `auth.api.ts:updateProfile()` | `AuthService.updateProfile()` | `POST /update-profile` | **Matched.** Profile persistence. |
| **Session Logout** | `auth.api.ts:logout()` | `AuthService.logout()` | `POST /logout` | **Matched.** Invalidates session. |
| **Platform Info** | `AppInfoContext.tsx` | `WorkspaceApiService.getAppInfo()` | `GET /api/app-info` | **Matched.** Returns version, title, platform info. |
| **Workspace Summary** | `Workspace.tsx` | `WorkspaceApiService.getWorkspace()` | `GET /api/v1/workspaces` | **Matched.** Aggregates dataset and chart counts. |
| **Dataset Catalog** | `dataset.api.ts:getDatasets()` | `DatasetApiService.getDatasets()` | `GET /api/v1/datasets` | **Matched.** Paged catalog query with filters. |
| **Dataset Explorer** | `dataset.api.ts:getDatasetDetails()` | `DatasetApiService.getDatasetDetails()` | `GET /hub_api/<slug>` | **Matched.** Schema and metadata inspection. |
| **Dataset Tabular Data**| `dataset.api.ts` (query_data) | `DatasetApiService.getDataPage()` | `POST /hub_api/<slug>/data` | **Matched.** Paged Parquet tabular querying. |
| **File Upload (Staging)**| `DatasetUpload.tsx` | `DatasetApiService.uploadFile()` | `POST /hub_api/upload` | **Matched.** Staging multipart file. |
| **File Ingestion (Commit)**| `NewDataset.tsx` | `DatasetApiService.createDataset()` | `POST /hub_api` | **Matched.** Multipart dataset creation. |
| **Database Connections**| `Connections.tsx` | `ConnectionApiService` | `GET/POST/PUT/DELETE /api/v1/database_connections` | **Matched.** Connection CRUD. |
| **Live DB Testing** | `Connections.tsx` | `ConnectionApiService.testConnection()`| `POST /api/v1/connections` | **Matched.** Connection credential validation. |
| **Live DB Introspect** | `DatasetFromDb.tsx` | `ConnectionApiService.getConnectionTables()`| `GET /api/v1/connections/<id>` | **Matched.** Table and schema listing. |
| **Database Extract** | `DatasetFromDb.tsx` | `ConnectionApiService.createDatasetFromDb()`| `POST /hub_api/post_db` | **Matched.** SQL to Parquet extraction. |
| **DHIS2 Operations** | `DatasetFromDhis.tsx` | `DhisApiService` | `POST /api/v1/dhis` | **Matched.** `login`, `fetch_data_structure`, `sync_now`. |
| **DHIS2 Ingestion** | `DatasetFromDhis.tsx` | `DhisApiService.createDatasetFromDhis()` | `POST /hub_api/post_dhis` | **Matched.** Extraction from DHIS2 analytics. |
| **Facility Mappings** | `NewFileDatasource.tsx` | `DhisApiService.uploadOrganisationMapping()`| `GET/POST /api/v1/organisation-mappings` | **Matched.** Master Facility List upload & mapping. |
| **Harmonized Upload** | `NewFileDatasource.tsx` | `DhisApiService.uploadFileDatasource()` | `POST /api/v1/file-datasource` | **Matched.** Wide-to-long DuckDB unpivot ETL. |
| **Facility Mart Pivot**| *(None in React UI)* | `AnalyticsApiService.generateDataSetCreatorData()` | `GET/POST /api/v1/data-set-creator` | **Enhanced in Angular.** React lacked a direct rebuild trigger UI. |
| **Chart Query Engine** | `ChartEditor.tsx` | `AnalyticsApiService.queryChartData()` | `POST /api/v1/chart-data` | **Matched.** DuckDB dynamic AST chart querying. |
| **Dimension Unique Vals**| `ChartEditor.tsx` | `AnalyticsApiService.getUniqueValues()` | `GET /api/v1/chart-data` | **Matched.** Distinct values for filter dropdowns. |
| **Saved Charts CRUD** | `ChartEdit.tsx` | `AnalyticsApiService` (charts) | `GET/POST/PUT/DELETE /api/v1/charts` | **Matched.** Chart configuration persistence. |
| **Dashboards CRUD** | `Dashboards.tsx` | `AnalyticsApiService` (dashboards) | `GET/POST/PUT/DELETE /api/v1/dashboards` | **Matched.** Dashboard layouts and multi-chart grids. |
| **Health Indicators** | *(None in React UI)* | `AnalyticsApiService` (indicators) | `GET/POST/PUT/DELETE /api/v1/indicators` | **Enhanced in Angular.** Added interactive formula builder. |
| **Scheduler Engine** | `schedulerApi.ts` | `SchedulerApiService` | `GET /api/v1/scheduler/tasks`, `/jobs`, `/executions` | **Matched.** APScheduler job management and logs. |
| **Team Governance** | `Teams.tsx`, `Team.tsx` | `SchedulerApiService` (teams) | `GET/POST/DELETE /api/v1/teams`, `/team_users` | **Matched.** Team membership and permissions. |
| **API Tokens** | `UserTokens.tsx` | `AuthService` (user tokens) | `GET/POST/DELETE /api/v1/user_tokens` | **Matched.** Personal access token generation. |
| **User Administration**| `Users.tsx` | `AuthService.getUsers()`, `getRoles()` | `GET /api/v1/users`, `GET /api/v1/roles` | **Matched.** User and role management. |

### 7.1.3 Discovery of Ghost Endpoints & Dead Workflows in Legacy React
The cross-check identified three specific anomalies in the legacy React frontend:
1. **Ghost Endpoint `/api/v1/chart-predictions` (`PredictionGallery.tsx`):**
   - In `frontend/src/components/chart_components/PredictionGallery.tsx`, a service was initialized calling `crudService("/api/v1/chart-predictions")`.
   - Inspection of `backend/` confirmed that **no such route exists** in Flask. The underlying service `backend/app/modules/visualize/services/chart_predictor.py` was never wired into any Flask blueprint. Calling this endpoint in React always returned HTTP 404.
2. **Ghost Endpoint `/api/v1/admin/users` (`Users.tsx`):**
   - In `frontend/src/pages/account/Users.tsx:44`, user creation was attempted via `httpApi.post("/api/v1/admin/users", payload)`.
   - Flask has no `/api/v1/admin/users` endpoint; user creation is managed exclusively via `POST /api/v1/users` or `POST /signUp`.
3. **Dead Mock Route `/test-chart` (`frontend/src/App.tsx`):**
   - Routed to a hardcoded, static demographic chart with mock local state and zero backend interactions. Omitted from Angular in favor of live Chart Studio integration.

**Conclusion:** The Angular 22 implementation maintains complete 100% functional parity with the legacy React application. No valid backend workflows or business rules were lost or omitted during the frontend migration.

---

## 7.2 Comprehensive Backend Defect Catalog (47 Verified Defects)

The following table provides the exhaustive master catalog of all 47 implementation defects verified through read-only inspection of `backend/` across Tasks 1.2–1.6, mapped to their root causes and severity:

| Defect ID | Architectural Subsystem | Source File & Line Numbers | Mechanism & Root Cause | Severity |
| :---: | :--- | :--- | :--- | :---: |
| **D1** | Security / RBAC | `backend/app/commons/resource.py:60` | Empty role string `roles_required_endpoints={'post': ['']}` fails equality against user roles, locking out all authenticated non-admin users (`BE-03`). | **Critical** |
| **D2** | Security / Crypto | `backend/app/commons/app_security.py:7`<br>`backend/app/commons/db_encrypt.py:7` | Hardcoded fallback `'secret'` used when environment variable `SECRET_KEY` is undefined, compromising cryptographic signing (`BE-02`). | **Critical** |
| **D3** | Security / Auth | `config.py:35` | Session cookies lack `Secure`, `HttpOnly`, and `SameSite` flags by default, exposing session tokens to XSS and man-in-the-middle attacks. | **High** |
| **D4** | Security / Crypto | `backend/app/commons/db_encrypt.py:12-25` | AES encryption uses a static key with unrandomized IV/salt, allowing ciphertext pattern recognition and replay attacks. | **High** |
| **D5** | Security / Auth | `backend/app/models/core.py:112` | `authenticate_user()` evaluates plain MD5 password hashes instead of salted bcrypt/Argon2 hashes. | **High** |
| **D6** | Generic CRUD | `backend/app/commons/resource.py:108-142` | `BaseResource` initializes `reqparse` from SQL columns; client JSON containing nested objects or arrays fails validation or drops fields. | **Medium** |
| **D7** | Generic CRUD | `backend/app/commons/resource.py:228-245` | Unsanitized key-value splitting on `?filter=key:val` allows SQL injection via custom column queries. | **High** |
| **D8** | Generic CRUD | `backend/app/commons/resource.py:250-265` | Case-sensitive string matching in search/sort causes nondeterministic pagination ordering across PostgreSQL collations. | **Medium** |
| **D9** | Generic CRUD | `backend/app/commons/resource.py:180-192` | `self.user_initiated` silently overwrites query filters with the caller's ID without alerting client or distinguishing administrative queries. | **Medium** |
| **D10** | Dataset Catalog | `backend/app/routes/hub_api_blueprint.py:36-45, 61-70`<br>`backend/app/views/hub_api.py` | Routes `/hub_api/<slug>/schema` and `/hub_api/<slug>/summary` call non-existent methods `get_schema()` and `get_summary()`, raising `AttributeError` (`BE-01`, `ISSUE-06`). | **High** |
| **D11** | Dataset Catalog | `backend/app/views/hub_api.py:63-72` | Evaluates `if dataset.is_public is False:` before `if not dataset:`. Non-existent slugs crash with `AttributeError` on `NoneType`, returning 500 instead of 404. | **High** |
| **D12** | Ingestion / Parquet | `backend/app/utils/dataset_utils.py:44-53` | `convert_file_to_parquet()` mutates entire text columns to datetime if *any single row* matches a date, corrupting all non-date rows to `NaT`/null (`ISSUE-04`). | **Critical** |
| **D13** | Ingestion / Parquet | `backend/app/views/hub_api.py:549-558, 605` | For `.parquet` file uploads, `save_path` is never initialized; line 605 executes `os.remove(save_path)`, raising `UnboundLocalError` (`BE-05`). | **Critical** |
| **D14** | Ingestion / Parquet | `backend/app/views/hub_api.py:546, 558, 652` | `upload_file()` stages Parquet under original filename, but `post()` expects `{slug}.parquet` without renaming it; subsequent queries fail due to missing files. | **Critical** |
| **D15** | Ingestion / Catalog | `backend/app/views/hub_api.py:597`<br>`backend/app/models/core.py` | `FolderItem` enforces `nullable=False` on `folder_category_id`; omitting `folder_id` in upload payloads causes a DB constraint violation and rolls back the dataset. | **High** |
| **D16** | Dataset Files | `backend/app/views/dataset_file.py:1, 47, 57` | Module imports `from datetime import time`. Subsequent calls to `time.time()` crash with `AttributeError` on duplicate filename collision handling. | **High** |
| **D17** | Dataset Files | `backend/app/views/dataset_file.py:35, 45, 70` | For non-parquet uploads not yet staged on disk, `full_name` remains `""`, saving an empty string to `DatasetFiles.file_path` in PostgreSQL. | **High** |
| **D18** | Dataset Files | `backend/app/views/dataset_file.py:55, 61` | Line 55 evaluates `os.path.exists(file_path)` before `file_path` is defined on line 61, raising `UnboundLocalError`. | **High** |
| **D19** | Dataset Catalog | `backend/app/utils/dataset_utils.py:119, 142` | `get_file_schema()` samples `nrows=20` and returns `rows = df.shape[0]`. All tabular files larger than 20 rows are recorded as having exactly 20 rows (`ISSUE-03`). | **Medium** |
| **D20** | Tabular Querying | `backend/app/views/hub_api.py:202-207` | Appends `USING SAMPLE {limit}` after `OFFSET ... LIMIT ...`, causing a DuckDB SQL parser syntax error. | **High** |
| **D21** | Tabular Querying | `backend/app/views/hub_api.py:216`<br>`backend/app/utils/dataset_utils.py:72` | If DuckDB execution fails, `query_data()` returns `None`. `df.to_dicts()` crashes with `AttributeError: 'NoneType' object has no attribute 'to_dicts'` (`ISSUE-01`). | **High** |
| **D22** | Metadata Catalog | `backend/app/views/dataset.py:71-86` | `ColumnsResource.get()` treats `id` as `dataset_file_id` and requires `id != None`, returning HTTP 400 on collection browsing (`GET /api/v1/columns`). | **Medium** |
| **D23** | Metadata Catalog | `backend/app/views/dataset.py:100-104` | `TagsResource` enforces `roles_required_endpoints={'get': ['admin']}`, blocking regular users from viewing tags. | **Medium** |
| **D24** | Dataset Catalog | `backend/app/views/dataset.py:49-53`<br>`views/hub_api.py:108-110` | Code accesses `last_dataset_file.id` or `file.id` without null-checking `file`, crashing when datasets have no associated files. | **Medium** |
| **D25** | Hub API | `backend/app/views/hub_api.py:615-627` | `HubApiResource.put()` and `delete()` reference `self.model.query.get(id)`, which crashes because `HubApiResource` has no `self.model` attribute. | **Medium** |
| **D26** | Database Import | `backend/app/views/connection.py:50`<br>`backend/app/utils/database_utils.py:15` | `elif connection.db_type in 6:` raises `TypeError: argument of type 'int' is not iterable` (`ISSUE-07`). Testing or introspecting MSSQL crashes immediately. | **Critical** |
| **D27** | Database Import | `backend/app/views/connection.py:89-96` | `ConnectionResource.delete()` declares `global connections` (undefined in module), raising `NameError: name 'connections' is not defined` (`ISSUE-08`). | **High** |
| **D28** | Database Import | `backend/app/utils/database_utils.py:170` | `convert_table_data_to_parquet()` formats `SELECT * FROM {table_name}` directly without sanitizing or quoting `table_name`, allowing SQL injection. | **High** |
| **D29** | Database Import | `backend/app/utils/database_utils.py:171` | `pd.read_sql()` pulls entire remote database tables into RAM at once without chunking, causing worker OOM crashes on large tables. | **High** |
| **D30** | Database Import | `backend/app/views/hub_api.py:323, 335-338` | `create_dataset_from_db()` calls `add_document()` which accesses non-existent `extensions.es`. Crashes with `AttributeError` and rolls back the transaction (`BE-04`). | **Critical** |
| **D31** | DHIS2 Ingestion | `backend/app/views/hub_api.py:471, 498-502` | `create_dataset_from_dhis()` calls `add_document()` which accesses non-existent `extensions.es`. Crashes with `AttributeError` and rolls back the transaction (`BE-04`). | **Critical** |
| **D32** | DHIS2 Ingestion | `backend/app/views/hub_api.py:440` | `create_dataset_from_dhis()` sets `dataset.extra = extra` instead of `dataset.extras`. Configuration dictionary is lost. | **Medium** |
| **D33** | DHIS2 Ingestion | `backend/app/services/dhis_data_service.py:98` | Calls `to_dhis2_period(current, 'weekly')` with string `'weekly'` instead of integer `2`, raising `ValueError: Unsupported period type: weekly`. | **High** |
| **D34** | Facility Mapping | `backend/app/modules/data_source/utils.py:151`<br>`backend/app/scheduler/task.py:355` | `final_data_df["org_unit_id"].apply(get_organisation_unit_id)` issues an individual SQL query per row inside pandas, causing catastrophic N+1 query latency. | **High** |
| **D35** | DHIS2 Background | `backend/app/modules/dhis/tasks.py:17, 175, 212` | Commented out `@celery.task` decorator; references `current_user.id` outside request context; serializes raw pandas boolean Series in `log_summary`. | **Medium** |
| **D36** | DHIS2 ETL | `backend/app/modules/dhis/utils/dhis_etl_data_processor.py:51-53` | `DHISETLDataProcessor.process_minimal()` has `if 1==1: return pd.DataFrame()`, stubbing out the entire method and returning empty data. | **Medium** |
| **D37** | Database Import | `backend/app/views/connection.py:75-81` | Connection URLs are formatted without URL-encoding usernames or passwords, breaking connections when passwords contain `@`, `:`, `/`, or `?`. | **Medium** |
| **D38** | Analytics Mart | `backend/app/modules/data_source/views.py:702`<br>`backend/app/views/hub_api.py:439, 469` | Hardcodes `data_source_type_id = 34` / `35` and `AppLookup.id = 34`. Fails with foreign key or null dereference errors if reference seeds do not match exact IDs. | **Medium** |
| **D39** | Chart Studio | `backend/app/modules/visualize/views/core.py:87-89` | `col['type'] = chart_data.metrics[i]['chart_type']` crashes with `IndexError` whenever a chart query is executed with zero explicit metrics (`COUNT(*)` fallback). | **Critical** |
| **D40** | Chart Studio | `backend/app/modules/visualize/views/core.py:88` | If `chart_data.metrics` is `None` or an element lacks `'chart_type'`, throws `TypeError` or `KeyError`, returning an unhandled HTTP 500. | **High** |
| **D41** | Indicator Engine | `backend/app/modules/data_source/utils.py:174` | `blocks_to_sql()` wraps element labels in single quotes (`'label'`), producing syntactically invalid SQL arithmetic expressions (`'BCG' / 'Pop'`). | **High** |
| **D42** | Mart Engine | `backend/app/modules/data_source/views.py:612-634`<br>`backend/app/scheduler/task.py:129-159` | DuckDB mart generator ignores arithmetic operators and constants in `Indicator.numerator/denominator`, reducing all indicator formulas to simple element sums. | **High** |
| **D43** | Dashboards | `backend/app/modules/visualize/views/core.py:281`<br>`backend/app/modules/visualize/models.py:81` | `DashboardResource.post()` comments out `dashboard.file_path = file_path`. The `Dashboard` model lacks a `file_path` column; thumbnail links are never stored in PostgreSQL. | **Medium** |
| **D44** | Dashboards | `backend/app/modules/visualize/views/core.py:273, 302` | `dashboard.created_by = current_user.id` crashes with `AttributeError` if the request is executed without an active authenticated session. | **Medium** |
| **D45** | Chart Studio | `backend/app/utils/dataset_utils.py:535-539` | `build_chart_query()` only supports consecutive `AND` filter predicates. Logical disjunctions (`OR`, parentheses) are not supported. | **Medium** |
| **D46** | Dataset Summary | `backend/app/modules/visualize/services/chart_util.py:45-51` | `explain_dataset_summary()` creates a DuckDB connection and loads the Parquet file into memory without calling `con.close()`, leaking memory over time. | **Medium** |
| **D47** | Chart Studio | `frontend-angular/src/app/shared/echarts-mapper/echarts-mapper.util.ts:25-45`<br>`backend/app/modules/visualize/views/core.py:82-85` | Backend separates labels (`chart_data.columns`) and metric data (`col_data`). If a metric column has the same name as a dimension, it is silently excluded from `col_data`. | **Medium** |

---

## 7.3 The USHDRAT Master Capability & Triage Matrix

To guide the target Spring Boot re-architecture (Phase 2 & Phase 3), every system capability, operational workflow, and implementation construct discovered across Phase 1 is classified into one of four architectural treatment tiers:

```
+---------------------------------------------------------------------------------------------------+
|                                USHDRAT Architectural Triage Matrix                                |
+---------------------------------------------------------------------------------------------------+
  [1. Validated Business Requirements]     --> REBUILD NATIVELY in Spring Boot 3.4 & Java 21
  [2. Confirmed Implementation Defects]    --> HARD FIX / PREVENT via strict typing & validation
  [3. Incidental Wire Conventions]         --> ADAPT at boundary controllers for Angular 22 wire parity
  [4. Obsolete / Ghost Infrastructure]     --> PURGE completely (drop Celery, Redis, Elasticsearch, Mongo)
+---------------------------------------------------------------------------------------------------+
```

### Tier 1: Validated Business Requirements (MUST Preserve Natively)
These capabilities represent verified core functional value and must be implemented with modern, idiomatic Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, and embedded DuckDB / DuckDB-JNI:

1. **Enterprise Identity & Multi-Tenant RBAC:**
   - User account lifecycle (Sign-up, Argon2/bcrypt authentication, password recovery, profile editing).
   - Multi-tenant tenant boundaries: `Organisation`, `Team`, `TeamUser`, `TeamUserInvite`.
   - Granular resource permissions via `ResourceShare` (View, Edit, Admin access control).
   - Personal API access tokens (`UserToken`) with Bearer token authentication.
2. **Staged Tabular Ingestion & Parquet Storage Lifecycle:**
   - 3-step ingestion wizard: Multipart file upload $\rightarrow$ Data type inference & override $\rightarrow$ Local Parquet materialization $\rightarrow$ Catalog registration.
   - Parquet metadata catalog: `Dataset`, `DatasetFiles` (version codes `v1`, `v2`), and `Columns` (types, nullability).
   - Tabular data preview & paging via embedded DuckDB (`LIMIT / OFFSET`).
3. **External Relational Database Import:**
   - Connection testing and JDBC schema introspection (PostgreSQL, MySQL, SQLite, MSSQL).
   - Direct extraction of remote database tables into local Parquet datasets.
4. **DHIS2 Synchronization & Facility Mapping Pipeline:**
   - Remote DHIS2 API integration (Basic Auth, `/api/analytics.json`, period range calculation).
   - Master Facility List cross-source mapping via DuckDB (`LEFT JOIN mapping_file.parquet`).
   - Normalization of external facility codes and automatic upsert into `DataValue` table.
5. **Harmonized Wide-to-Long Tabular Ingestion (`FileDatasourceAPI`):**
   - Upload of wide health templates (Excel/CSV).
   - In-memory dynamic DuckDB `UNPIVOT` transforming wide metric columns into normalized `(facility, period, element, value)` tuples.
   - Bulk insertion into PostgreSQL `data_value`.
6. **Consolidated Facility Analytics Mart (`data_full.parquet`):**
   - Flattening normalized `data_value` EAV records into wide, multidimensional cubes.
   - Temporal normalization across 6 DHIS2 period frequencies (Daily, Weekly, Monthly, Quarterly, Yearly, Semi-Annual).
   - Wide-format `PIVOT` by clinical data element.
   - Dynamic clinical indicator evaluation (`numerator / denominator * factor`).
   - 4-tier facility administrative hierarchy rollup (`Facility -> Ward -> LGA -> State`).
7. **Dynamic Chart Studio Query Engine:**
   - Compilation of structured JSON query definitions (dimensions, metrics, aggregations, whitelisted filter operators) into optimized analytical SQL queries executed on Parquet.
   - Saved Chart catalog and thumbnail preview capture.
8. **Multi-Chart Dashboards:**
   - Multi-chart dashboard layouts with responsive column spans (`colSpans`), serialized widget states, and live DuckDB query execution.
9. **Arithmetic Health Indicator DAG / Formula Builder:**
   - Structured formula models with numerator and denominator token blocks, factors, and threshold indicators.
10. **Background Job Orchestration:**
    - Cron and interval job scheduling with persistent database storage.
    - Automatic daily execution of `"Data Refresh [Daily]"` at 08:00 UTC.
    - Chained background scheduling: DHIS2 sync dynamically enqueues an analytics mart refresh.
    - Detailed execution lifecycle tracking (`JobExecution`: running, success, skipped, failed).

### Tier 2: Confirmed Implementation Defects (MUST NOT Reproduce)
Every defect cataloged in Section 7.2 must be permanently eliminated in the Spring Boot architecture:
1. **Security & Auth:** Replace static AES keys with dynamic HSM/KMS keys; replace plain MD5 hashes with Spring Security `BCryptPasswordEncoder` / `Argon2PasswordEncoder`; enforce `Secure`, `HttpOnly`, and `SameSite` flags on cookies; eliminate empty role `['']` lockouts (`D1`–`D5`).
2. **Ingestion & Data Integrity:** Eliminate date-mutation corruption by verifying types per-value, not per-column; properly handle `.parquet` uploads without `UnboundLocalError`; enforce non-null foreign keys (`folder_id`); prevent file collisions with atomic file naming (`D12`–`D18`).
3. **Query Engine & Analytics:** Fix `IndexError` when queries have zero metrics by supporting fallback counts cleanly; validate `chart_type` existence; wrap column identifiers in double quotes rather than string-literal single quotes; close all DuckDB connections in `try-with-resources` blocks to eliminate memory leaks (`D20`–`D21`, `D39`–`D46`).
4. **Relational Ingestion:** Eliminate `in 6` syntax errors; fix `global connections` deletion bug; sanitize all SQL table names with identifier quoting; batch remote `SELECT` queries with chunked JDBC streaming to prevent OOMs; eliminate N+1 queries during facility resolution using bulk in-memory map lookups (`D26`–`D29`, `D34`, `D37`).

### Tier 3: Incidental Wire Conventions (Isolate in Boundary Adapters)
To ensure seamless compatibility with the Angular 22 client without requiring frontend rewrites, the Spring Boot REST controllers must provide translation adapters for legacy wire conventions:
1. **Query-String Filtering & Sorting:**
   - Convention: `?filter=key:val,key2:val2`, `?search=term`, `?sort=col_asc` / `?sort=col_desc`, `?page=1&pagesize=20`.
   - Spring Strategy: Implement a custom `HandlerMethodArgumentResolver` that maps these legacy parameters into Spring Data `Pageable` and `Specification<T>` filters.
2. **Multipart JSON Payload Encapsulation:**
   - Convention: Client sends multipart/form-data with a stringified JSON payload under key `'json'`, `'chart'`, or `'dashboard'`, alongside an optional binary file.
   - Spring Strategy: Annotate controller parameters with `@RequestPart("json") String jsonPayload` or `@RequestPart("file") MultipartFile file` and deserialize using Jackson `ObjectMapper`.
3. **Payload Casing Inconsistencies:**
   - Convention: Mixed casing across models (`firstName`/`lastName` vs `first_name`/`last_name`, `dataset_id` vs `datasetId`).
   - Spring Strategy: Configure Jackson with `@JsonAlias` on DTO fields to accept both camelCase and snake_case transparently.
4. **Dual Authentication Headers:**
   - Convention: Angular client sends both Flask session cookies and `Authorization: Bearer <token>`.
   - Spring Strategy: Configure Spring Security filter chain to accept either a valid JWT Bearer token or a secure HTTP-only session cookie.
5. **Legacy URL Route Parity:**
   - Convention: Dual URL namespaces: `/api/v1/...` for standard resources and `/hub_api/...` for dataset exploration and ingestion.
   - Spring Strategy: Mount Spring Boot `@RestController` classes to both path prefixes as appropriate to maintain 100% wire compatibility with Angular 22.

### Tier 4: Obsolete / Ghost Infrastructure (PURGE Completely)
The following infrastructure elements identified in the legacy repository are completely abandoned, broken, or redundant, and must not be provisioned in the new architecture:
1. **Celery & Redis:**
   - *Audit Finding:* Celery task decorators are commented out in `dhis/tasks.py`; background execution is handled exclusively by APScheduler. Redis is an unnecessary runtime dependency.
   - *Target Action:* **Drop completely.** Use Spring's built-in `@Scheduled` / `TaskScheduler` backed by JDBC `JdbcTemplate` or Quartz.
2. **Elasticsearch:**
   - *Audit Finding:* `search_repository.py` attempts to access uninstantiated `extensions.es`, crashing dataset creation (`D30`, `D31`).
   - *Target Action:* **Drop completely.** Replace dataset catalog keyword searching with PostgreSQL `tsvector` full-text search and GIN indexing natively supported by PostgreSQL 16+.
3. **MongoDB:**
   - *Audit Finding:* Included in `docker-compose.yaml` as `mongo`, but zero Python modules, models, or views import or connect to MongoDB.
   - *Target Action:* **Drop completely.** Remove from Docker manifests and compose files.
4. **Ghost API Endpoints:**
   - *Audit Finding:* `/api/v1/chart-predictions` and `/api/v1/admin/users` called by dead legacy React code do not exist in the backend.
   - *Target Action:* **Do not implement.**
