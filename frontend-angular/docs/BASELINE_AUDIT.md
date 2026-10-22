# Frontend Migration Phase 0: Baseline Technical Audit & Verification Report

**Author:** Senior Angular 22 Architect  
**Date:** October 2026  
**Status:** Completed  
**Repository:** `ushdrat`  
**Target Migration:** React (`frontend/`) to Angular 22 (`frontend-angular/`)

---

## 1. Executive Summary

This document establishes the official technical baseline for Phase 0 of the frontend migration from the legacy React application (`frontend/`) to Angular 22 (`frontend-angular/`). 
The discovery and verification were conducted in a strictly read-only manner against the backend APIs (`backend/`) and the existing React application (`frontend/`).

### Key Highlights
- **Backend Architecture:** Flask 3.1.0 / Python 3.12 with Flask-RESTful (`BaseResource`), SQLAlchemy ORM models, Flask-Login session management, and bearer-token based authentication via `@token_required`.
- **API Host & Proxy:** Backend runs on host port `5080` (Docker service `repository_backend`), while the React frontend runs on host port `3000` with dev proxying configured to `http://localhost:5080`.
- **Authentication Dualism:** 
  1. Traditional session cookies (`withCredentials: true`) driven by Flask-Login (`@login_required`).
  2. Stateless Bearer tokens passed via the `Authorization: Bearer <token>` header, verified against `UserTokens` in PostgreSQL via `@token_required`.
- **Frontend Inventory:** 34 declared routes in `frontend/src/App.tsx`, spanning data cataloging, metadata ETL (DHIS2, file datasources), visualization (ECharts, ReactFlow DAG builder), and job scheduling.

---

## 2. Git & Environment Baseline

| Parameter | Observed Value | Verification Command | Notes |
| :--- | :--- | :--- | :--- |
| **Git Current Branch** | `feature/angular-frontend` | `git branch --show-current` | Dedicated migration branch |
| **Git Working Tree Status** | Clean (nothing to commit) | `git status` | Zero unstaged or uncommitted changes |
| **Node.js Version** | `v24.21.0` | `node -v` | Modern LTS/Current runtime |
| **npm Version** | `12.2.0` | `npm -v` | npm v12 package manager |
| **Host Backend Port** | `5080` | `docker-compose.yaml` | `repository_backend` service |
| **Host Frontend Port** | `3000` | `frontend/package.json` | React development server |

---

## 3. Backend Authentication & BaseResource Architecture

### 3.1 Token Extraction Mechanism (`backend/app/commons/route.py`)

The `@token_required` decorator guards data access endpoints (notably in `hub_api_blueprint.py`):

```python
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if token and token.startswith('Bearer '):
            token = token.split(' ')[1]
        if not token:
            return jsonify({'error': 'Token is missing'}), 403
        user = UserTokens.query.filter_by(token=token).first()
        if not user:
            return jsonify({'error': 'Invalid token'}), 403
        kwargs['user'] = user.user_id
        return f(*args, **kwargs)
    return decorated
```

#### Protocol Specifications:
- **Header Key:** `Authorization` (Standard HTTP Header)
- **Header Format:** `Bearer <32-byte-hex-token>`
- **Database Lookup:** Looked up against `UserTokens.token` in PostgreSQL.
- **Injected Context:** Injects `user=user.user_id` (integer primary key of `User`) as a keyword argument into the decorated view function.
- **Failure Responses:**
  - Token absent: HTTP `403 Forbidden` with body `{"error": "Token is missing"}`
  - Invalid / Unknown token: HTTP `403 Forbidden` with body `{"error": "Invalid token"}`

### 3.2 Session & Cookie Mechanism (`flask_login`)
Endpoints inheriting from `BaseResource` or using `@login_required` (such as `auth.logout`, `auth.update_user_profile`, `auth.change_password`, and `hub_api_blueprint` routes) rely on Flask-Login's session cookie (`session`), populated during `login_user(user, remember=True)` in `POST /login`.

**Angular Requirement:** All HTTP client requests in Angular must configure `{ withCredentials: true }` and include an `HttpInterceptorFn` attaching `Authorization: Bearer ${token}`.

---

### 3.3 BaseResource Specifications (`backend/app/commons/resource.py`)

`BaseResource` extends `flask_restful.Resource` and implements generic CRUD semantics for models:

#### 1. Query Parameters (`GET /<resource>`)
- `page`: Integer (default `1`).
- `pagesize`: Integer (default `20`).
- `paging`: String (`'true'` or `'false'`). If `'false'`, pagination is bypassed, returning `{ total: N, page: 1, items: [...] }`.
- `filter`: Comma-separated equality filters in `key:value,key2:value2` format.
  - Generates: `query.filter(column_attr == value)`.
- `search`: Comma-separated search filters in `key:value,key2:value2` format.
  - Generates: `query.filter(or_(*[column_attr.ilike(f'%{value}%')]))`.
- `sort`: Format `<column_name>_asc` or `<column_name>_desc`.
  - Generates: `query.order_by(column_attr.asc())` or `query.order_by(column_attr.desc())`.

#### 2. Response Formats
- **Paginated Collection:**
  ```json
  {
    "total": 125,
    "page": 1,
    "items": [ ... ]
  }
  ```
- **Single Item (`GET /<resource>/<id>`):**
  Returns serialized model object directly, HTTP `200 OK`.
- **Item Not Found:** HTTP `404 Not Found`.

#### 3. Mutation Operations
- **`POST /<resource>`:**
  - Parses arguments using `reqparse.RequestParser()` registered with all column names.
  - Automatically converts string `'true'` / `'false'` to Python booleans.
  - Sets `item.created_by = current_user.id` if model has `created_by`.
  - Returns HTTP `201 Created` with serialized model.
- **`PUT /<resource>/<id>`:**
  - Loads item with `get_or_404(id)`.
  - Updates attributes and converts string `'true'` / `'false'` to booleans.
  - Sets `item.updated_by = current_user.id` and `item.updated_at = datetime.now(timezone.utc)`.
  - Returns HTTP `200 OK` with serialized model.
- **`DELETE /<resource>/<id>`:**
  - Deletes item via `db.session.delete(item)`.
  - Returns HTTP `204 No Content` with empty body `''`.

#### 4. Serialization Strategy
`BaseResource` checks if the model defines `to_dict()`. If defined, it calls `item.to_dict(**options)`. If not defined, it falls back to `serialize_model(item)` from `common_tools.py`, which iterates `instance.__table__.columns`. Custom types (Date, Datetime, Decimal, Polars DataFrame) are converted via `CustomJSONEncoder`.

---

## 4. Backend Model Specifications & `to_dict()` Shapes

### 4.1 Core Models (`backend/app/models/core.py`)

#### `User` (Table: `user`)
- **Fields:**
  - `id`: `Integer` (PK)
  - `username`: `String(80)` (Nullable, Unique)
  - `password`: `String(500)` (Hashed via werkzeug, Nullable)
  - `email`: `String(120)` (Nullable, Unique)
  - `oauth_provider`: `String(50)` (Nullable)
  - `oauth_id`: `String(255)` (Nullable)
  - `locked`: `Boolean` (Default `False`)
  - `created_at`: `DateTime`
  - `updated_at`: `DateTime`
  - `first_name`: `String(50)` (Nullable)
  - `last_name`: `String(50)` (Nullable)
  - `roles`: `relationship('Roles', secondary='user_roles')`
- **`to_dict()` Shape:**
  ```json
  {
    "id": 1,
    "username": "user@example.com",
    "email": "user@example.com",
    "oauth_provider": null,
    "oauth_id": null,
    "firstName": "John",
    "lastName": "Doe",
    "roles": [
      { "id": 1, "name": "user", "description": "Regular user role" }
    ],
    "locked": false
  }
  ```

#### `Roles` (Table: `roles`)
- **Fields:** `id` (PK), `name` (`Text`, Unique), `description` (`Text`), `created_at` (`DateTime`), `updated_at` (`DateTime`).
- **`to_dict()` Shape:**
  ```json
  {
    "id": 1,
    "name": "admin",
    "description": "Administrator role"
  }
  ```

#### `UserRoles` (Table: `user_roles`)
- **Fields:** `id` (PK), `user_id` (FK `user.id`), `role_id` (FK `roles.id`), `created_at`, `updated_at`.
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`: `{ "id", "user_id", "role_id", "created_at", "updated_at" }`.

#### `UserTokens` (Table: `user_tokens`)
- **Fields:** `id` (PK), `user_id` (FK `user.id`), `token` (`Text`), `created_at` (`DateTime`), `updated_at` (`DateTime`), `expires_at` (`DateTime`), `name` (`Text`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`:
  ```json
  {
    "id": 1,
    "user_id": 1,
    "token": "a1b2c3d4e5...",
    "name": "My API Token",
    "created_at": "2026-10-22T10:00:00",
    "updated_at": "2026-10-22T10:00:00",
    "expires_at": "2026-11-21T10:00:00"
  }
  ```

#### `LoginAttempts` (Table: `login_attempts`)
- **Fields:** `id` (PK), `user_id` (FK `user.id`), `ip_address` (`Text`), `created_at` (`DateTime`), `success` (`Boolean`), `user_agent` (`Text`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `Organisation` (Table: `app_organisation`)
- **Fields:** `id` (PK), `name` (`String(512)`), `active` (`Boolean`), `created_at` (`DateTime`), `updated_at` (`DateTime`), `created_by` (FK `user.id`), `updated_by` (FK `user.id`), `slug` (`String(36)`), `uid` (`String(36)`, Unique).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `CustomRole` (Table: `app_custom_role`)
- **Fields:** `id` (PK), `name` (`String(512)`), `active` (`Boolean`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `OrganisationUser` (Table: `app_organisation_user`)
- **Fields:** `id` (PK), `organisation_id` (FK `app_organisation.id`), `user_id` (FK `user.id`), `active` (`Boolean`), `user_role` (FK `app_custom_role.id`), `created_at`, `updated_at`, `created_by`, `updated_by`.
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `Team` (Table: `app_team`)
- **Fields:** `id` (PK), `organisation_id` (FK `app_organisation.id`), `name` (`String(512)`), `active` (`Boolean`), `created_at`, `updated_at`, `created_by`, `updated_by`, `slug` (`String(36)`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `TeamUser` (Table: `app_team_user`)
- **Fields:** `id` (PK), `team_id` (FK `app_team.id`), `user_id` (FK `user.id`), `active` (`Boolean`), `created_at`, `updated_at`, `created_by`, `updated_by`, `user_role` (FK `app_custom_role.id`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `AppLookup` (Table: `app_lookup`)
- **Fields:** `id` (PK), `category` (`String(256)`), `value` (`Text`), `active` (`Boolean`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `TeamUserInvite` (Table: `app_team_user_invite`)
- **Fields:** `id` (PK), `team_id` (FK `app_team.id`), `email` (`String(256)`), `user_role` (FK `app_custom_role.id`), `created_at`, `updated_at`, `created_by`, `updated_by`, `token` (`String(128)`, Unique), `status` (`Integer`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `FolderCategory` (Table: `app_folder_category`)
- **Fields:** `id` (PK), `name` (`String(256)`), `created_at`, `updated_at`, `folder_type` (`String(256)`), `created_by` (FK `user.id`), `updated_by`, `uid` (`String(256)`, Unique).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `FolderItem` (Table: `app_folder_item`)
- **Fields:** `id` (PK), `folder_category_id` (FK `app_folder_category.id`), `created_at`, `updated_at`, `created_by`, `updated_by`, `item_id` (`Integer`).
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

#### `UserShare` (Table: `user_shares`) & `TeamShare` (Table: `team_shares`)
- **Fields:** `id` (PK), `user_id` / `team_id`, `item_id` (`Integer`), `item_type` (`String(32)`), `role` (`Integer`), `created_at`, `updated_at`.
- **`to_dict()` Shape:** Inherited from `BaseModel.to_dict()`.

---

### 4.2 Dataset & Data Pipeline Models (`backend/app/models/dataset.py`)

#### `Dataset` (Table: `dataset`)
- **Fields:** `id` (PK), `name` (`Text`), `description` (`Text`), `is_public` (`Boolean`), `created_at`, `updated_at`, `user_id` (FK `user.id`), `category_id` (FK `category.id`), `source` (`Text`), `slug` (`Text`, Unique), `uid` (`Text`, Unique), `deleted` (`Boolean`), `connection_id` (FK `database_connections.id`), `table_name` (`String(200)`), `data_source_type_id` (FK `app_lookup.id`), `extras` (`JSON`).
- **`to_dict()` Shape:**
  ```json
  {
    "id": 1,
    "name": "Health Indicators 2026",
    "description": "Monthly clinical metrics",
    "is_public": true,
    "created_at": "2026-10-22T08:00:00",
    "updated_at": "2026-10-22T08:00:00",
    "user_id": 1,
    "category_id": 2,
    "category": "Health",
    "source": "HMIS",
    "slug": "health-indicators-2026",
    "uid": "f9a2b3c4-...",
    "connection_id": null,
    "table_name": null,
    "data_source_type": { "id": 33, "category": "data_source", "value": "CSV" }
  }
  ```

#### `Category` (Table: `category`)
- **Fields:** `id` (PK), `name` (`Text`).
- **Serialized Form:** `{ "id": 1, "name": "Health" }`.

#### `DatasetFiles` (Table: `dataset_files`)
- **Fields:** `id` (PK), `dataset_id` (FK `dataset.id`), `file_path` (`Text`), `created_at`, `version_code` (`Text`), `rows` (`Integer`).
- **`to_dict()` Shape:**
  ```json
  {
    "id": 1,
    "created_at": "2026-10-22T08:30:00",
    "version_code": "v1.0",
    "rows": 15420
  }
  ```

#### `Columns` (Table: `columns`)
- **Fields:** `id` (PK), `name` (`Text`), `data_type` (`Text`), `dataset_file_id` (FK `dataset_files.id`), `created_at`, `updated_at`, `description` (`Text`), `hidden` (`Boolean`), `expression` (`Text`), `type` (`Text`).
- **`to_dict()` Shape:**
  ```json
  {
    "id": 10,
    "name": "patient_id",
    "data_type": "string",
    "description": "Unique identifier for patient",
    "dataset_file_id": 1,
    "created_at": "2026-10-22T08:30:00",
    "updated_at": "2026-10-22T08:30:00",
    "hidden": false,
    "expression": null,
    "type": "dimension"
  }
  ```

#### `DataType` (Table: `data_type`)
- **Fields:** `name` (`Text`, PK), `description` (`Text`).
- **`to_dict()` Shape:** `{ "name": "integer", "description": "Whole numbers" }`.

#### `DatabaseConnection` (Table: `database_connections`)
- **Fields:** `id` (PK), `name`, `db_type` (`Integer`), `host`, `port`, `username`, `password` (Encrypted), `database`, `extras` (`JSON`), `status` (`Integer`), `created_at`, `updated_at`, `created_by`, `updated_by`.
- **`to_dict()` Shape:** Excludes password:
  ```json
  {
    "id": 1,
    "name": "Postgres Analytics Warehouse",
    "db_type": 3,
    "host": "postgres.internal",
    "port": 5432,
    "username": "readonly_user",
    "database": "warehouse_db",
    "extras": {},
    "status": 1,
    "created_at": "2026-10-22T08:00:00",
    "updated_at": null,
    "created_by": 1,
    "updated_by": null
  }
  ```

#### `Connection` (Table: `connections`)
- **Fields:** `id` (PK), `host`, `username`, `password` (Encrypted), `connection_type` (`String(100)`), `extras` (`JSON`), `status` (`Integer`), `created_at`, `updated_at`, `created_by`, `updated_by`, `last_synced_at`, `mapping_id` (FK `organisation_mapping.id`).
- **`to_dict()` Shape:** Includes serialized `mapping` relation and excludes raw password.

#### `ConnectionLog` & `ConnectionLogFailed` (Tables: `connection_logs`, `connection_logs_failed`)
- **Fields:** Log status, messages, error reasons, and JSON debug payloads for integration pipelines.

---

### 4.3 Scheduled Job Models (`backend/app/models/scheduled_jobs.py`)

#### `ScheduledJob` (Table: `scheduled_jobs`)
- **Fields:**
  - `id`: `Integer` (PK)
  - `name`: `String(150)` (Required)
  - `task_name`: `String(150)` (Required, Indexed)
  - `trigger_type`: `String(20)` (Required, e.g., `"cron"`, `"interval"`, `"date"`)
  - `schedule_config`: `JSON` (Required, e.g., `{"minute": "*/15"}`)
  - `enabled`: `Boolean` (Default `True`)
  - `timezone`: `String(64)` (Default `"UTC"`)
  - `next_run_time`: `DateTime(timezone=True)` (Nullable)
  - `created_at`: `DateTime(timezone=True)`
  - `updated_at`: `DateTime(timezone=True)`
  - `arguments`: `JSON` (Default `{}`)
- **API Serialized Shape (`serialize_job` in `scheduler_routes.py`):**
  ```json
  {
    "id": 1,
    "name": "Nightly DHIS2 Sync",
    "task_name": "sync_dhis2_dataset",
    "trigger_type": "cron",
    "schedule_config": { "hour": "2", "minute": "0" },
    "timezone": "UTC",
    "enabled": true,
    "next_run_time": "2026-10-23T02:00:00+00:00"
  }
  ```

#### `JobExecution` (Table: `job_executions`)
- **Fields:**
  - `id`: `Integer` (PK)
  - `scheduled_job_id`: `Integer` (FK `scheduled_jobs.id`, Indexed)
  - `status`: `String(20)` (Default `"pending"`, e.g., `"running"`, `"success"`, `"failed"`)
  - `started_at`: `DateTime(timezone=True)`
  - `finished_at`: `DateTime(timezone=True)`
  - `error_message`: `Text` (Nullable)
  - `result`: `JSON` (Nullable)
- **API Serialized Shape (`list_executions` in `scheduler_routes.py`):**
  ```json
  {
    "id": 101,
    "status": "success",
    "started_at": "2026-10-22T02:00:01+00:00",
    "finished_at": "2026-10-22T02:00:45+00:00",
    "error_message": null,
    "result": { "records_processed": 450 }
  }
  ```

---

## 5. Existing React Frontend Inventory & Patterns

### 5.1 Package Dependencies (`frontend/package.json`)
- **Core Framework:** React 19.1.0, React DOM 19.1.0, React Router DOM 7.6.1
- **UI & Layout:** Ant Design 6.6.5 (`antd`), `@fortawesome/react-fontawesome`, `styled-components 6.1.18`, `react-grid-layout 1.5.2`, `react-rnd 10.5.2`
- **Charting & Visualizations:** `echarts 5.6.0`, `echarts-for-react 3.0.2`, `html2canvas 1.4.1`, `jspdf 3.0.1`
- **Node & DAG Graphing:** `@xyflow/react 12.8.4`, `reactflow 11.11.4`, `dagre 0.8.5`
- **Editor & Formatting:** `@monaco-editor/react 4.7.0`, `node-sql-parser 5.3.10`, `highlight.js 11.11.1`
- **Data & File Parsing:** `papaparse 5.7.0`, `xlsx 0.18.5`
- **HTTP Client:** `axios 1.9.0`

### 5.2 API Client & State Storage
- **Base Client (`frontend/src/api/http.api.ts`):**
  - Instantiates `axios.create()` with:
    - In development: `http://localhost:5080`
    - In production: `process.env.REACT_APP_BASE_URL`
    - `withCredentials: true` (ensures Flask session cookie is transmitted)
  - Request interceptor attaches: `Authorization: Bearer ${readToken()}`
- **Storage Service (`frontend/src/services/localStorage.service.ts`):**
  - Auth Token stored under `localStorage.getItem('xaccessToken')`. If absent, defaults to string `'bearerToken'`.
  - User model stored serialized under `localStorage.getItem('xuser')`.
- **Generic CRUD Service (`frontend/src/api/crud.ts`):**
  - `crudService<T>(url)` encapsulates:
    - `create(data)`: `POST ${url}`
    - `postFile(data)`: `POST ${url}` with multipart `FormData`
    - `getAll(query)`: `GET ${url}?${query}` returning `PaginatedResponse<T>` (`{ total, page, pagesize, items }`)
    - `getAllUnpaginated(query)`: `GET ${url}` returning array `T[]`
    - `getById(id, query)`: `GET ${url}/${id}` returning `T`
    - `update(id, data)`: `PUT ${url}/${id}`
    - `putFile(id, data)`: `PUT ${url}/${id}` with multipart `FormData`
    - `remove(id)`: `DELETE ${url}/${id}`

---

### 5.3 Complete React Route & Screen Inventory

| Route Path | Component File | Description | Flask API Endpoints Called | Real vs. Mock Status |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `pages/Workspace.tsx` | Main landing / workspace dashboard | `GET /api/v1/workspaces` | **Real** (Backend connected) |
| `/workspace` | `pages/Workspace.tsx` | Alias for workspace dashboard | `GET /api/v1/workspaces` | **Real** (Backend connected) |
| `/datasets/:id` | `pages/Dataset/index.tsx` | Dataset preview, data viewer & dictionary | `GET /hub_api/:slug`, `GET /hub_api/:slug/data`, `GET /hub_api/:slug/versions` | **Real** (Backend connected) |
| `/new-dataset` | `pages/datasets/NewDataset.tsx` | Dataset creation & file upload wizard | `POST /hub_api/upload`, `POST /hub_api`, `GET /api/v1/folder_categories`, `GET /api/v1/data_types`, `GET /api/v1/categories` | **Real** (Backend connected) |
| `/edit-dataset/:id` | `pages/datasets/EditDataset.tsx` | Edit dataset metadata & files | `GET /api/v1/datasets/:id`, `PUT /api/v1/datasets/:id`, `GET /api/v1/categories`, `GET /api/v1/tags` | **Real** (Backend connected) |
| `/my-datasets` | `pages/datasets/MyDatasets.tsx` | User's owned datasets catalog | `GET /api/v1/datasets?user_id=me&page=...` | **Real** (Backend connected; initializes state with `mockDatasets` placeholder then overwrites from API) |
| `/login` | `pages/auth/Login.tsx` | Authentication sign-in | `POST /login` | **Real** (Backend connected) |
| `/register` | `pages/auth/SignUp.tsx` | User account registration | `POST /signUp` | **Real** (Backend connected) |
| `/forgot-password`| `pages/auth/ForgotPassword.tsx` | Password recovery request | `POST /forgot-password` | **Real** (Backend connected) |
| `/visualize/:id` | `pages/visualizations/Visualize.tsx` | Create chart from dataset | `GET /hub_api/:slug`, `POST /api/v1/charts` | **Real** (Backend connected) |
| `/visualize/:id/edit`| `pages/visualizations/Visualize.tsx` | Edit existing chart | `GET /api/v1/charts/:id`, `PUT /api/v1/charts/:id` | **Real** (Backend connected) |
| `/my-charts` | `pages/visualizations/MyCharts.tsx` | User's created charts gallery | `GET /api/v1/charts` | **Real** (Backend connected) |
| `/chart/:id` | `pages/Chart.tsx` | Single chart viewer | `GET /api/v1/charts/:id`, `GET /api/v1/chart-data/:id` | **Real** (Backend connected) |
| `/edit-chart/:id` | `pages/visualizations/ChartEdit.tsx` | Chart editor redirect/wrapper | `GET /api/v1/charts/:id` | **Real** (Backend connected) |
| `/dashboards` | `pages/visualizations/Dashboards.tsx` | Dashboards list & gallery | `GET /api/v1/dashboards` | **Real** (Backend connected) |
| `/dashboard` | `pages/visualizations/DashboardPage.tsx` | Create new dashboard layout | `POST /api/v1/dashboards` | **Real** (Backend connected) |
| `/dashboard/:id` | `pages/visualizations/DashboardPage.tsx` | View/edit dashboard canvas & grid | `GET /api/v1/dashboards/:id`, `PUT /api/v1/dashboards/:id` | **Real** (Backend connected) |
| `/dashboard/new` | `pages/visualizations/DashboardPage.tsx` | Create new dashboard alias | `POST /api/v1/dashboards` | **Real** (Backend connected) |
| `/profile` | `pages/account/Profile.tsx` | User profile & password update | `POST /update-profile`, `POST /change-password` | **Real** (Backend connected) |
| `/account` | `pages/account/Profile.tsx` | Account management alias | `POST /update-profile`, `POST /change-password` | **Real** (Backend connected) |
| `/user-tokens` | `pages/account/UserTokens.tsx` | Personal API tokens management | `GET /api/v1/user_tokens`, `POST /api/v1/user_tokens`, `DELETE /api/v1/user_tokens/:id` | **Real** (Backend connected) |
| `/teams` | `pages/account/Teams.tsx` | Organizations & teams list | `GET /api/v1/teams`, `POST /api/v1/teams` | **Real** (Backend connected) |
| `/teams/:id` | `pages/account/Team.tsx` | Team details, members & invites | `GET /api/v1/teams/:id`, `GET /api/v1/team_users`, `GET /api/v1/custom_roles`, `POST /api/v1/team_user_invites` | **Real** (Backend connected) |
| `/test-chart` | `pages/TestChart.tsx` | Diagnostic demo chart | None | **Mock** (Hardcoded demographic data array) |
| `/dataset-from-dhis` | `pages/datasets/DatasetFromDhis.tsx` | Import dataset from DHIS2 instance | `GET /api/v1/folder_categories`, `GET /api/v1/dhis`, `GET /api/v1/organisation-mappings`, `GET /api/v1/api_connections`, `POST /hub_api/post_dhis` | **Real** (Backend connected) |
| `/data-view` | `pages/datasets/Dataview.tsx` | Data exploration & query preview | `GET /api/v1/data-elements`, `GET /api/v1/indicators`, `GET /api/v1/organisation-units` | **Real** (Backend connected) |
| `/metadata/dataelements` | `pages/metadata/Dataelements.tsx` | Data elements dictionary | `GET /api/v1/data-elements`, `GET /api/v1/period_types`, `POST /api/v1/data-elements` | **Real** (Backend connected) |
| `/metadata/datavalues` | `pages/metadata/Datavalues.tsx` | Recorded data values tabular grid | `GET /api/v1/data-values` | **Real** (Backend connected) |
| `/metadata/organisationunits` | `pages/metadata/OrganisationUnit.tsx` | Hierarchy of organisation units | `GET /api/v1/organisation-units`, `GET /api/v1/organisation-unit-levels` | **Real** (Backend connected) |
| `/metadata/mappings` | `pages/metadata/Mappings.tsx` | Upload and verify Excel mappings | `GET /api/v1/organisation-mappings`, `POST /api/v1/organisation-mappings` (multipart) | **Real** (Backend connected) |
| `/metadata/datasource-from-file` | `pages/metadata/NewFileDatasource.tsx` | Ingest DHIS data values via Excel/CSV | `GET /api/v1/organisation-mappings`, `GET /api/v1/data-elements`, `POST /api/v1/file-datasource` (multipart) | **Real** (Backend connected) |
| `/metadata/indicators` | `pages/metadata/IndicatorBuilder.tsx` | Visual DAG formula indicator editor | `GET /api/v1/data-elements`, `GET /api/v1/indicators`, `POST /api/v1/indicators` | **Real** (Backend connected) |
| `/scheduler` | `pages/SchedulerPage.tsx` | APScheduler task monitoring & management | `GET /api/v1/scheduler/tasks`, `GET /api/v1/scheduler/jobs`, `POST /api/v1/scheduler/jobs`, `POST /api/v1/scheduler/jobs/:id/pause`, `POST /api/v1/scheduler/jobs/:id/resume`, `DELETE /api/v1/scheduler/jobs/:id`, `GET /api/v1/scheduler/jobs/:id/executions` | **Real** (Backend connected) |
| `admin/users` | `pages/account/Users.tsx` | User administration & RBAC | `GET /api/v1/users`, `GET /api/v1/roles`, `POST /api/v1/users`, `PUT /api/v1/users/:id` | **Real** (Backend connected) |
| `*` | `pages/404.tsx` | 404 Fallback page | None | Static UI component |

---

### 5.4 Unrouted or Standalone Files in `frontend/src/pages`
1. `pages/About.tsx`: Simple placeholder: `const About: React.FC = () => <h2>About Page</h2>;`. Unrouted.
2. `pages/Contact.tsx`: Simple placeholder: `const Contact: React.FC = () => <h2>Contact Page</h2>;`. Unrouted.
3. `pages/Terms.tsx`: Static terms and conditions markdown text. Unrouted.
4. `pages/Home.tsx`: Earlier iteration of dataset catalog. Redundant with `Workspace.tsx`.
5. `pages/ResetPassword.tsx`: Implements token-based password reset UI calling `POST /reset-password`. Present in codebase but not directly registered in `App.tsx` routes.
6. `pages/datasets/DatasetFromDb.tsx`: Component for creating datasets from SQL connections (`POST /hub_api/post_db`). Utilized as a child view within dataset workflows.
7. `mock/datasets.ts`: Exports `const mockDatasets: any = []`. Formerly held sample datasets, currently empty array.

---

## 6. Migration Architectural Guidance for Angular 22

Based on this Phase 0 audit, the Angular 22 architecture in `frontend-angular/` must adhere to the following contracts:

1. **Standalone Components & Signals:** Leverage Angular 22 standalone components, signal inputs, signal queries, and resource API (`rxResource` / `resource`) for HTTP requests.
2. **HTTP Interceptor (`auth.interceptor.ts`):**
   - Must set `withCredentials: true` on all outgoing requests to preserve Flask-Login session cookies.
   - Must inspect `authService.token()` signal or local storage (`xaccessToken`) and attach `Authorization: Bearer <token>` when available.
3. **API Client Layer:**
   - Build a generic `CrudService<T>` mirroring `frontend/src/api/crud.ts`, handling the BaseResource query contract (`filter=key:val`, `search=key:val`, `sort=col_asc`, `page=N`, `pagesize=N`, `paging=false`).
4. **Data Grid & Visualization:**
   - ECharts integration using `echarts` in Angular via a dedicated Angular component or directive.
   - Flow DAG diagramming in IndicatorBuilder can be mapped to an Angular-compatible graph visualizer or standalone canvas library.
5. **Form Data Uploads:**
   - Mirror `FormData` construction for file ingestion in Dataset uploads, DHIS2 file datasource ETL, and organization mappings.

---

## 7. Verification Confirmation
- **Audit File Created:** `frontend-angular-baseline-audit.md` (Repository root).
- **Protected Files:** All files in `backend/`, `frontend/`, `docker-compose.yaml`, `my_env.env`, and `.gitignore` remain completely untouched.
- **Git State:** Read-only operations only. Working tree clean.
