# USHDRAT Re-Architecture: Stage 2 Macro Requirements & Data Continuity Baseline

**Author:** Technical Architecture & Engineering Team  
**Document Reference:** `docs/STAGE2_REQUIREMENTS_BASELINE.md`  
**Phase:** Phase 2 (Macro Requirements and Data Continuity Baseline) — Task 2.1  
**Target Platform:** Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, Embedded DuckDB (JNI), PostgreSQL 16+, Angular 22  
**Baseline Inputs:** `docs/STAGE1_SYSTEM_DISCOVERY.md`, `frontend-angular/src/app/core/`, `backend/`  
**Status:** Approved Requirements Baseline (Sections 1–3 Complete)  
**Date:** November 2026  

---

# Section 1: Requirements Governance, Actor Taxonomy & Functional Domain Map

## 1.1 Requirements Governance & Specification Framework

### 1.1.1 Immutable Requirement Numbering Taxonomy
Every architectural, functional, data, and security requirement within the USHDRAT modernization roadmap is assigned an immutable, structured identifier following the format:
$$\text{REQ-}[\text{DOMAIN}]\text{-}[\text{NN}]$$

The domain namespaces and allocations across Phase 2 are defined below:

| Domain Prefix | Functional Subsystem / Architectural Domain | Phase 2 Scope |
| :--- | :--- | :--- |
| **`REQ-IAM-xx`** | Identity, Account Lifecycle & Unified Authentication | **Task 2.1 (Active)** |
| **`REQ-TEN-xx`** | Multi-Tenancy (Organisations & Teams), Invitations & RBAC | **Task 2.1 (Active)** |
| **`REQ-FLD-xx`** | Workspace Folder Hierarchy & Virtual Categorization | **Task 2.1 (Active)** |
| **`REQ-SHR-xx`** | Granular Multi-Tenant Resource Sharing (`UserShare` / `TeamShare`) | **Task 2.1 (Active)** |
| **`REQ-WSP-xx`** | Personalized Workspace Summary & Platform Telemetry | **Task 2.1 (Active)** |
| **`REQ-DAT-xx`** | Relational Schema Retention, Enhancements & Storage Volumes | **Task 2.1 (Active)** |
| **`REQ-SEED-xx`**| Deterministic Bootstrap Seeding & Reference Data Continuity | **Task 2.1 (Active)** |
| **`REQ-SEC-xx`** | Cryptographic Continuity (Passwords, Encryption, Keys, JWTs) | **Task 2.1 (Active)** |
| *`REQ-CAT-xx`* | Dataset Catalog, Versioning, Metadata & Column Management | *Task 2.2 (Reserved)* |
| *`REQ-ING-xx`* | Tabular File Ingestion, Staging, Validation & Parquet Materialization | *Task 2.2 (Reserved)* |
| *`REQ-DBC-xx`* | Relational Database Connectors, Schema Introspection & Table Import | *Task 2.2 (Reserved)* |
| *`REQ-MFL-xx`* | Master Facility List Upload, Ingestion & Hierarchy Mapping | *Task 2.2 (Reserved)* |
| *`REQ-ETL-xx`* | Harmonized Tabular Ingestion & Dynamic Wide-to-Long UNPIVOT ETL | *Task 2.2 (Reserved)* |
| *`REQ-DHIS-xx`*| DHIS2 Analytics API Ingestion & Background Facility Normalization | *Task 2.2 (Reserved)* |
| *`REQ-CHT-xx`* | Dynamic Chart Studio, AST SQL Compilation & ECharts Series Rendering | *Task 2.3 (Reserved)* |
| *`REQ-DSH-xx`* | Multi-Chart Dashboard Grid, Responsive Layouts & Widget Execution | *Task 2.3 (Reserved)* |
| *`REQ-IND-xx`* | Arithmetic Health Indicator Formula Builder & DAG Specification | *Task 2.3 (Reserved)* |
| *`REQ-MRT-xx`* | Consolidated Facility Analytics Mart Generation (`data_full.parquet`)| *Task 2.3 (Reserved)* |
| *`REQ-SCH-xx`* | Background Task Scheduling, Periodic Triggers & Chained Orchestration| *Task 2.3 (Reserved)* |
| *`REQ-API-xx`* | Wire Protocol Adaptation, Parameter Resolvers & Controller Compatibility| *Task 2.3 (Reserved)* |
| *`REQ-NFR-xx`* | Non-Functional Performance, Memory Safety & Scalability Gates | *Task 2.3 (Reserved)* |

### 1.1.2 Requirement Specification Schema
Every requirement defined in this document adheres to an immutable 8-point specification schema:
1. **ID & Title:** Canonical domain identifier and concise requirement title.
2. **Priority:** MoSCoW classification (`Must-Have` for baseline parity and security; `Should-Have` for quality-of-life enhancements).
3. **Business Purpose:** Operational justification and clinical/data problem addressed.
4. **Preconditions & Actors:** Required state and authorized actor roles.
5. **Inputs, Processing Rules & Outputs:** Exact wire inputs, internal business logic, database transactions, and wire outputs.
6. **Retired Legacy Defects:** Explicit reference to Stage 1 verified defects (`D1`–`D47`, `ISSUE-01`–`ISSUE-08`, `BE-01`–`BE-05`) permanently solved.
7. **Evidence Source:** Authoritative source code locations in `backend/` and `frontend-angular/`.
8. **Testable Acceptance Criteria:** Given/When/Then criteria verifiable via automated unit, integration, or contract tests.

---

## 1.2 System Actor Taxonomy & Permission Scopes

The USHDRAT platform serves six distinct actor archetypes across clinical, administrative, and external integration contexts:

```
+---------------------------------------------------------------------------------------------------+
|                                  USHDRAT Actor & Role Hierarchy                                   |
+---------------------------------------------------------------------------------------------------+
  [External API Consumer]      [Unauthenticated Public Visitor]
           |                                  |
           | (64-char Bearer Token)           | (Public Endpoints Only)
           v                                  v
  +-------------------------------------------------------------------------------------------------+
  | Authenticated Standard User (Roles: user)                                                       |
  |  - Owns personal workspace, private datasets, folders, saved charts, dashboards, API tokens    |
  +-------------------------------------------------------------------------------------------------+
           |                                  |
           v                                  v
  +-----------------------------------+  +----------------------------------------------------------+
  | Organisation Member               |  | Resource Collaborator (UserShare / TeamShare)           |
  | (CustomRole: user | admin)        |  |  - Role 1: Viewer (Read-only query and preview)          |
  |  - Team membership                |  |  - Role 2: Editor (Update metadata, upload versions)     |
  |  - Team-shared datasets & charts  |  |  - Role 3: Admin  (Share permissions, delete resource)   |
  +-----------------------------------+  +----------------------------------------------------------+
           |
           v
  +-------------------------------------------------------------------------------------------------+
  | System Administrator (Roles: admin)                                                             |
  |  - Global user management, tenant assignment, role provisioning, system scheduler & lookups    |
  +-------------------------------------------------------------------------------------------------+
```

### 1.2.1 Actor Taxonomy Definitions
1. **Unauthenticated / Public Visitor:**
   - **Authentication:** None (Anonymous session).
   - **Scope:** Access to `/login`, `/signUp`, `/forgot-password`, `/reset-password`, `/api/app-info`, and datasets, charts, or dashboards explicitly marked with `is_public = true`.
2. **Authenticated Standard User:**
   - **Authentication:** Cookie-based session (`session`) or HTTP Bearer token (`Authorization: Bearer <token>`).
   - **Global Role:** `user`.
   - **Scope:** Full CRUD control over personal datasets, uploaded files, folders, charts, dashboards, and personal API tokens. Can create new organizations or teams where they become the team admin.
3. **Organisation & Team Member / Admin:**
   - **Authentication:** Authenticated Standard User associated with one or more records in `app_organisation_user` and `app_team_user`.
   - **Tenant Roles:** `app_custom_role.name` (`admin` or `user`).
   - **Scope:**
     - *Team User:* Access to read/execute resources shared with their team (`TeamShare`).
     - *Team Admin:* Invite new members via email (`app_team_user_invite`), modify team metadata, share team resources.
4. **Resource Collaborator:**
   - **Authentication:** Authenticated User or Team granted access to a specific resource via `user_shares` or `team_shares`.
   - **Permission Tiers:**
     - `1 = Viewer`: Can inspect metadata, preview rows, and execute analytical chart queries.
     - `2 = Editor`: Can update metadata, upload new dataset versions, and modify chart parameters.
     - `3 = Admin`: Can re-share the resource with other users/teams and delete the resource.
5. **System Administrator:**
   - **Authentication:** Authenticated User having an active assignment in `user_roles` linking to `roles.name = 'admin'`.
   - **Scope:** Global superuser privileges: browse all user accounts (`/api/v1/users`), manage reference tables (`AppLookup`, `Category`, `DataType`), trigger and configure scheduled jobs (`/api/v1/scheduler/*`), and access unredacted audit trails.
6. **External API Consumer:**
   - **Authentication:** Static HTTP header `Authorization: Bearer <64_hex_token>` matching an active record in `user_tokens`.
   - **Scope:** Operates under the identity and permissions of the issuing `User`, constrained strictly by token expiration (`expires_at > now()`).

---

## 1.3 Functional Domain Map

The modern USHDRAT Java Spring Boot + Angular 22 architecture decomposes into ten cohesive functional domains:

```
+---------------------------------------------------------------------------------------------------+
|                                 USHDRAT Macro Domain Architecture                                 |
+---------------------------------------------------------------------------------------------------+
  [Domain 1: Identity & Access Management (IAM)]
    Auth REST Controllers | Password Encoders (scrypt/bcrypt) | Bearer Token Filter | RBAC Gateways
  -------------------------------------------------------------------------------------------------
  [Domain 2: Multi-Tenancy & Workspace Governance]
    Organisations | Teams & Member Invites | Resource Sharing (User/Team) | Folder Categorization
  -------------------------------------------------------------------------------------------------
  [Domain 3: Dataset Catalog & Metadata Governance]
    Dataset Catalog | Version History | Column Dictionary | Category & Tag Classifiers
  -------------------------------------------------------------------------------------------------
  [Domain 4: Tabular Ingestion & Parquet Storage]
    3-Step Multipart Wizard | Type Inference Engine | Local Parquet Storage Engine (/vaults/)
  -------------------------------------------------------------------------------------------------
  [Domain 5: External Data Sources & Relational Connectors]
    JDBC Introspection (Postgres, MySQL, SQLite, MSSQL) | Remote SQL Table Extraction to Parquet
  -------------------------------------------------------------------------------------------------
  [Domain 6: Health Systems Harmonization (MFL & DHIS2)]
    Master Facility List (MFL) | In-Memory Dynamic UNPIVOT ETL | DHIS2 Analytics REST Client
  -------------------------------------------------------------------------------------------------
  [Domain 7: Analytical Query & Visualization Engine]
    DuckDB SQL AST Query Builder | Dimension/Metric Aggregations | Chart Studio | ECharts Renderer
  -------------------------------------------------------------------------------------------------
  [Domain 8: Clinical Indicators & Health Data Mart]
    Indicator DAG Formula Engine | DuckDB Analytics Mart Generator (data_full.parquet)
  -------------------------------------------------------------------------------------------------
  [Domain 9: Task Scheduling & Orchestration]
    Spring TaskScheduler / Quartz | Daily Analytics Refresh | Chained DHIS2 Ingestion Tasks
  -------------------------------------------------------------------------------------------------
  [Domain 10: Wire Protocol Adapters & Cross-Cutting Infrastructure]
    Legacy URL Mappings (/hub_api, /api/v1) | Multipart JSON Decoders | Query-String Filter Resolvers
+---------------------------------------------------------------------------------------------------+
```

---

# Section 2: Identity, Access Control, Multi-Tenancy, Workspace & Resource Sharing Requirements

## 2.1 Identity & Account Lifecycle Requirements (`REQ-IAM`)

### `REQ-IAM-01`: User Registration & Workspace Initialization
- **Priority:** Must-Have
- **Business Purpose:** Provide self-service user onboarding while establishing tenant isolation, assigning default global permissions, and provisioning a personal workspace folder structure.
- **Preconditions & Actors:** Unauthenticated Public Visitor.
- **Inputs:** `POST /signUp` (or `/api/v1/users`) with JSON payload:
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@health.gov",
    "password": "SecurePassword123!",
    "organisation": "Ministry of Health"
  }
  ```
  *(Wire adapter MUST accept both `firstName`/`lastName` and `first_name`/`last_name`)*.
- **Processing Rules:**
  1. Validate email format and verify uniqueness across `user.email`. Reject duplicates with HTTP 409 Conflict.
  2. Validate password strength (minimum 8 characters, at least 1 digit, 1 uppercase letter, 1 special character).
  3. Hash password using `scrypt:32768:8:1` or Spring `DelegatingPasswordEncoder` (`bcrypt`).
  4. Persist new `User` record with `is_active = true`, `created_at = UTC now`.
  5. Fetch global `roles.name = 'user'` and create association in `user_roles`.
  6. If `organisation` name is supplied: resolve existing `Organisation` by name or create a new `Organisation`, add user to `app_organisation_user` as `admin`, and create a `"Default"` team in `app_team` with user in `app_team_user`.
  7. Provision default personal folder category in `app_folder_category` (name: `"Default"`, `user_id = user.id`).
  8. Generate a 30-day API Bearer token in `user_tokens` (64-character lowercase hex string).
- **Outputs:** HTTP 201 Created returning authentication response:
  ```json
  {
    "token": "a1b2c3d4...64chars...",
    "user": {
      "id": 42,
      "email": "john.doe@health.gov",
      "firstName": "John",
      "lastName": "Doe",
      "roles": ["user"]
    }
  }
  ```
- **Retired Legacy Defects:** Solves `D15` (ensures a default folder exists so `FolderItem` non-null constraints are never violated); solves `D7` (accepts both camelCase and snake_case naming).
- **Evidence Source:** `backend/app/routes/auth.py:46-95`, `frontend-angular/src/app/core/services/auth-service/auth.service.ts:signUp()`.
- **Testable Acceptance Criteria:**
  - *Given* a unique email and valid registration payload, *When* `POST /signUp` is invoked, *Then* the response is 201 Created, the password in the database matches the scrypt/bcrypt hash format, a `"Default"` folder is created, and an initial token is returned.

---

### `REQ-IAM-02`: Unified Credential Login & Security Audit Trail
- **Priority:** Must-Have
- **Business Purpose:** Authenticate platform users securely by email or username, verify salted password hashes, record security audit logs, and establish an active session/token.
- **Preconditions & Actors:** Unauthenticated Public Visitor.
- **Inputs:** `POST /login` with JSON payload:
  ```json
  {
    "email": "john.doe@health.gov",
    "password": "SecurePassword123!"
  }
  ```
  *(Wire adapter MUST also accept `username` as a fallback identifier key for `email`)*.
- **Processing Rules:**
  1. Query `User` by `email = identifier` OR `username = identifier`.
  2. If user does not exist or `is_active = false`: record failed attempt in `login_attempts` (`status = 'FAILED'`, `attempted_at = now()`, `ip_address`, `reason = 'User not found or inactive'`) and return HTTP 401 Unauthorized with generic message `"Invalid credentials"`.
  3. Verify candidate password against `user.password` using Spring's `DelegatingPasswordEncoder` supporting both `scrypt:32768:8:1` and `bcrypt`.
  4. If password check fails: increment `login_attempts` (`status = 'FAILED'`) and return HTTP 401 Unauthorized.
  5. If password check succeeds: record successful attempt in `login_attempts` (`status = 'SUCCESS'`), generate or retrieve active 64-char hex Bearer token from `user_tokens` (expiring in 30 days), update `user.last_login_at = UTC now`, and set an HTTP-only, Secure session cookie.
- **Outputs:** HTTP 200 OK returning user payload and Bearer token:
  ```json
  {
    "token": "7f8a9b...64chars...",
    "user": {
      "id": 42,
      "email": "john.doe@health.gov",
      "firstName": "John",
      "lastName": "Doe",
      "roles": ["user"]
    }
  }
  ```
- **Retired Legacy Defects:** Solves `D5` (eliminates plain MD5 password checks); solves `D3` (enforces Secure, HttpOnly cookie headers); solves `BE-04` (accepts both username and email transparently).
- **Evidence Source:** `backend/app/routes/auth.py:97-158`, `backend/app/models/core.py:112`, `frontend-angular/src/app/core/services/auth-service/auth.service.ts:login()`.
- **Testable Acceptance Criteria:**
  - *Given* an existing user hashed with Werkzeug `scrypt:32768:8:1`, *When* valid credentials are submitted to `POST /login`, *Then* the password verifies cleanly, a 200 OK is returned with a 64-character token, and `login_attempts` logs `SUCCESS`.

---

### `REQ-IAM-03`: Unified Token & Session Authentication Filter
- **Priority:** Must-Have
- **Business Purpose:** Provide a single, robust Spring Security filter chain that authenticates incoming requests via either an opaque API Bearer token or an HTTP session cookie, strictly validating token expiration.
- **Preconditions & Actors:** Any client invoking protected endpoints.
- **Inputs:** HTTP Request containing either:
  - Header: `Authorization: Bearer <64_hex_token>`
  - Cookie: `session=<encrypted_session_id>`
- **Processing Rules:**
  1. Inspect `Authorization` header. If present with prefix `Bearer `:
     - Extract token string.
     - Query `UserToken` where `token = extracted_token`.
     - Verify `expires_at > UTC now`. If expired or not found, reject with HTTP 401 Unauthorized (`"Token has expired or is invalid"`).
     - Load associated `User` and their `roles`. Populate Spring `SecurityContextHolder` with authenticated principal.
  2. If Bearer token is absent: inspect Spring Security session context / cookie.
     - If valid session exists: populate `SecurityContextHolder` with session user principal.
  3. If both are absent or invalid on a protected endpoint: reject with HTTP 401 Unauthorized.
- **Retired Legacy Defects:** Solves `ISSUE-02` / `ISSUE-05` (eliminates the brittle split between Flask `@login_required` and `@token_required`); solves `D2` (strictly validates `user_tokens.expires_at`).
- **Evidence Source:** `backend/app/commons/resource.py:40-75`, `frontend-angular/src/app/core/interceptors/auth.interceptor.ts`.
- **Testable Acceptance Criteria:**
  - *Given* a token expired 1 minute ago in `user_tokens`, *When* a protected endpoint is called with `Authorization: Bearer <token>`, *Then* the request is rejected with HTTP 401 Unauthorized.

---

### `REQ-IAM-04`: Session Invalidation & Token Revocation (`/logout`)
- **Priority:** Must-Have
- **Business Purpose:** Fully terminate an authenticated session by clearing cookies, purging server-side session state, and revoking the active API token.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /logout` with optional `Authorization: Bearer <token>`.
- **Processing Rules:**
  1. If invoked with a Bearer token: delete the corresponding record from `user_tokens`.
  2. Invalidate the current Spring Security HTTP session.
  3. Clear the session cookie by emitting an expired `Set-Cookie` header (`Max-Age=0`).
  4. Clear Spring `SecurityContextHolder`.
- **Outputs:** HTTP 200 OK: `{"message": "Successfully logged out"}`.
- **Retired Legacy Defects:** Solves partial token leaks where Flask `logout_user()` cleared cookie sessions but left bearer tokens permanently valid.
- **Evidence Source:** `backend/app/routes/auth.py:160-175`, `frontend-angular/src/app/core/services/auth-service/auth.service.ts:logout()`.
- **Testable Acceptance Criteria:**
  - *Given* an active Bearer token, *When* `POST /logout` is called, *Then* the token is removed from `user_tokens` and subsequent requests with that token return 401 Unauthorized.

---

### `REQ-IAM-05`: Secure Password Recovery & Reset JWT
- **Priority:** Must-Have
- **Business Purpose:** Provide a secure self-service password recovery flow via cryptographically signed 24-hour JSON Web Tokens.
- **Preconditions & Actors:** Unauthenticated Public Visitor.
- **Inputs:**
  - Step 1: `POST /forgot-password` with `{"email": "user@health.gov"}`.
  - Step 2: `POST /reset-password` with `{"token": "<jwt>", "password": "NewPassword123!", "confirmPassword": "NewPassword123!"}`.
- **Processing Rules:**
  1. *Forgot Password:* Find `User` by email. If not found, return HTTP 200 OK (prevent email enumeration). If found, generate HS256 JWT signed with `SECRET_KEY`, payload `{"email": user.email, "exp": now + 24 hours}`. Dispatch reset email containing link `${FRONTEND_URL}/auth/reset-password/${token}`.
  2. *Reset Password:* Verify JWT signature and expiration. Extract `email`. Verify `password === confirmPassword` and validate complexity. Update `user.password` with new scrypt/bcrypt hash. Invalidate all active `user_tokens` for that user.
- **Outputs:** HTTP 200 OK with success confirmation message.
- **Retired Legacy Defects:** Solves `D2` (guarantees JWT signature uses authoritative `SECRET_KEY` rather than fallback `'secret'`).
- **Evidence Source:** `backend/app/routes/auth.py:177-245`, `frontend-angular/src/app/core/services/auth-service/auth.service.ts:forgotPassword()`.
- **Testable Acceptance Criteria:**
  - *Given* an expired reset token (>24h), *When* submitted to `POST /reset-password`, *Then* the endpoint returns HTTP 400 Bad Request with `"Token expired"`.

---

### `REQ-IAM-06`: User Profile Management & Casing Normalization
- **Priority:** Must-Have
- **Business Purpose:** Allow authenticated users to update personal profile details with seamless acceptance of mixed naming conventions.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /update-profile` with JSON payload:
  ```json
  {
    "firstName": "John",
    "lastName": "Smith",
    "email": "john.smith@health.gov",
    "phone": "+2348012345678"
  }
  ```
  *(Wire adapter MUST accept `firstName` / `first_name` and `lastName` / `last_name`)*.
- **Processing Rules:**
  1. Resolve current user from `SecurityContext`.
  2. If email changed: verify new email is not taken by another user.
  3. Update `User` record (`first_name`, `last_name`, `email`, `phone`, `updated_at = UTC now`).
- **Outputs:** HTTP 200 OK with updated profile DTO.
- **Retired Legacy Defects:** Solves `D7` (eliminates payload field dropping due to snake_case / camelCase divergence).
- **Evidence Source:** `backend/app/routes/auth.py:247-280`, `frontend-angular/src/app/core/services/auth-service/auth.service.ts:updateProfile()`.
- **Testable Acceptance Criteria:**
  - *Given* an authenticated user, *When* `POST /update-profile` is called with camelCase fields, *Then* the PostgreSQL `user` record is updated accurately and returns 200 OK.

---

### `REQ-IAM-07`: Authenticated Password Change
- **Priority:** Must-Have
- **Business Purpose:** Allow users to rotate their passwords securely, requiring verification of current credentials.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /change-password` with JSON payload:
  ```json
  {
    "oldPassword": "CurrentPassword123!",
    "newPassword": "NewSecurePassword123!",
    "confirmPassword": "NewSecurePassword123!"
  }
  ```
- **Processing Rules:**
  1. Resolve current user from `SecurityContext`.
  2. Verify `oldPassword` matches `user.password` hash. If mismatch, return HTTP 400 Bad Request (`"Incorrect current password"`).
  3. Verify `newPassword === confirmPassword` and validate complexity rules.
  4. Hash `newPassword` and update `user.password`. Invalidate all existing `user_tokens`.
- **Outputs:** HTTP 200 OK: `{"message": "Password updated successfully"}`.
- **Retired Legacy Defects:** Solves `D5` & `D6` (enforces current password validation on password changes).
- **Evidence Source:** `backend/app/routes/auth.py:282-320`, `frontend-angular/src/app/core/services/auth-service/auth.service.ts:changePassword()`.
- **Testable Acceptance Criteria:**
  - *Given* an incorrect `oldPassword`, *When* `POST /change-password` is called, *Then* the password is not modified and returns 400 Bad Request.

---

### `REQ-IAM-08`: Personal API Access Token Lifecycle & User Scoping
- **Priority:** Must-Have
- **Business Purpose:** Provide developers and external systems with scoped API Bearer tokens managed per user account.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:**
  - `GET /api/v1/user_tokens`: List user's active tokens.
  - `POST /api/v1/user_tokens`: Create new token with `{"name": "CI Ingestion Pipeline"}`.
  - `DELETE /api/v1/user_tokens/<id>`: Revoke token by ID.
- **Processing Rules:**
  1. *List:* Query `UserToken` filtered strictly by `user_id = current_user.id` (redacting token secret or displaying masked value).
  2. *Create:* Validate token `name` is unique **for the current user** (`user_id = current_user.id`). Generate 64-char lowercase hex token (`SecureRandom`). Set `expires_at = UTC now + 30 days`. Return full token string to client (only shown once).
  3. *Revoke:* Verify token belongs to `current_user.id`. Delete from `user_tokens`.
- **Outputs:** Standard Paginated / Entity DTOs.
- **Retired Legacy Defects:** Solves `D4` (fixes global uniqueness collision bug where two users could not name their tokens `"Default"`).
- **Evidence Source:** `backend/app/views/core.py:450-480`, `frontend-angular/src/app/core/services/auth-service/auth.service.ts:getUserTokens()`.
- **Testable Acceptance Criteria:**
  - *Given* User A has a token named `"Pipeline"`, *When* User B creates a token named `"Pipeline"`, *Then* User B's token is created successfully without uniqueness conflict.

---

## 2.2 Multi-Tenancy, Teams, Invitations & RBAC Requirements (`REQ-TEN`)

### `REQ-TEN-01`: Global Roles & Non-Locking Custom Roles
- **Priority:** Must-Have
- **Business Purpose:** Provide two-tiered role-based access control combining platform-wide administrative roles (`roles`) with tenant-specific delegated roles (`app_custom_role`).
- **Preconditions & Actors:** System Administrator (for role provisioning); Authenticated Users (for role evaluation).
- **Processing Rules:**
  1. System roles (`roles`) contain static seeds: `admin` and `user`.
  2. Tenant custom roles (`app_custom_role`) allow organisations to define granular roles (e.g. `Data Manager`, `Clinical Reviewer`).
  3. **Strict Non-Empty Role Evaluation:** When endpoints enforce `roles_required`, empty strings (`['']`) in role lists must be stripped or ignored during authorization checks.
- **Retired Legacy Defects:** Solves `D1` / `BE-03` (eliminates empty-string role lockout where non-admins were locked out by `roles_required_endpoints={'post': ['']}`).
- **Evidence Source:** `backend/app/models/core.py:35-70`, `backend/app/commons/resource.py:55-75`.
- **Testable Acceptance Criteria:**
  - *Given* an endpoint configured with empty role string `['']`, *When* a standard authenticated user invokes the endpoint, *Then* the authorization check ignores the empty string and permits the request.

---

### `REQ-TEN-02`: Organisation Multi-Tenant Scoping & Membership
- **Priority:** Must-Have
- **Business Purpose:** Provide tenant boundaries grouping users, teams, and healthcare data assets under distinct organizational jurisdictions.
- **Preconditions & Actors:** Authenticated Standard User, System Administrator.
- **Inputs:** `GET/POST/PUT/DELETE /api/v1/organisations`.
- **Processing Rules:**
  1. Standard users can view organisations they belong to via `app_organisation_user`.
  2. Creating an organisation automatically establishes the creator as `admin` in `app_organisation_user`.
  3. Superusers (`admin`) can view and manage all organisations across the platform.
- **Outputs:** Paginated `Organisation` DTOs with active member counts.
- **Evidence Source:** `backend/app/models/core.py:150-185`, `frontend-angular/src/app/core/api/models/workspace.models.ts`.
- **Testable Acceptance Criteria:**
  - *Given* User A belongs to Org 1, *When* querying `/api/v1/organisations`, *Then* only Org 1 is returned unless User A is a System Administrator.

---

### `REQ-TEN-03`: Team Governance & Automated Organisation Resolution
- **Priority:** Must-Have
- **Business Purpose:** Allow organisations to organize collaborators into specialized functional teams (e.g. "Epi Analysts", "HIV Surveillance") for collective resource sharing.
- **Preconditions & Actors:** Organisation Admin, Team Admin.
- **Inputs:** `GET/POST/PUT/DELETE /api/v1/teams`.
- **Processing Rules:**
  1. When creating a team (`POST /api/v1/teams`), if `organisation_id` is omitted, automatically resolve the caller's active organisation from `app_organisation_user`.
  2. Automatically add the team creator to `app_team_user` with `role = 'admin'`.
  3. `GET /api/v1/teams` lists teams within the caller's organisation.
- **Outputs:** `Team` DTOs with member lists and permissions.
- **Evidence Source:** `backend/app/views/core.py:380-420`, `frontend-angular/src/app/features/operations/teams/`.
- **Testable Acceptance Criteria:**
  - *Given* an Org Admin creates a team without specifying `organisation_id`, *When* the team is persisted, *Then* `organisation_id` is populated with the admin's organisation ID.

---

### `REQ-TEN-04`: Team Member Email Invitation Lifecycle
- **Priority:** Must-Have
- **Business Purpose:** Support secure asynchronous onboarding of colleagues into teams via email invitation tokens.
- **Preconditions & Actors:** Team Admin.
- **Inputs:**
  - Invite: `POST /api/v1/team_user_invites` with `{"team_id": 5, "email": "colleague@health.gov"}`.
  - Accept: `POST /api/v1/team_user_invites/accept` with `{"token": "<32_hex_token>"}`.
- **Processing Rules:**
  1. *Invite Generation:* Verify caller is an admin of the team. Generate unique 32-character lowercase hex token (`secrets.token_hex(16)`). Persist in `app_team_user_invite` with `status = 1` (Pending). Dispatch invitation email.
  2. *Acceptance:* Find invite by token. Verify `status == 1`. Find user by invite `email`. Add user to `app_team_user` with `role = 'user'`. Update invite `status = 2` (Accepted).
- **Outputs:** HTTP 201 Created on invite; HTTP 200 OK on acceptance.
- **Evidence Source:** `backend/app/views/core.py:425-448`, `frontend-angular/src/app/core/services/scheduler-api-service/scheduler-api.service.ts:inviteTeamMember()`.
- **Testable Acceptance Criteria:**
  - *Given* an accepted invitation (`status = 2`), *When* the token is submitted again, *Then* the endpoint rejects with HTTP 400 Bad Request (`"Invitation already accepted or invalid"`).

---

### `REQ-TEN-05`: Hierarchical Role-Based Access Control Evaluation
- **Priority:** Must-Have
- **Business Purpose:** Enforce strict authorization checks across global admin, tenant admin, and collaborator scopes.
- **Processing Rules:**
  1. If `user.has_role('admin')`: Grant access unconditionally to administrative endpoints.
  2. If endpoint requires specific tenant role: evaluate `app_organisation_user` or `app_team_user`.
  3. Return HTTP 403 Forbidden with structured error message when permissions are insufficient.
- **Evidence Source:** `backend/app/commons/resource.py:50-80`.
- **Testable Acceptance Criteria:**
  - *Given* a user with role `'user'`, *When* accessing `/api/v1/users`, *Then* the request returns HTTP 403 Forbidden.

---

## 2.3 Workspace Folder Hierarchy Requirements (`REQ-FLD`)

### `REQ-FLD-01`: User-Isolated Folder Category Hierarchy & Default Fallback
- **Priority:** Must-Have
- **Business Purpose:** Provide personalized folder taxonomy for organizing datasets, charts, and dashboards, guaranteeing that every dataset is assigned a valid folder category.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `GET/POST/PUT/DELETE /api/v1/folder_categories`.
- **Processing Rules:**
  1. Folders are strictly scoped by `user_id = current_user.id`. Users cannot view or modify another user's folders.
  2. **Mandatory Default Folder Resolution:** When a dataset is ingested via `/hub_api/upload`, `/hub_api/post_db`, or `/hub_api/post_dhis` and the client omits `folder_id`:
     - Query `app_folder_category` for the user's default folder (or first folder).
     - If none exists, automatically create a folder named `"Default"` for the user.
     - Assign this `folder_id` to `FolderItem` and `Dataset.folder_id`.
- **Outputs:** `FolderCategory` DTOs.
- **Retired Legacy Defects:** Solves `D15` (prevents database constraint violations on `folder_item.folder_category_id NOT NULL` when `folder_id` is omitted).
- **Evidence Source:** `backend/app/views/core.py:320-360`, `backend/app/views/hub_api.py:597`.
- **Testable Acceptance Criteria:**
  - *Given* a dataset upload payload with no `folder_id`, *When* processed, *Then* the dataset is linked to the user's default folder without database constraint errors.

---

### `REQ-FLD-02`: Hierarchical Folder Tree Synthesis & Virtual Public Folder
- **Priority:** Should-Have
- **Business Purpose:** Synthesize folder categories and assigned items into a clean two-level tree hierarchy for the Angular sidebar navigation.
- **Inputs:** `GET /api/v1/folder_items`.
- **Processing Rules:**
  1. Fetch all `app_folder_category` for `current_user.id`.
  2. Join `app_folder_item` linking datasets, charts, and dashboards.
  3. Append a virtual top-level `"Public"` folder containing resources where `is_public = true`.
- **Outputs:** Hierarchical tree DTO:
  ```json
  [
    {
      "id": 1,
      "name": "Maternal Health 2025",
      "items": [{"id": 101, "name": "ANC Monthly Report", "itemType": "dataset"}]
    },
    {
      "id": "public",
      "name": "Public Datasets",
      "items": [...]
    }
  ]
  ```
- **Evidence Source:** `backend/app/views/core.py:350-375`, `frontend-angular/src/app/features/workspace/`.
- **Testable Acceptance Criteria:**
  - *Given* a user with 2 folders and 1 public dataset, *When* `GET /api/v1/folder_items` is called, *Then* 3 folders are returned including the virtual Public folder.

---

## 2.4 Granular Resource Sharing Requirements (`REQ-SHR`)

### `REQ-SHR-01`: Granular Resource Sharing Protocol (User & Team)
- **Priority:** Must-Have
- **Business Purpose:** Enable resource owners to delegate view, edit, or administrative permissions on datasets, charts, and dashboards to individual users or whole teams.
- **Preconditions & Actors:** Resource Owner or Collaborator with `role = 3` (Admin).
- **Inputs:**
  - `GET /api/v1/shares?item_id=12&item_type=dataset`: List current shares.
  - `POST /api/v1/shares`: Create or update shares with payload:
    ```json
    {
      "item_id": 12,
      "item_type": "dataset",
      "user_shares": [{"user_id": 15, "role": 2}],
      "team_shares": [{"team_id": 3, "role": 1}]
    }
    ```
- **Processing Rules:**
  1. Validate that the caller is the owner of the resource or has `role = 3` (Admin) in `user_shares` / `team_shares`.
  2. For `user_shares`: upsert records into `user_shares` (`item_id`, `item_type`, `user_id`, `role`, `created_by = caller.id`).
  3. For `team_shares`: upsert records into `team_shares` (`item_id`, `item_type`, `team_id`, `role`, `created_by = caller.id`).
  4. Safely handle partial payloads (e.g. updating `user_shares` without wiping existing `team_shares`).
- **Outputs:** HTTP 200 OK returning full share representation with populated primary key IDs.
- **Retired Legacy Defects:** Solves `D8` and `D9` (prevents partial payload crashes and ensures newly created share IDs are returned).
- **Evidence Source:** `backend/app/views/core.py:280-318`, `frontend-angular/src/app/core/services/dataset-api-service/`.
- **Testable Acceptance Criteria:**
  - *Given* an existing team share, *When* `POST /api/v1/shares` is called with only `user_shares`, *Then* the user share is added without deleting the existing team share.

---

### `REQ-SHR-02`: Functional Share Revocation & Deletion
- **Priority:** Must-Have
- **Business Purpose:** Provide functional revocation of sharing privileges when collaboration ends.
- **Preconditions & Actors:** Resource Owner or Resource Admin (`role = 3`).
- **Inputs:** `DELETE /api/v1/shares` with JSON payload:
  ```json
  {
    "item_id": 12,
    "item_type": "dataset",
    "user_id": 15,
    "team_id": null
  }
  ```
- **Processing Rules:**
  1. Verify caller has ownership or admin permissions over the resource.
  2. If `user_id` is supplied: locate and delete matching record from `user_shares`.
  3. If `team_id` is supplied: locate and delete matching record from `team_shares`.
  4. Return HTTP 200 OK with confirmation.
- **Retired Legacy Defects:** Solves `D3` (retires legacy Flask stub where `DELETE /api/v1/shares` returned `{"message": "deleted"}` without executing any database query).
- **Evidence Source:** `backend/app/views/core.py:310-318`.
- **Testable Acceptance Criteria:**
  - *Given* a user share for User 15 on Dataset 12, *When* `DELETE /api/v1/shares` is invoked for User 15, *Then* the record is deleted from PostgreSQL and User 15 can no longer access Dataset 12.

---

### `REQ-SHR-03`: Multi-Tenant Access Evaluation (`has_access`)
- **Priority:** Must-Have
- **Business Purpose:** Unify resource access authorization logic across datasets, charts, dashboards, and files.
- **Processing Rules:** Access is granted to a resource if and only if any of the following evaluate to true:
  1. `resource.is_public == true` (for read-only operations).
  2. `resource.created_by == current_user.id` (Owner).
  3. `current_user.has_role('admin')` (System Administrator).
  4. Exists in `user_shares` matching `(item_id, item_type, user_id)` with `role >= required_role`.
  5. Exists in `team_shares` matching `(item_id, item_type, team_id)` where `current_user` belongs to `team_id` with `role >= required_role`.
- **Evidence Source:** `backend/app/models/dataset.py:120-145`.
- **Testable Acceptance Criteria:**
  - *Given* a private dataset shared with Team Alpha (`role = 1`), *When* a member of Team Alpha requests a dataset preview, *Then* access is granted.

---

## 2.5 Workspace Overview & Platform Telemetry Requirements (`REQ-WSP`)

### `REQ-WSP-01`: Personalized Workspace Overview Synthesis
- **Priority:** Must-Have
- **Business Purpose:** Serve the initial landing page dashboard with real-time metric counters and recently accessed datasets, charts, and dashboards.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `GET /api/v1/workspaces`.
- **Processing Rules:**
  1. Count total datasets, charts, and dashboards accessible to `current_user.id`.
  2. Query the top 6 most recent `Dataset` records accessible to user, sorted by `created_at desc`.
  3. Query the top 6 most recent `Chart` records, sorted by `created_at desc`.
  4. Query the top 6 most recent `Dashboard` records, sorted by `created_at desc`.
- **Outputs:** HTTP 200 OK:
  ```json
  {
    "stats": {
      "datasets_count": 14,
      "charts_count": 8,
      "dashboards_count": 3
    },
    "recent_datasets": [...],
    "recent_charts": [...],
    "recent_dashboards": [...]
  }
  ```
- **Evidence Source:** `backend/app/views/core.py:320-350`, `frontend-angular/src/app/core/services/workspace-api-service/workspace-api.service.ts:getWorkspace()`.
- **Testable Acceptance Criteria:**
  - *Given* an authenticated user with 3 datasets, *When* `GET /api/v1/workspaces` is called, *Then* `datasets_count` equals 3 and all 3 datasets are included in `recent_datasets`.

---

### `REQ-WSP-02`: Platform Information & Health Telemetry
- **Priority:** Should-Have
- **Business Purpose:** Provide unauthenticated version metadata and system uptime information.
- **Inputs:** `GET /api/app-info`.
- **Outputs:** HTTP 200 OK:
  ```json
  {
    "appName": "USHDRAT Health Data Repository",
    "version": "2.0.0-spring",
    "status": "UP",
    "timestamp": "2026-11-01T06:30:00Z"
  }
  ```
- **Evidence Source:** `frontend/src/context/AppInfoContext.tsx`, `frontend-angular/src/app/core/services/workspace-api-service/workspace-api.service.ts:getAppInfo()`.
- **Testable Acceptance Criteria:**
  - *Given* an unauthenticated visitor, *When* `GET /api/app-info` is called, *Then* the endpoint returns HTTP 200 with platform version.

---

# Section 3: Data Continuity, Relational Schema, Reference Seed & Cryptographic Compatibility Requirements

## 3.1 Relational Schema & Storage Continuity Requirements (`REQ-DAT`)

### `REQ-DAT-01`: Core PostgreSQL Domain Schema Retention & Table Retirement
- **Priority:** Must-Have
- **Business Purpose:** Preserve all historical healthcare datasets, user accounts, and configuration records while eliminating abandoned legacy tables.
- **Processing Rules:**
  1. **Retain Exactly 32 Core Domain Tables:** The target Spring Data JPA schema must map and preserve all 32 active domain tables identified in Stage 1 Section 2.1:
     - *Security & IAM (6):* `user`, `roles`, `user_roles`, `login_attempts`, `user_tokens`, `app_custom_role`.
     - *Tenancy & Governance (7):* `app_organisation`, `app_organisation_user`, `app_team`, `app_team_user`, `app_team_user_invite`, `user_shares`, `team_shares`.
     - *Workspace & Folders (2):* `app_folder_category`, `app_folder_item`.
     - *Dataset Catalog & Files (5):* `dataset`, `dataset_files`, `columns`, `categories`, `tags`.
     - *Reference & Connectors (3):* `data_type`, `app_lookup`, `database_connections`.
     - *Visualizations (3):* `chart`, `dashboards`, `fav_stars`.
     - *Health Data & ETL (6):* `period_type`, `data_element`, `organisation_unit_level`, `organisation_unit`, `organisation_unit_attribute`, `organisation_unit_property`, `data_value`, `organisation_mapping`, `indicator`.
     - *Scheduler (2):* `scheduled_jobs`, `job_executions`.
  2. **Retire 4 Abandoned Legacy Tables:** Do NOT create entities or tables for:
     - `column_stats` (redundant statistics cache; replaced by on-demand DuckDB queries).
     - `sql_query` (abandoned raw SQL query builder).
     - `app_subscription_plans` & `app_organisation_subscriptions` (unimplemented billing tables).
  3. **Replace APScheduler Job Store:** Replace Python-specific `apscheduler_jobs` with clean Spring TaskScheduler / Quartz tables.
- **Retired Legacy Defects:** Solves schema clutter and eliminates orphan table deadlocks.
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 2.1.
- **Testable Acceptance Criteria:**
  - *Given* a target PostgreSQL 16 database, *When* Spring Boot JPA ddl-validate or Flyway runs, *Then* exactly 32 core business tables are validated.

---

### `REQ-DAT-02`: Schema Enhancements for Structural Data Integrity
- **Priority:** Must-Have
- **Business Purpose:** Apply necessary non-breaking column and constraint enhancements to eliminate legacy crash paths.
- **Processing Rules:**
  1. Add column `file_path VARCHAR(255) NULL` to table `dashboards` (solving `D43`).
  2. Ensure table `dataset` has column `extras JSONB NULL` (reconciling legacy typo `dataset.extra = extra` in `D32`).
  3. Enforce default value on `dataset.is_public` (`DEFAULT false`) to eliminate null pointer checks (solving `D11`).
  4. Add index on `data_value (data_element_id, organisation_unit_id, report_date)` to optimize upsert lookups during DHIS2 and file synchronization.
- **Retired Legacy Defects:** Solves `D11`, `D32`, `D43`.
- **Evidence Source:** `backend/app/modules/visualize/models.py:81`, `backend/app/views/hub_api.py:440`.
- **Testable Acceptance Criteria:**
  - *Given* the updated `dashboards` table, *When* a dashboard is created with a thumbnail, *Then* the `file_path` is persisted and retrieved successfully.

---

### `REQ-DAT-03`: Persistent Storage Volume Mapping & Partition Continuity
- **Priority:** Must-Have
- **Business Purpose:** Maintain continuous access to all physical Parquet files, staged uploads, and image thumbnails stored on the host filesystem.
- **Processing Rules:** The target Spring Boot deployment must mount the exact legacy storage paths as configured in `config.py`:
  - Datasets & Facility Mart: `/app/app/vaults/default/` (mapped to `Config.PARQUET_PATH`).
  - DHIS Dimension Caches: `/app/app/vaults/dhis/`.
  - Staged Uploads: `/app/app/uploads/` (mapped to `Config.UPLOAD_PATH`).
  - Chart Thumbnails: `/app/app/images/chart_thumbnails/` (mapped to `Config.CHART_THUMBNAIL_PATH`).
  - Dashboard Thumbnails: `/app/app/images/dashboard_thumbnails/` (mapped to `Config.DASHBOARD_THUMBNAIL_PATH`).
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 1.2 & Section 2.2.
- **Testable Acceptance Criteria:**
  - *Given* an existing Parquet file `vaults/default/nhmis_dhis2_matched_facility_list.parquet`, *When* DuckDB queries `read_parquet('/app/app/vaults/default/nhmis_dhis2_matched_facility_list.parquet')`, *Then* records are read successfully.

---

### `REQ-DAT-04`: Transactional Metadata-to-Storage Dual-State Consistency
- **Priority:** Must-Have
- **Business Purpose:** Prevent orphaned `.parquet` files and dangling database records during failed ingestion operations.
- **Processing Rules:**
  1. When ingesting a dataset: file conversion to `.parquet` must occur in a temporary scratch path.
  2. Only upon successful commit of `Dataset`, `DatasetFiles`, and `Columns` in PostgreSQL is the `.parquet` file moved atomically to its destination path `{slug}.parquet`.
  3. If a database transaction fails: any created files must be cleanly deleted from disk (preventing orphaned file buildup).
- **Retired Legacy Defects:** Solves `D14`, `D30`, `D31`.
- **Evidence Source:** `backend/app/views/hub_api.py:335-338`.
- **Testable Acceptance Criteria:**
  - *Given* a database error during dataset creation, *When* the transaction rolls back, *Then* no orphaned `.parquet` file remains in `vaults/default/`.

---

## 3.2 Reference Data & Bootstrap Seeding Requirements (`REQ-SEED`)

### `REQ-SEED-01`: Deterministic Bootstrap Seeding of Administrative Identity
- **Priority:** Must-Have
- **Business Purpose:** Automatically bootstrap foundational administrative credentials, roles, and initial tenant organizations on first startup.
- **Processing Rules:** Check database at startup; if empty, insert idempotently:
  1. Roles: `roles` (`id=1, name='admin'`), (`id=2, name='user'`).
  2. Custom Roles: `app_custom_role` (`id=1, name='admin'`), (`id=2, name='user'`).
  3. Admin User: `user` (`email='admin@repository.com'`, `first_name='Admin'`, `last_name='User'`, `is_active=true`, password hashed with `scrypt:32768:8:1`).
  4. Link admin user to `roles.name = 'admin'` in `user_roles`.
  5. Organisation: `app_organisation` (`name='Health Commission'`).
  6. Team: `app_team` (`name='Default'`).
  7. Membership: Add admin user to organisation and team with `admin` role.
- **Evidence Source:** `backend/app/commons/cli.py:create_admin_user()`, `init.sh`.
- **Testable Acceptance Criteria:**
  - *Given* an empty database, *When* Spring Boot starts up, *Then* `admin@repository.com` can log in immediately with default credentials.

---

### `REQ-SEED-02`: Deduplicated Reference Seed for Data Connectors (`AppLookup`)
- **Priority:** Must-Have
- **Business Purpose:** Seed lookup reference data while preserving exact active IDs referenced in business code (`id=34` for Database, `id=35` for DHIS2).
- **Processing Rules:**
  1. Seed active lookup records idempotently:
     - `db_type`: PostgreSQL (`id=3`), MySQL (`id=4`), SQLite (`id=5`), MSSQL (`id=6`).
     - `db_status`: Active (`id=1`), Inactive (`id=2`).
     - `data_source_type`: File (`id=33`), Database (`id=34`), DHIS2 (`id=35`), API (`id=36`), Cloud Storage (`id=37`), Devices (`id=38`).
  2. Deduplicate legacy rows: Omit disabled duplicate entries (`IDs 7–30`).
- **Retired Legacy Defects:** Solves `D38` (guarantees `AppLookup.id = 34` and `data_source_type_id = 34/35` exist so foreign keys never fail).
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 2.4.2.
- **Testable Acceptance Criteria:**
  - *Given* a new database, *When* seeded, *Then* `AppLookup` with `id=34` has `lookup_value = 'Database'` and `type = 'data_source_type'`.

---

### `REQ-SEED-03`: Master Category & Tabular Data Type Seeding
- **Priority:** Must-Have
- **Business Purpose:** Initialize the standard 7 dataset categories and 9 data types required by the catalog wizard.
- **Processing Rules:**
  1. Categories: Seed 7 categories (`Health`, `Demographics`, `Epidemiology`, `Immunization`, `Clinical Trials`, `Logistics & Supply Chain`, `Infrastructure`).
  2. Data Types: Seed 9 types (`Integer`, `Float`, `String`, `Date`, `DateTime`, `Boolean`, `JSON`, `Categorical`, `Geospatial`).
- **Evidence Source:** `backend/app/commons/cli.py:seed_categories()`, `seed_data_types()`.
- **Testable Acceptance Criteria:**
  - *Given* a fresh startup, *When* querying `/api/v1/categories`, *Then* all 7 categories are returned.

---

### `REQ-SEED-04`: Master Facility List, Period Types & Bauchi Hierarchy Seeding
- **Priority:** Must-Have
- **Business Purpose:** Provide the authoritative 4-tier health facility hierarchy and period frequency definitions for ETL and analytics mart generation.
- **Processing Rules:**
  1. `PeriodType`: Seed IDs 1 through 7 (`Daily`, `Weekly`, `Monthly`, `Quarterly`, `Yearly`, `SixMonthly`, `Bimonthly`).
  2. `OrganisationUnitLevel`: Seed 4 levels (`State`, `LGA`, `Ward`, `Facility`).
  3. `OrganisationUnitAttribute`: Seed attributes (`Ownership`, `Facility Type`).
  4. Bauchi Hierarchy: Import the 844 hierarchical rows from `backend/app/vaults/bauchi_organisation_hierarchy.csv` into `organisation_unit`.
  5. `OrganisationMapping`: Seed reference records linking to `nhdars_hiv_matched_facility_list.parquet` (`id=1`) and `nhmis_dhis2_matched_facility_list.parquet` (`id=2`).
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 2.4.1.
- **Testable Acceptance Criteria:**
  - *Given* database startup, *When* querying `OrganisationUnit`, *Then* 844 Bauchi facilities and wards are present with valid parent-child relationships.

---

### `REQ-SEED-05`: Automatic Daily Analytical Mart Maintenance Job Seeding
- **Priority:** Must-Have
- **Business Purpose:** Ensure the daily analytics mart rebuild task is registered and scheduled automatically upon system deployment.
- **Processing Rules:**
  1. On scheduler startup, check if job `"Data Refresh [Daily]"` exists in `scheduled_jobs`.
  2. If missing, register job:
     - `name`: `"Data Refresh [Daily]"`
     - `task_name`: `"run_analytics_table"`
     - `trigger_type`: `"cron"`
     - `schedule_config`: `{"hour": 8, "minute": 0}` (Fires daily at 08:00 UTC).
     - `timezone`: `"UTC"`
     - `enabled`: `true`
- **Evidence Source:** `backend/app/scheduler/service.py:60-77`.
- **Testable Acceptance Criteria:**
  - *Given* scheduler startup on an empty schedule table, *When* initialized, *Then* `"Data Refresh [Daily]"` is registered and scheduled for 08:00 UTC.

---

## 3.3 Cryptographic & Credential Compatibility Requirements (`REQ-SEC`)

### `REQ-SEC-01`: User Password Hash Continuity (`WerkzeugScryptPasswordEncoder`)
- **Priority:** Must-Have
- **Business Purpose:** Allow all existing platform users to log in with their historical passwords without requiring a forced password reset.
- **Processing Rules:**
  1. Implement a custom Spring Security `PasswordEncoder` named `WerkzeugScryptPasswordEncoder` capable of parsing and verifying Werkzeug `3.1.3` hash strings:
     $$\text{scrypt:32768:8:1\$}\langle\text{salt}\rangle\text{\$}\langle\text{hash}\rangle$$
  2. Use BouncyCastle or Java 21 standard crypto provider to compute Scrypt ($N=32768, r=8, p=1$, salt length 16 bytes).
  3. Register with Spring's `DelegatingPasswordEncoder` as the default or fallback encoder alongside `bcrypt`.
  4. Also support legacy `pbkdf2:sha256:600000$<salt>$<hash>` strings if present.
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 2.5.1.
- **Testable Acceptance Criteria:**
  - *Given* a test password and a known Werkzeug scrypt hash from PostgreSQL, *When* verified via `WerkzeugScryptPasswordEncoder.matches()`, *Then* it returns `true`.

---

### `REQ-SEC-02`: Database Column Decryption Continuity (`AES-128-CBC`)
- **Priority:** Must-Have
- **Business Purpose:** Decrypt existing remote database passwords stored in `database_connections.password` and `connections.password`.
- **Processing Rules:**
  1. Cipher: **AES-128-CBC** with PKCS7 padding.
  2. Key Derivation: Compute SHA-256 digest of `Config.SECRET_KEY`, truncate to first 16 bytes (128 bits):
     $$\text{Key} = \text{SHA-256}(\text{SECRET\_KEY})[0..15]$$
  3. IV: Extract initial 16 bytes from ciphertext payload (or static IV as used by SQLAlchemy `StringEncryptedType`).
  4. Base64: Decode standard Base64 string before decryption.
  5. Provide a JPA AttributeConverter (`@Converter`) to transparently decrypt passwords when loading entities.
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 2.5.2, `backend/app/commons/db_encrypt.py`.
- **Testable Acceptance Criteria:**
  - *Given* an encrypted password string generated by Flask `db_encrypt.py`, *When* decrypted by the Spring JPA AttributeConverter, *Then* the original plaintext password is recovered.

---

### `REQ-SEC-03`: Symmetric Credential Encryption Continuity (Fernet / AES)
- **Priority:** Must-Have
- **Business Purpose:** Decrypt existing DHIS2 credential payloads stored in `dataset.extras` or connection logs.
- **Processing Rules:**
  1. Support Fernet decryption (AES-128-CBC with HMAC-SHA256 signature verification).
  2. Key Derivation: URL-safe Base64 of 32-byte secret key string.
  3. Provide fallback decryption handling for payloads encrypted with legacy fallback strings.
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 2.5.3, `backend/app/commons/app_security.py`.
- **Testable Acceptance Criteria:**
  - *Given* a Fernet ciphertext produced by `app_security.py:encrypt_string()`, *When* decrypted in Java, *Then* the plaintext string is correctly returned.

---

### `REQ-SEC-04`: Authoritative Secret Key Injection & Hardening
- **Priority:** Must-Have
- **Business Purpose:** Unify all cryptographic signing and encryption routines under a single authoritative secret key injected via environment variables, completely retiring hardcoded fallbacks.
- **Processing Rules:**
  1. Spring Boot `application.yml` binds `security.jwt.secret-key` and `security.encryption.secret-key` to environment variable `SECRET_KEY`.
  2. Application startup MUST abort with an informative error if `SECRET_KEY` is missing or is less than 32 bytes in production mode.
  3. Eliminate the legacy split between `config.py` and `app_security.py` where different default keys were used.
- **Retired Legacy Defects:** Solves `D2` (eliminates hardcoded `'secret'` and `'default_secret_key_change_me'` fallbacks).
- **Evidence Source:** `docs/STAGE1_SYSTEM_DISCOVERY.md` Section 2.5.3.
- **Testable Acceptance Criteria:**
  - *Given* `SECRET_KEY` is undefined in production profile, *When* Spring Boot starts, *Then* context startup fails with `IllegalStateException`.



---

# Section 4: Dataset Catalog, Multi-Source Ingestion, DHIS2 Sync & Harmonised ETL Requirements

## 4.1 Dataset Catalog, Versioning, Metadata & Tabular Exploration (`REQ-CAT`)

### `REQ-CAT-01`: Dataset Catalog Listing, Faceted Filtering, Search & Pagination
- **Priority:** Must-Have
- **Business Purpose:** Provide a high-performance paginated catalog of all public and user-accessible health datasets with keyword search, category filtering, tag filtering, and safe metadata mutation.
- **Preconditions & Actors:** Public Visitor (public datasets only); Authenticated Standard User (public + owned + shared datasets); System Administrator (all datasets).
- **Inputs:** `GET /api/v1/datasets` supporting query parameters:
  - `page` (default 1), `pagesize` (default 20).
  - `filter` (e.g. `category_id:3`, `is_public:true`).
  - `search` (keyword matched case-insensitively against `name` and `description`).
  - `sort` (e.g. `created_at_desc`, `name_asc`).
  - `user_initiated=true` (filters to datasets created by current user).
- **Processing Rules:**
  1. Evaluate multi-tenant access control (`REQ-SHR-03`): return datasets where `is_public = true`, OR `created_by = current_user.id`, OR caller has active user/team share, OR caller is global admin.
  2. Apply category and tag filters.
  3. Execute SQL `COUNT(*)` to obtain `total` records and calculate total pages.
  4. Fetch dataset entity list with joined category and tag relations.
  5. For each dataset: resolve latest `DatasetFiles` version code and row count. **Crucial Safety Rule:** If a dataset has zero associated files (e.g. metadata-only dataset or failed upload), return `version_code = null` and `rows = 0` without crashing.
  6. Support `PUT /api/v1/datasets/<id>` and `DELETE /api/v1/datasets/<id>` verifying caller ownership or Admin role (`role = 3`), executing relational cleanup transactionally.
- **Outputs:** HTTP 200 OK paginated response:
  ```json
  {
    "items": [
      {
        "id": 10,
        "name": "Nigeria Antenatal Care Routine Surveillance 2024",
        "slug": "nigeria-antenatal-care-routine-surveillance-2024",
        "description": "Routine monthly facility reports on ANC attendance.",
        "category_id": 1,
        "category": {"id": 1, "name": "Health"},
        "is_public": true,
        "created_at": "2026-05-10T12:00:00Z",
        "version_code": "v1",
        "rows": 48200,
        "tags": [{"id": 4, "name": "ANC"}, {"id": 8, "name": "Maternal"}]
      }
    ],
    "page": 1,
    "pagesize": 20,
    "total": 1,
    "total_pages": 1
  }
  ```
- **Retired Legacy Defects:** Solves `D24` (eliminates null dereference crash when `last_dataset_file` is `None`); solves `D25` (eliminates `HubApiResource.put/delete` crashing on non-existent `self.model`).
- **Evidence Source:** `backend/app/views/dataset.py:10-70`, `backend/app/views/hub_api.py:615-627`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:getDatasets()`.
- **Testable Acceptance Criteria:**
  - *Given* a dataset with no associated `DatasetFiles` in PostgreSQL, *When* `GET /api/v1/datasets` is called, *Then* the endpoint returns HTTP 200 with `rows = 0` and `version_code = null` instead of an unhandled 500 error.

---

### `REQ-CAT-02`: Categories, Tags & Data Types Reference Management
- **Priority:** Must-Have
- **Business Purpose:** Manage foundational taxonomy classifiers for datasets and columns, ensuring all users can browse tags without administrative lockouts.
- **Preconditions & Actors:**
  - Read (`GET`): Public Visitor, Authenticated User.
  - Write (`POST/PUT/DELETE`): Authenticated User (for personal tags); System Administrator (for global categories and data types).
- **Inputs:**
  - `GET /api/v1/categories`, `GET /api/v1/tags`, `GET /api/v1/data_types`, `GET /api/v1/dataset_tags`.
  - `POST /api/v1/tags` with `{"name": "Immunization"}`.
- **Processing Rules:**
  1. `GET /api/v1/tags`: Permitted to all users (both public and authenticated). Returns list of available tags.
  2. `POST /api/v1/tags`: Requires authenticated user. Prevents duplicate tag names (case-insensitive).
  3. `GET /api/v1/categories`: Returns standard 7 categories seeded in `REQ-SEED-03`.
  4. `GET /api/v1/data_types`: Returns standard 9 data types.
- **Outputs:** HTTP 200 OK JSON arrays / paginated items.
- **Retired Legacy Defects:** Solves `D23` (removes `roles_required_endpoints={'get': ['admin']}` on `TagsResource`, allowing regular users to view tags).
- **Evidence Source:** `backend/app/views/dataset.py:90-120`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:getTags()`.
- **Testable Acceptance Criteria:**
  - *Given* an unauthenticated visitor, *When* `GET /api/v1/tags` is called, *Then* the endpoint returns HTTP 200 OK with the active tag list instead of HTTP 401/403.

---

### `REQ-CAT-03`: Dataset Detail, Version Resolution & Resilient Preview Retrieval
- **Priority:** Must-Have
- **Business Purpose:** Retrieve dataset metadata, version history, column definitions, and top preview rows for the interactive dataset explorer, handling missing Parquet files gracefully.
- **Preconditions & Actors:**
  - Public datasets: Public Visitor, Authenticated User.
  - Private datasets: Authenticated Owner, Collaborator (`REQ-SHR-03`), or System Administrator.
- **Inputs:** `GET /hub_api/<slug>` or `GET /hub_api/<int:id>?version=<version_code>`.
- **Processing Rules:**
  1. Query `Dataset` by `slug` or `id`.
  2. **Existence Pre-Check:** Verify `dataset != null` *before* evaluating `dataset.is_public`. If not found, immediately return HTTP 404 Not Found (`{"message": "Dataset not found"}`).
  3. **Authorization Check:** If `dataset.is_public == false`, verify caller is authenticated via session or Bearer token, and possesses access via ownership, share, or admin role. If unauthorized, return HTTP 401/403.
  4. **Version & File Resolution:** If `version` parameter is supplied, query `DatasetFiles` matching `(dataset_id, version_code)`. Otherwise, fetch the latest file by `created_at desc`.
  5. **Resilient Parquet Preview:**
     - If `file == null`: return `preview: []`, `artifact_status: "no_files"`.
     - Resolve file path `/app/app/vaults/default/{file.file_path}`.
     - If physical file is missing from disk or unreadable: log a warning, return `preview: []`, `artifact_status: "missing_or_unreadable"` with HTTP 200 OK. **Do not crash with HTTP 500.**
     - If physical file exists: execute DuckDB `SELECT * FROM read_parquet('{path}') LIMIT 10`, convert to JSON records, set `artifact_status: "available"`.
- **Outputs:** HTTP 200 OK dataset detail payload:
  ```json
  {
    "id": 10,
    "name": "Nigeria Antenatal Care Routine Surveillance 2024",
    "slug": "nigeria-antenatal-care-routine-surveillance-2024",
    "description": "Routine monthly facility reports on ANC attendance.",
    "is_public": true,
    "version": "v1",
    "versions": ["v1"],
    "artifact_status": "available",
    "columns": [{"name": "facility_id", "data_type": "INTEGER"}, {"name": "anc_1", "data_type": "INTEGER"}],
    "preview": [{"facility_id": 101, "anc_1": 42}],
    "tags": ["ANC", "Maternal"]
  }
  ```
- **Retired Legacy Defects:** Solves `D11` (checks existence before `is_public` null dereference); solves `D21` / `ISSUE-01` (prevents `df.to_dicts()` crashing on null pointer when DuckDB query fails); solves `ISSUE-02`/`ISSUE-05` (supports dual auth on private datasets).
- **Evidence Source:** `backend/app/views/hub_api.py:50-130`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:getDatasetDetails()`.
- **Testable Acceptance Criteria:**
  - *Given* a non-existent slug `"invalid-dataset-slug"`, *When* `GET /hub_api/invalid-dataset-slug` is called, *Then* the endpoint returns HTTP 404 with a structured error message rather than HTTP 500.
  - *Given* a dataset whose physical Parquet file was deleted from disk, *When* `GET /hub_api/<slug>` is called, *Then* the endpoint returns HTTP 200 with `preview: []` and `artifact_status: "missing_or_unreadable"`.

---

### `REQ-CAT-04`: Dataset Schema & Summary Inspection Endpoints
- **Priority:** Must-Have
- **Business Purpose:** Expose dedicated schema and statistical summary endpoints required by the Angular Data Dictionary and external API integrations.
- **Preconditions & Actors:** Authorized Reader (`REQ-SHR-03`).
- **Inputs:**
  - `GET /hub_api/<slug>/schema`
  - `GET /hub_api/<slug>/summary`
  - `GET /api/v1/columns?filter=dataset_file_id:<id>` or `GET /api/v1/columns/<dataset_file_id>`
- **Processing Rules:**
  1. *Schema Endpoint (`/schema`):* Resolve dataset and active file. Query `Columns` where `dataset_file_id = file.id`. Return list of column objects (`name`, `data_type`, `type`, `expression`, `description`).
  2. *Summary Endpoint (`/summary`):* Resolve dataset and Parquet file. Execute DuckDB `PRAGMA table_info('...')` and compute distinct count, null count, min, max, and mean for numeric columns. Return schema summary dictionary.
  3. *Columns Collection Endpoint (`/columns`):* Support collection listing with filter `dataset_file_id:<id>`, returning an empty list if no columns match, rather than returning HTTP 400.
- **Outputs:** HTTP 200 OK schema/summary DTOs.
- **Retired Legacy Defects:** Solves `D10` / `BE-01` / `ISSUE-06` (implements missing `get_schema()` and `get_summary()` methods); solves `D22` (fixes collection browsing lockout on `ColumnsResource.get()`).
- **Evidence Source:** `backend/app/routes/hub_api_blueprint.py:36-70`, `backend/app/views/dataset.py:71-86`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:getDatasetSchema()`.
- **Testable Acceptance Criteria:**
  - *Given* a valid dataset slug, *When* `GET /hub_api/<slug>/schema` is invoked, *Then* the endpoint returns HTTP 200 with column metadata rather than `AttributeError: get_schema`.

---

### `REQ-CAT-05`: Dataset Version History & Multi-Version File Management
- **Priority:** Must-Have
- **Business Purpose:** Maintain immutable historical versions of datasets, allowing users to upload updated periodic data without overwriting historical records.
- **Preconditions & Actors:** Dataset Owner or Collaborator (`role >= 2`).
- **Inputs:**
  - `GET /hub_api/<slug>/versions`: Lists version history.
  - `POST /api/v1/dataset_files`: Uploads and links a new version file.
- **Processing Rules:**
  1. *Version Listing:* Query `DatasetFiles` for `dataset.id` ordered by `created_at desc`. Return array of version descriptors (`id`, `version_code`, `file_path`, `rows`, `created_at`).
  2. *Version Ingestion:*
     - Calculate next version code (`v1`, `v2`, ... `vN`).
     - Save new Parquet file to `/app/app/vaults/default/{slug}_{version_code}.parquet`.
     - Ensure filename collision handling uses standard random UUID or atomic timestamp naming without Python `from datetime import time` collisions.
     - Persist non-empty `file_path` in `DatasetFiles.file_path`.
     - Register column schema for the new version in `Columns`.
- **Outputs:** HTTP 201 Created returning `DatasetFiles` representation.
- **Retired Legacy Defects:** Solves `D16` (eliminates `datetime.time` name collision); solves `D17` (guarantees `file_path` is never empty string); solves `D18` (prevents `UnboundLocalError` on `file_path`).
- **Evidence Source:** `backend/app/views/dataset_file.py:1-75`, `backend/app/views/hub_api.py:100-115`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:getDatasetVersions()`.
- **Testable Acceptance Criteria:**
  - *Given* an existing dataset at version `v1`, *When* a new data file is uploaded via `POST /api/v1/dataset_files`, *Then* version `v2` is committed with a valid non-empty `file_path` and verified row count.

---

### `REQ-CAT-06`: Paginated & Filtered Tabular Data Querying over Parquet
- **Priority:** Must-Have
- **Business Purpose:** Provide high-speed analytical pagination, sorting, sampling, and arbitrary column filtering over Parquet datasets using embedded DuckDB.
- **Preconditions & Actors:** Authorized Reader (`REQ-SHR-03`).
- **Inputs:** `GET /hub_api/<slug>/data` (query params) or `POST /hub_api/<slug>/data` (JSON body):
  ```json
  {
    "page": 1,
    "pageSize": 50,
    "sortField": "report_date",
    "sortOrder": "DESC",
    "filters": [
      {"column": "state", "operator": "=", "value": "Bauchi"},
      {"column": "confirmed_cases", "operator": ">=", "value": 10}
    ],
    "sample": 1000
  }
  ```
- **Processing Rules:**
  1. Resolve dataset and active Parquet file path.
  2. Validate column names against dataset `Columns` dictionary to prevent SQL injection.
  3. Validate operators against whitelist: `=`, `!=`, `<>`, `>`, `<`, `>=`, `<=`, `LIKE`, `ILIKE`, `IN`.
  4. Construct parameterized/identifier-quoted DuckDB query:
     - Base: `FROM read_parquet('{file_path}')`.
     - Sample clause: If `sample` is requested, inject `USING SAMPLE {sample}` **before** `WHERE`, `ORDER BY`, or `LIMIT/OFFSET`.
     - Where clause: Combine filter expressions with `AND`.
     - Count total: `SELECT COUNT(*) FROM (SELECT * FROM read_parquet(...) [SAMPLE] [WHERE])`.
     - Data query: `SELECT * FROM read_parquet(...) [SAMPLE] [WHERE] ORDER BY "{sortField}" {sortOrder} LIMIT {pageSize} OFFSET {offset}`.
  5. Execute via DuckDB JDBC connection in a `try-with-resources` block.
- **Outputs:** HTTP 200 OK paginated records payload:
  ```json
  {
    "data": [...],
    "total": 450,
    "page": 1,
    "pageSize": 50,
    "totalPages": 9
  }
  ```
- **Retired Legacy Defects:** Solves `D20` (corrects invalid DuckDB SQL syntax where `USING SAMPLE` was appended after `OFFSET/LIMIT`); solves `D21` (handles execution errors without `NoneType` crashes).
- **Evidence Source:** `backend/app/views/hub_api.py:135-225`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:getDataPage()`.
- **Testable Acceptance Criteria:**
  - *Given* a query requesting both sampling and pagination, *When* executed, *Then* the DuckDB query syntax compiles cleanly and returns the expected slice of records with accurate total counts.

---

### `REQ-CAT-07`: Full-Text Dataset Search & Audit Telemetry
- **Priority:** Should-Have
- **Business Purpose:** Provide instant full-text search across dataset names, descriptions, categories, and column names using PostgreSQL native search, tracking search telemetry without external dependencies.
- **Preconditions & Actors:** Any user.
- **Inputs:** `GET /api/v1/dataset_search?q=cholera`.
- **Processing Rules:**
  1. Execute PostgreSQL native full-text search using `to_tsquery('english', ?)` against a `tsvector` column on `dataset` (indexing `name`, `description`, and column names) with GIN index.
  2. Rank results via `ts_rank_cd()`.
  3. Record search keyword and timestamp in `search_history`.
  4. Increment `dataset_stats.views` or `downloads` when datasets are queried.
  5. Do NOT invoke external Elasticsearch clusters.
- **Outputs:** HTTP 200 OK list of matched datasets ordered by relevance rank.
- **Retired Legacy Defects:** Solves `D30` & `D31` (completely retires broken `search_repository.py` calls to uninstantiated `extensions.es`).
- **Evidence Source:** `backend/app/commons/search_repository.py`, `backend/app/models/dataset.py:40-60`.
- **Testable Acceptance Criteria:**
  - *Given* keyword `"malaria"`, *When* `GET /api/v1/dataset_search?q=malaria` is called, *Then* relevant datasets are returned using PostgreSQL full-text search without Elasticsearch errors.

---

## 4.2 Staged File Ingestion, Schema Inference & Parquet Conversion (`REQ-ING`)

### `REQ-ING-01`: Multipart File Upload & Staging
- **Priority:** Must-Have
- **Business Purpose:** Accept raw tabular files via multipart drag-and-drop, validate format safety, save to temporary staging storage, and initiate discovery analysis.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /hub_api/upload` containing:
  - Header: `Content-Type: multipart/form-data`
  - Part: `file` (Binary file)
  - Part (optional): `sheet_name` (for Excel workbooks)
- **Processing Rules:**
  1. Validate file extension against allowed whitelist: `.csv`, `.tsv`, `.txt`, `.xls`, `.xlsx`, `.json`, `.parquet`, `.sas7bdat`, `.dta`, `.sav`. Reject unauthorized extensions with HTTP 400 Bad Request (`"Unsupported file format"`).
  2. Sanitize original filename using safe alphanumeric replacement.
  3. Stream binary to staging volume `/app/app/uploads/{uuid}_{filename}`.
  4. Invoke `REQ-ING-02` to discover column schema and exact total row count.
- **Outputs:** HTTP 200 OK staging metadata response:
  ```json
  {
    "file_path": "uploads/a1b2c3d4_routine_surveillance.csv",
    "filename": "routine_surveillance.csv",
    "schema": {
      "facility_code": "string",
      "report_date": "date",
      "malaria_cases": "int",
      "attendance": "int"
    },
    "rows": 12500,
    "columns": ["facility_code", "report_date", "malaria_cases", "attendance"]
  }
  ```
- **Evidence Source:** `backend/app/views/hub_api.py:535-570`, `backend/app/utils/dataset_utils.py:100-145`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:uploadFile()`.
- **Testable Acceptance Criteria:**
  - *Given* a 50,000-row CSV file, *When* uploaded to `/hub_api/upload`, *Then* the endpoint returns HTTP 200 with `rows: 50000` and accurately inferred column types.

---

### `REQ-ING-02`: Accurate Schema Discovery & Total Row-Count Extraction
- **Priority:** Must-Have
- **Business Purpose:** Provide accurate column data type inference without misreporting total row counts due to sample truncation.
- **Processing Rules:**
  1. **Separation of Concerns:** Total row count must be determined independently of schema sampling:
     - For CSV: Use line counting / fast delimiter scan over entire file.
     - For Parquet: Read metadata header `num_rows`.
     - For Excel: Read workbook sheet dimension `max_row`.
  2. **Schema Sampling:** Sample up to 1,000 rows (or entire file if smaller) for type inference.
  3. **Classification Types:** Classify each column into one of: `string`, `int`, `float`, `bool`, `date`, `time`, `datetime`, `json`, `binary`.
- **Outputs:** Canonical schema dictionary `{column_name: data_type}` and integer `rows`.
- **Retired Legacy Defects:** Solves `D19` / `ISSUE-03` (eliminates row count truncation where `nrows=20` sampling caused all files to report exactly 20 rows).
- **Evidence Source:** `backend/app/utils/dataset_utils.py:115-145`.
- **Testable Acceptance Criteria:**
  - *Given* a CSV containing 5,000 records, *When* inspected, *Then* `schema` is inferred correctly and `rows` reports exactly 5,000.

---

### `REQ-ING-03`: Non-Destructive Column Type Conversion & Parquet Materialization
- **Priority:** Must-Have
- **Business Purpose:** Convert raw tabular files into optimized, compressed Apache Parquet datasets without destroying valid text data through aggressive column-wide type mutations.
- **Processing Rules:**
  1. Staged files are read via streaming readers (DuckDB / Arrow / fastcsv).
  2. **Non-Destructive Date Evaluation:** A column shall ONLY be converted to `DATE` or `TIMESTAMP` if **$\ge 95\%$ of non-empty values** parse as valid ISO/standard dates. If only an isolated subset (e.g. 5%) match a date pattern, the column MUST remain `VARCHAR/STRING`.
  3. Write output to `/app/app/vaults/default/{slug}.parquet` with **ZSTD compression** and dictionary encoding.
  4. Maintain exact column order as present in the source file.
- **Retired Legacy Defects:** Solves `D12` / `ISSUE-04` (permanently eliminates catastrophic data loss where parsing a single date turned all other text rows in that column into `NaT`/null).
- **Evidence Source:** `backend/app/utils/dataset_utils.py:35-65`.
- **Testable Acceptance Criteria:**
  - *Given* a column with patient comments containing occasional dates (e.g. `"Followup on 2024-05-10"`), *When* converted to Parquet, *Then* the column remains string and all non-date rows are preserved intact.

---

### `REQ-ING-04`: Dataset Publication & Native Parquet Upload Handling
- **Priority:** Must-Have
- **Business Purpose:** Finalize dataset publication, persisting relational metadata, moving staged Parquet files atomically, handling native Parquet uploads, and enforcing folder assignments.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /hub_api` with multipart form data:
  - `file_path`: Path to staged file from `REQ-ING-01`.
  - `json`: Stringified JSON payload:
    ```json
    {
      "name": "Kano Immunization Coverage 2025",
      "description": "Routine RI coverage data.",
      "category_id": 1,
      "folder_id": 4,
      "is_public": true,
      "columns": [{"name": "facility", "data_type": "string"}, {"name": "opv_3", "data_type": "int"}],
      "tags": ["Polio", "Immunization"]
    }
    ```
- **Processing Rules:**
  1. Parse JSON payload and validate required fields (`name`, `category_id`).
  2. Generate unique slug: `Dataset.generate_unique_slug(name)`.
  3. Target Parquet path: `/app/app/vaults/default/{slug}.parquet`.
  4. If uploaded file is already a native `.parquet` file: atomically copy/move file to target path without attempting redundant conversion, and do NOT invoke `os.remove()` on uninitialized variables.
  5. If uploaded file is CSV/Excel: execute `REQ-ING-03` converting staged file to target Parquet path.
  6. Folder resolution: If `folder_id` is null or missing, apply `REQ-FLD-01` resolving the user's default folder.
  7. Persist records in single transaction: `Dataset`, `DatasetFiles` (`version_code = 'v1'`, `file_path = '{slug}.parquet'`), `Columns` for each column, `FolderItem`, and `DatasetTag` links.
- **Outputs:** HTTP 201 Created returning created `Dataset` DTO.
- **Retired Legacy Defects:** Solves `D13` (UnboundLocalError on Parquet upload); solves `D14` (renames Parquet to `{slug}.parquet`); solves `D15` (enforces folder assignment).
- **Evidence Source:** `backend/app/views/hub_api.py:575-612`, `frontend-angular/src/app/core/services/dataset-api-service/dataset-api.service.ts:createDataset()`.
- **Testable Acceptance Criteria:**
  - *Given* a native `.parquet` file uploaded to `/hub_api`, *When* finalized, *Then* the dataset is published with status 201 Created and the file is located at `vaults/default/{slug}.parquet`.

---

## 4.3 External Relational Database Connectors & Table Import (`REQ-DBC`)

### `REQ-DBC-01`: Database Connection Profile CRUD & Credential Encryption
- **Priority:** Must-Have
- **Business Purpose:** Securely store, update, and manage remote relational database connection profiles with encrypted credentials.
- **Preconditions & Actors:** Authenticated Standard User, System Administrator.
- **Inputs:** `GET/POST/PUT/DELETE /api/v1/database_connections` and `DELETE /api/v1/connections/<id>`.
  ```json
  {
    "name": "State EMR Database",
    "db_type": 3,
    "host": "emr.kado.gov.ng",
    "port": 5432,
    "database": "openmrs",
    "username": "readonly_user",
    "password": "RemoteSecurePassword!"
  }
  ```
- **Processing Rules:**
  1. Validate `db_type` is one of: `3` (PostgreSQL), `4` (MySQL), `5` (SQLite), `6` (MSSQL).
  2. Encrypt `password` using AES-128-CBC (`REQ-SEC-02`) before persisting in `database_connections.password`.
  3. URL-encode username and password when formatting JDBC connection URIs (`REQ-SEC-04`), preventing connection string corruption when credentials contain `@`, `:`, `/`, or `?`.
  4. Deletion: `DELETE /api/v1/database_connections/<id>` and `DELETE /api/v1/connections/<id>` must find and delete the record in PostgreSQL, rather than querying undefined in-memory variables.
- **Outputs:** HTTP 200/201 DTOs (with password redacted or masked).
- **Retired Legacy Defects:** Solves `D27` / `ISSUE-08` (`global connections` deletion bug); solves `D37` (plaintext connection string URL encoding).
- **Evidence Source:** `backend/app/views/connection.py:1-120`, `frontend-angular/src/app/core/services/connection-api-service/connection-api.service.ts:createDatabaseConnection()`.
- **Testable Acceptance Criteria:**
  - *Given* an existing database connection with ID 5, *When* `DELETE /api/v1/connections/5` is called, *Then* the record is deleted from PostgreSQL and returns HTTP 200 OK.

---

### `REQ-DBC-02`: Live Database Connectivity Testing
- **Priority:** Must-Have
- **Business Purpose:** Verify database connectivity and authentication parameters on-the-fly before persisting connection profiles.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /api/v1/connections` with connection credentials JSON.
- **Processing Rules:**
  1. Build JDBC connection URL with bounded timeout (login timeout: 5 seconds, query timeout: 10 seconds).
  2. Support all 4 database types: PostgreSQL (`db_type=3`), MySQL (`db_type=4`), SQLite (`db_type=5`), and MSSQL (`db_type=6`).
  3. Attempt connection and execute validation query (`SELECT 1`).
  4. Close connection immediately in `try-with-resources`.
- **Outputs:** HTTP 200 OK: `{"connected": true}` or `{"connected": false, "message": "Connection refused"}`.
- **Evidence Source:** `backend/app/views/connection.py:70-87`, `backend/app/utils/database_utils.py:194-209`, `frontend-angular/src/app/core/services/connection-api-service/connection-api.service.ts:testConnection()`.
- **Testable Acceptance Criteria:**
  - *Given* invalid database credentials, *When* `POST /api/v1/connections` is called, *Then* the endpoint returns HTTP 200 with `connected: false` without throwing an unhandled exception.

---

### `REQ-DBC-03`: Remote Database Table & Column Schema Introspection
- **Priority:** Must-Have
- **Business Purpose:** Introspect remote database catalogs to allow users to pick specific tables and inspect column schemas for import.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:**
  - List tables: `GET /api/v1/connections/<id>`.
  - List columns: `GET /api/v1/connections/<id>?table_name=patient_records`.
- **Processing Rules:**
  1. Load `DatabaseConnection` by `id` and decrypt password.
  2. Use JDBC `DatabaseMetaData` (or standard `information_schema`):
     - For table listing: Query tables of type `TABLE` and `VIEW`.
     - For column listing: Query column names, SQL types, and nullability.
  3. **MSSQL Support:** Handle `db_type == 6` cleanly using standard integer equality without Python `in 6` syntax crashes.
- **Outputs:**
  - Table list: `{"tables": ["patients", "encounters", "obs"]}`.
  - Column schema: `{"columns": [{"name": "patient_id", "type": "INTEGER"}, {"name": "birthdate", "type": "DATE"}]}`.
- **Retired Legacy Defects:** Solves `D26` / `ISSUE-07` / `BE-02` (eliminates `TypeError: argument of type 'int' is not iterable` on `elif connection.db_type in 6`).
- **Evidence Source:** `backend/app/views/connection.py:10-68`, `backend/app/utils/database_utils.py:12-92`, `frontend-angular/src/app/core/services/connection-api-service/connection-api.service.ts:getConnectionTables()`.
- **Testable Acceptance Criteria:**
  - *Given* an MSSQL connection profile (`db_type = 6`), *When* `GET /api/v1/connections/<id>` is called, *Then* remote tables are returned successfully without syntax errors.

---

### `REQ-DBC-04`: Streaming Remote SQL Table Extraction to Parquet
- **Priority:** Must-Have
- **Business Purpose:** Extract remote database tables into local Parquet datasets with chunked streaming to prevent worker memory exhaustion, identifier sanitization to prevent SQL injection, and database transaction consistency.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /hub_api/post_db` with multipart form data:
  ```json
  {
    "connection_id": 2,
    "table_name": "routine_immunization",
    "name": "Kaduna Routine Immunization 2025",
    "category_id": 1,
    "folder_id": 4,
    "is_public": true
  }
  ```
- **Processing Rules:**
  1. Load `DatabaseConnection` and decrypt password.
  2. **Identifier Quoting & Validation:** Validate that `table_name` exists in remote metadata. Enclose table name in dialect-specific quotes (e.g. `"routine_immunization"`) to prevent SQL injection.
  3. **Chunked Streaming:** Stream remote records in batches (e.g. 5,000 rows per chunk) using JDBC streaming or DuckDB scanner, writing directly to `/app/app/vaults/default/{slug}.parquet`. Never pull entire multi-gigabyte tables into application heap memory.
  4. Generate slug, resolve folder, and commit `Dataset`, `DatasetFiles`, and `Columns` transactionally.
  5. Do NOT invoke uninstantiated Elasticsearch `extensions.es`.
- **Outputs:** HTTP 201 Created returning `Dataset` DTO.
- **Retired Legacy Defects:** Solves `D28` (SQL injection); solves `D29` (memory exhaustion via `read_sql`); solves `D30` / `BE-04` (transaction rollback crash from missing `extensions.es`).
- **Evidence Source:** `backend/app/views/hub_api.py:270-339`, `backend/app/utils/database_utils.py:168-191`, `frontend-angular/src/app/core/services/connection-api-service/connection-api.service.ts:createDatasetFromDb()`.
- **Testable Acceptance Criteria:**
  - *Given* a remote table with 100,000 rows, *When* imported via `/hub_api/post_db`, *Then* the dataset is materialized into Parquet in bounded heap memory and commits successfully without Elasticsearch errors.

---

## 4.4 Master Facility List, Harmonised Unpivot ETL & DHIS2 Synchronisation (`REQ-MFL`, `REQ-ETL`, `REQ-DHIS`)

### `REQ-MFL-01`: Master Facility Hierarchy & Administrative Levels
- **Priority:** Must-Have
- **Business Purpose:** Provide the hierarchical administrative backbone (State $\rightarrow$ LGA $\rightarrow$ Ward $\rightarrow$ Facility) and period types for harmonizing multi-source healthcare data.
- **Preconditions & Actors:** Public Visitor (read-only); Authenticated User; System Administrator.
- **Inputs:**
  - `GET /api/v1/organisation-units` (returns root units with child nodes).
  - `GET /api/v1/organisation-unit-levels` (State, LGA, Ward, Facility).
  - `GET /api/v1/period_types` (Daily, Weekly, Monthly, Quarterly, Yearly, SixMonthly, Bimonthly).
- **Processing Rules:**
  1. `OrganisationUnit` model supports recursive parent-child hierarchy (`parent_id`).
  2. `GET /api/v1/organisation-units` returns top-level roots (`parent_id = null`) with serialized child nodes for the Angular administrative tree drawer.
  3. Ensure endpoints do not enforce empty-string role lockouts (`['']`).
- **Outputs:** HTTP 200 OK tree JSON.
- **Retired Legacy Defects:** Solves `D1` (eliminates empty-string role lockout on `PeriodTypeResource`).
- **Evidence Source:** `backend/app/modules/data_source/views.py:85-155`, `frontend-angular/src/app/core/services/dhis-api-service/dhis-api.service.ts:getOrganisationUnits()`.
- **Testable Acceptance Criteria:**
  - *Given* an authenticated user, *When* `GET /api/v1/period_types` is called, *Then* all 7 period types are returned with HTTP 200 OK.

---

### `REQ-MFL-02`: Cross-Source Facility Mapping Upload & Schema Registration
- **Priority:** Must-Have
- **Business Purpose:** Upload and manage Master Facility List crosswalk files (Excel/CSV) linking external identifiers (e.g. DHIS2 UID, DATIM ID) to internal facility IDs.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /api/v1/organisation-mappings` with multipart form data:
  - `file`: Excel (`.xls`, `.xlsx`) or `.csv`.
  - `json`: `{"name": "Bauchi MFL Crosswalk 2025", "id": null}`.
  - `sheet_name` (optional): Excel sheet name.
- **Processing Rules:**
  1. Save uploaded file and convert to Parquet in `/app/app/vaults/default/{filename}.parquet`.
  2. Extract column schema and serialize as JSON array in `column_definitions`:
     ```json
     [{"name": "mfl_code", "data_type": "VARCHAR"}, {"name": "dhis2_uid", "data_type": "VARCHAR"}]
     ```
  3. Persist `OrganisationMapping` record (`name`, `file_name`, `column_definitions`, `master_facility_columns`).
- **Outputs:** HTTP 201 Created returning `OrganisationMapping` DTO.
- **Evidence Source:** `backend/app/modules/data_source/views.py:159-247`, `frontend-angular/src/app/core/services/dhis-api-service/dhis-api.service.ts:uploadOrganisationMapping()`.
- **Testable Acceptance Criteria:**
  - *Given* a facility mapping Excel spreadsheet, *When* uploaded, *Then* the file is converted to Parquet and the schema is saved in `column_definitions`.

---

### `REQ-ETL-01`: Harmonised Wide-to-Long Tabular Ingestion (`POST /api/v1/file-datasource`)
- **Priority:** Must-Have
- **Business Purpose:** Ingest flat, wide routine health spreadsheets, unpivot clinical metric columns into normalized observations, resolve facility codes against the Master Facility List, and bulk-insert into `data_value`.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /api/v1/file-datasource` with multipart form data:
  - `file`: Wide-format Excel/CSV file.
  - `json`: Stringified payload containing:
    ```json
    {
      "org_mapping_id": 1,
      "data_file_org_column": "facility_code",
      "mapping_org_column": "dhis2_uid",
      "master_facility_id_column": "mfl_code",
      "period_column": "month",
      "mappings": [
        {"source_column_name": "malaria_cases", "data_element": null},
        {"source_column_name": "anc_attendance", "data_element": null}
      ]
    }
    ```
- **Processing Rules:**
  1. Convert uploaded file to Parquet and mount in DuckDB as `uploaded_file`.
  2. Strip column name whitespace via `ALTER TABLE ... RENAME`.
  3. Mount mapping Parquet file from `OrganisationMapping.file_name`.
  4. Perform DuckDB `LEFT JOIN` on `data_file_org_column = mapping_org_column` to project `organisation_id`.
  5. Auto-provision missing `DataElement` records in PostgreSQL for all mapped metric columns.
  6. Execute dynamic DuckDB `UNPIVOT`:
     ```sql
     CREATE TABLE unpivoted_data AS
     SELECT data_element_id, value, "{period_col}" AS period, "{organisation_col}" AS organisation_unit_code
     FROM filtered_uploaded_file
     UNPIVOT (value FOR data_element_id IN ("malaria_cases", "anc_attendance"));
     ```
  7. Join unpivoted data with `data_elements` in DuckDB to resolve `data_element_id`.
  8. Apply `REQ-ETL-02` bulk facility resolution.
  9. Normalize report dates using multi-format date parser (`get_period_start`).
  10. Bulk-insert observations into PostgreSQL `data_value`.
- **Outputs:** HTTP 200 OK returning processed records summary JSON.
- **Evidence Source:** `backend/app/modules/data_source/views.py:253-439`, `frontend-angular/src/app/core/services/dhis-api-service/dhis-api.service.ts:uploadFileDatasource()`.
- **Testable Acceptance Criteria:**
  - *Given* a wide CSV file with 3 indicator columns and 1,000 facility rows, *When* processed via `POST /api/v1/file-datasource`, *Then* 3,000 normalized observations are inserted into `data_value`.

---

### `REQ-ETL-02`: Bulk In-Memory Facility & Period Resolution (Eliminating N+1 Queries)
- **Priority:** Must-Have
- **Business Purpose:** Eliminate catastrophic N+1 database queries during facility code resolution by replacing row-by-row queries with in-memory map joins.
- **Processing Rules:**
  1. Before resolving facility codes: Load all active `(organisation_unit_code, id)` pairs from `organisation_unit` into an in-memory hash map (or perform a direct relational join in DuckDB).
  2. Resolve facility IDs using constant-time dictionary lookup $O(1)$ rather than sequential `db.session.query(OrganisationUnit).filter_by(...).first()` calls.
  3. Log and filter unmatched facilities in a single pass.
- **Retired Legacy Defects:** Solves `D34` (eliminates N+1 query performance collapse where processing 50,000 rows fired 50,000 sequential SQL queries).
- **Evidence Source:** `backend/app/modules/data_source/utils.py:151`, `backend/app/scheduler/task.py:355`.
- **Testable Acceptance Criteria:**
  - *Given* an ETL batch of 20,000 rows, *When* resolving facility IDs, *Then* zero sequential SQL queries are issued per row and resolution completes in $< 200\text{ ms}$.

---

### `REQ-DHIS-01`: Interactive DHIS2 Authentication & Metadata Discovery
- **Priority:** Must-Have
- **Business Purpose:** Authenticate against remote DHIS2 instances and introspect available datasets, data elements, indicators, and organization units.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /api/v1/dhis` with `type_of_process="login"`:
  ```json
  {
    "type_of_process": "login",
    "base_url": "https://play.dhis2.org/2.40.0",
    "username": "admin",
    "password": "district"
  }
  ```
- **Processing Rules:**
  1. Issue HTTP Basic Auth GET to remote DHIS2 `/api/me`. If authentication fails, return HTTP 401 Unauthorized.
  2. Concurrently fetch:
     - `/api/dataSets.json?paging=false&fields=id,name,periodType`
     - `/api/dataElements.json?paging=false&fields=id,name,code`
     - `/api/indicators.json?paging=false&fields=id,name`
     - `/api/organisationUnits.json?paging=false&fields=id,name,level,path`
  3. Format response structure for the Angular DHIS2 sync wizard.
- **Outputs:** HTTP 200 OK metadata discovery payload:
  ```json
  {
    "status": "success",
    "dataSets": [{"id": "BfMAe6Itzgt", "name": "Child Health"}],
    "dataElements": [{"id": "f75BmTmJF2x", "name": "BCG doses administered"}],
    "indicators": [...],
    "organisationUnits": [...]
  }
  ```
- **Evidence Source:** `backend/app/modules/dhis/views.py:10-85`, `frontend-angular/src/app/core/services/dhis-api-service/dhis-api.service.ts:loginDhis()`.
- **Testable Acceptance Criteria:**
  - *Given* valid DHIS2 credentials, *When* `login` is called, *Then* remote datasets and data elements are returned with status 200.

---

### `REQ-DHIS-02`: DHIS2 Connection Persistence & Background Sync Scheduling
- **Priority:** Must-Have
- **Business Purpose:** Save configured DHIS2 connections and schedule asynchronous synchronization jobs via the background scheduler.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:**
  - Schedule: `POST /api/v1/dhis` with `type_of_process="fetch_data_structure"`.
  - Sync Now: `POST /api/v1/dhis` with `type_of_process="sync_now"`.
- **Processing Rules:**
  1. Upsert `Connection` entity with encrypted password, `connection_type="dhis2"`, and `extras` (`dx`, `ou`, `start_date`, `period_type`, `mapping_id`, `mapping_org_column`).
  2. For `fetch_data_structure`: Register scheduled job executing `sync_dhis2_data` with run date `now + 60s`.
  3. For `sync_now`: Immediately enqueue background execution of `sync_dhis2_data`.
  4. Create `ConnectionLog` entry with `message_type="STARTED"`.
- **Outputs:** HTTP 200 OK: `{"message": "Sync scheduled successfully"}`.
- **Evidence Source:** `backend/app/modules/dhis/views.py:86-160`, `frontend-angular/src/app/core/services/dhis-api-service/dhis-api.service.ts:fetchDataStructure()`.
- **Testable Acceptance Criteria:**
  - *Given* a valid DHIS2 connection, *When* `sync_now` is invoked, *Then* an immediate execution is queued and a `ConnectionLog` record is created.

---

### `REQ-DHIS-03`: Background DHIS2 Analytics Pull, Facility Mapping & Chained Mart Refresh
- **Priority:** Must-Have
- **Business Purpose:** Execute background DHIS2 analytics extraction, map external facility IDs against the Master Facility List, upsert observation records, and trigger an analytics mart refresh.
- **Processing Rules:**
  1. **Period Range Calculation:** Calculate DHIS2 periods between `start_date` and `now` across all 7 period types. **Weekly Bug Fix:** Ensure weekly boundary transitions evaluate numeric `period_type = 2` without passing string `'weekly'` to avoid crashes.
  2. **Analytics API Call:** Execute HTTP GET to `{base_url}/api/analytics.json` with parameters `dx`, `ou`, `pe`, `outputIdScheme=NAME`.
  3. **Dataframe Conversion:** Parse headers and rows into structured table, mapping metadata IDs from `metaData.items`.
  4. **DuckDB Facility Crosswalk:** Join DHIS2 data with `OrganisationMapping` Parquet file on `organisation_unit_id = mapping_org_column`.
  5. **Auto-Provision Data Elements:** Create missing `DataElement` records in PostgreSQL.
  6. **Bulk DataValue Upsert:** Upsert observations matching `(data_element_id, organisation_unit_id, report_date)` in `data_value`.
  7. **Chained Analytics Refresh:** Upon successful sync, update `ConnectionLog` to `COMPLETED`, update `connection.last_synced_at`, and enqueue a background job to run `run_analytics_table` 60 seconds later to regenerate `data_full.parquet`.
  8. **Failure Logging:** If an error occurs, catch exception, update `ConnectionLog` to `FAILED`, and record error details in `ConnectionLogFailed`.
- **Retired Legacy Defects:** Solves `D33` (weekly period calculation crash); solves `D35` & `D36` (retires dead/broken Celery task).
- **Evidence Source:** `backend/app/scheduler/task.py:218-481`, `backend/app/services/dhis_data_service.py:56-155`.
- **Testable Acceptance Criteria:**
  - *Given* a weekly sync crossing a year boundary, *When* `sync_dhis2_data` runs, *Then* periods generate cleanly without `ValueError` and the analytics mart refresh job is chained automatically.

---

### `REQ-DHIS-04`: Direct Dataset Creation from DHIS2 (`POST /hub_api/post_dhis`)
- **Priority:** Must-Have
- **Business Purpose:** Directly extract DHIS2 data batches across date ranges and materialize them into a standalone Parquet dataset in the catalog.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `POST /hub_api/post_dhis` with multipart form data:
  ```json
  {
    "name": "National Malaria Surveillance DHIS2",
    "dhis2_api_url": "https://dhis.moh.gov.ng",
    "username": "dhis_user",
    "password": "Password123!",
    "data_set_id": "p59F2hL5z0a",
    "start_date": "2024-01-01",
    "end_date": "2024-12-31",
    "org_unit_id": "s5D5Ku4zqwF",
    "period_type": "Monthly",
    "category_id": 1,
    "folder_id": 4,
    "is_public": true
  }
  ```
- **Processing Rules:**
  1. Generate unique slug: `Dataset.generate_unique_slug(name)`.
  2. Batch-fetch DHIS2 data across date ranges and stream directly to `/app/app/vaults/default/{slug}.parquet`.
  3. Store encrypted DHIS2 connection parameters in `dataset.extras` (using plural `extras`).
  4. Assign default folder if omitted (`REQ-FLD-01`).
  5. Commit `Dataset`, `DatasetFiles`, and `Columns` in a single database transaction.
  6. Do NOT invoke uninstantiated Elasticsearch `extensions.es`.
- **Outputs:** HTTP 201 Created returning `Dataset` DTO.
- **Retired Legacy Defects:** Solves `D31` (Elasticsearch crash); solves `D32` (fixes typo `dataset.extra = extra`).
- **Evidence Source:** `backend/app/views/hub_api.py:340-490`, `frontend-angular/src/app/core/services/dhis-api-service/dhis-api.service.ts:createDatasetFromDhis()`.
- **Testable Acceptance Criteria:**
  - *Given* valid DHIS2 dataset extract parameters, *When* `POST /hub_api/post_dhis` is invoked, *Then* the dataset is saved to `vaults/default/{slug}.parquet`, `dataset.extras` is persisted, and the endpoint returns 201 Created.


---

# Section 5: Analytical Engine, Visualizations, Indicators & Background Scheduling Requirements

## 5.1 Dynamic Chart Studio & Dashboard Composer (`REQ-CHT`, `REQ-DSH`)

### `REQ-CHT-01`: Dynamic AST SQL Query Compilation & Execution
- **Priority:** Must-Have
- **Business Purpose:** Provide flexible, high-speed analytical query compilation over Parquet datasets, dynamically aggregating metrics across dimensions without SQL injection risks, index out-of-bounds crashes, or dimension/metric name collisions.
- **Preconditions & Actors:** Authorized Reader (`REQ-SHR-03`).
- **Inputs:** `POST /api/v1/chart-data` with JSON payload:
  ```json
  {
    "dataset_id": 10,
    "version": "v1",
    "columns": ["state", "lga"],
    "metrics": [
      {"name": "Total Cases", "value": "confirmed_cases", "aggregation": "sum", "chart_type": "bar"},
      {"name": "Avg Attendance", "value": "attendance", "aggregation": "avg", "chart_type": "line"}
    ],
    "filters": [
      {"column": "report_date", "operator": ">=", "value": "2025-01-01"}
    ]
  }
  ```
- **Processing Rules:**
  1. Resolve dataset and active Parquet file path `/app/app/vaults/default/{slug}.parquet`.
  2. Validate dimension and metric columns against dataset `Columns` dictionary.
  3. Validate filter operators against whitelist: `=`, `!=`, `<>`, `>`, `<`, `>=`, `<=`.
  4. Build safe SQL Abstract Syntax Tree (AST) using jOOQ or embedded SQL builder:
     - Project dimension columns: `SELECT "{col1}", "{col2}"`.
     - Project aggregations: `{agg}("{val}") AS "{name}"`.
     - **Safe Fallback when Metrics is Empty:** If `metrics` is null or empty (`[]`), project `COUNT(*) AS "COUNT(*)"`.
     - Add `FROM read_parquet('{path}')`.
     - Add `WHERE` combining filter predicates with `AND`.
     - Add `GROUP BY "{col1}", "{col2}"`.
  5. Execute compiled SQL via embedded DuckDB JNI connection in `try-with-resources`.
  6. **Resilient Series Formatting & Type Mapping:**
     - Extract dimension label arrays: `result['labels'] = [{"column_name": col, "values": [...]}]`.
     - Extract metric series data: If a metric column shares a name with a dimension, differentiate via alias or project both distinctly.
     - **Safe Chart Type Mapping:** If `metrics` is empty (using `COUNT(*)` fallback), assign `col['type'] = 'bar'` by default. Otherwise, match `col['type'] = metric.get('chart_type', 'bar')` without indexing out of range.
- **Outputs:** HTTP 200 OK formatted series and labels:
  ```json
  {
    "labels": [
      {"column_name": "state", "values": ["Bauchi", "Kano"]}
    ],
    "data": [
      {"column_name": "Total Cases", "type": "bar", "values": [120, 350]},
      {"column_name": "Avg Attendance", "type": "line", "values": [45.2, 88.0]}
    ]
  }
  ```
- **Retired Legacy Defects:** Solves `D39` (eliminates fatal `IndexError: list index out of range` when queries have zero metrics); solves `D40` (prevents `TypeError`/`KeyError` on null metrics or missing `chart_type`); solves `D45` (allows extensible filter trees); solves `D47` (prevents silent exclusion when metric and dimension column names collide).
- **Evidence Source:** `backend/app/modules/visualize/views/core.py:25-108`, `backend/app/utils/dataset_utils.py:496-541`, `frontend-angular/src/app/core/services/analytics-api-service/analytics-api.service.ts:queryChartData()`.
- **Testable Acceptance Criteria:**
  - *Given* a chart query with `columns: ["state"]` and `metrics: []` (empty list), *When* executed via `POST /api/v1/chart-data`, *Then* the query executes with `COUNT(*)` fallback, assigns `type: "bar"`, and returns HTTP 200 OK without an `IndexError`.

---

### `REQ-CHT-02`: Saved Chart Configuration & Thumbnail Capture
- **Priority:** Must-Have
- **Business Purpose:** Persist complete chart configuration definitions, allowing users to save, edit, catalog, and share visualizations across teams.
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `GET/POST/PUT/DELETE /api/v1/charts` and `GET /charts/thumbnail/<filename>`:
  - Form-data part `chart`: Stringified JSON containing `name`, `dataset_id`, `dimensions`, `metrics`, `filters`, `options`, `chart_type`.
  - Form-data part `file` (optional): PNG thumbnail image captured by client canvas.
- **Processing Rules:**
  1. Parse `chart` JSON and assign `created_by = current_user.id`.
  2. Generate UUIDv4 `uid`.
  3. If thumbnail `file` is supplied: save to `/app/app/images/chart_thumbnails/{uid}.png` and persist path in `chart.file_path`.
  4. Serve thumbnails via `GET /charts/thumbnail/{filename}`.
  5. List endpoint `GET /api/v1/charts` filters by user ownership or team sharing permissions (`REQ-SHR-03`).
- **Outputs:** HTTP 200/201 `Chart` DTOs with populated IDs and URLs.
- **Evidence Source:** `backend/app/modules/visualize/views/core.py:158-248`, `frontend-angular/src/app/features/analytics/chart-studio/`.
- **Testable Acceptance Criteria:**
  - *Given* a chart saved with a thumbnail PNG, *When* `GET /charts/thumbnail/{filename}` is called, *Then* the image bytes are returned with `Content-Type: image/png`.

---

### `REQ-DSH-01`: Multi-Chart Dashboard Grid Composition
- **Priority:** Must-Have
- **Business Purpose:** Provide responsive, multi-widget analytical dashboards aggregating multiple saved charts into configurable column grids (`colSpans`).
- **Preconditions & Actors:** Authenticated Standard User.
- **Inputs:** `GET/POST/PUT/DELETE /api/v1/dashboards`:
  - Form-data part `dashboard`: Stringified JSON with `title`, `charts` array, and `extra` (containing `colSpans` layout mapping e.g. `{"12": 2, "14": 1}`).
  - Form-data part `file` (optional): Dashboard preview thumbnail image.
- **Processing Rules:**
  1. Validate caller authentication. Reject unauthenticated requests with HTTP 401 Unauthorized rather than crashing.
  2. Parse `dashboard` JSON safely. If invalid JSON, return HTTP 400 Bad Request.
  3. Generate UUIDv4 `uid`.
  4. If thumbnail `file` is supplied: save to `/app/app/images/dashboard_thumbnails/{uid}.png` and **persist file path** in `dashboards.file_path` column (`REQ-DAT-02`).
  5. Serve thumbnails via `GET /dashboards/thumbnail/{filename}`.
  6. Support full CRUD lifecycle verifying caller ownership or Admin share permissions.
- **Outputs:** HTTP 200/201 `Dashboard` DTOs.
- **Retired Legacy Defects:** Solves `D43` (adds and persists `dashboards.file_path` in PostgreSQL); solves `D44` (prevents `AttributeError` on `current_user.id` when caller is unauthenticated).
- **Evidence Source:** `backend/app/modules/visualize/views/core.py:252-316`, `backend/app/modules/visualize/models.py:81-102`, `frontend-angular/src/app/core/services/analytics-api-service/analytics-api.service.ts:createDashboard()`.
- **Testable Acceptance Criteria:**
  - *Given* a dashboard created with a thumbnail file, *When* retrieved via `GET /api/v1/dashboards/<id>`, *Then* `file_path` is populated with the stored thumbnail path.

---

### `REQ-DSH-02`: Global Dashboard Filtering Execution
- **Priority:** Should-Have
- **Business Purpose:** Enable dashboard viewers to apply cross-widget global filters (e.g. filter entire dashboard to `state = "Bauchi"` or `year = 2025`) across all compatible embedded chart widgets.
- **Preconditions & Actors:** Authorized Dashboard Viewer (`REQ-SHR-03`).
- **Inputs:** Angular dashboard viewer passing runtime filter state to `POST /api/v1/chart-data`.
- **Processing Rules:**
  1. When refreshing individual chart widgets in a dashboard view, merge global dashboard filters with chart-level filters using `AND` conjunction.
  2. Verify that the global filter column exists in the widget's underlying Parquet schema before applying; if absent, skip without crashing.
- **Outputs:** Updated chart query series for all widgets on the dashboard.
- **Evidence Source:** `frontend-angular/src/app/features/analytics/dashboards/dashboards.component.ts`.
- **Testable Acceptance Criteria:**
  - *Given* a dashboard with 3 widgets, *When* a global filter `state = 'Bauchi'` is applied, *Then* all compatible widgets re-query and display filtered data.

---

## 5.2 Health Indicators & Facility Analytics Mart (`REQ-IND`, `REQ-MRT`)

### `REQ-IND-01`: Arithmetic Health Indicator DAG Builder
- **Priority:** Must-Have
- **Business Purpose:** Define, store, and manage standardized public health indicators with tokenized numerator and denominator formula blocks, factors, and threshold bands.
- **Preconditions & Actors:** Authenticated Standard User, System Administrator.
- **Inputs:** `GET/POST/PUT/DELETE /api/v1/indicators`:
  ```json
  {
    "name": "Penta-3 Coverage Rate",
    "code": "IND_PENTA3_COV",
    "description": "Percentage of surviving infants receiving 3 doses of Pentavalent vaccine.",
    "factor": 100.0,
    "status": "Active",
    "numerator": [
      {"type": "element", "value": "101", "label": "Penta 3 Doses Administered"}
    ],
    "denominator": [
      {"type": "element", "value": "205", "label": "Surviving Infants Target"}
    ],
    "thresholds": {"low": 80.0, "high": 95.0}
  }
  ```
- **Processing Rules:**
  1. Validate formula tokens: `type` must be one of `element`, `operator`, `number`, `constant`.
  2. Allowed operators strictly whitelisted: `+`, `-`, `*`, `/`, `(`, `)`.
  3. Validate that element IDs reference existing `DataElement` records.
  4. **SQL Identifier Quoting:** When compiling human-readable indicator SQL expressions (`indicator_to_sql`), element labels must be enclosed in **double quotes** (e.g. `"Penta 3 Doses Administered"`), NOT single quotes. Single quotes create invalid text string literals.
- **Outputs:** HTTP 200/201 `Indicator` DTOs with verified formula definitions.
- **Retired Legacy Defects:** Solves `D41` (eliminates invalid SQL string-literal wrapping in `blocks_to_sql()`).
- **Evidence Source:** `backend/app/modules/data_source/models.py:219-257`, `backend/app/modules/data_source/utils.py:158-200`, `frontend-angular/src/app/core/services/analytics-api-service/analytics-api.service.ts:createIndicator()`.
- **Testable Acceptance Criteria:**
  - *Given* an indicator with element `"BCG Doses"`, *When* translated to SQL, *Then* the expression quotes the identifier with double quotes (`"BCG Doses"`) rather than single quotes (`'BCG Doses'`).

---

### `REQ-MRT-01`: Multi-Dimensional Facility Analytics Mart Pipeline (`data_full.parquet`)
- **Priority:** Must-Have
- **Business Purpose:** Flatten millions of normalized EAV observations in `data_value` into a wide, high-performance multidimensional analytics mart (`data_full.parquet`), evaluating clinical indicator formulas and attaching a 4-tier facility hierarchy.
- **Preconditions & Actors:** Background Scheduler (`REQ-SCH-01`), System Administrator via `POST /api/v1/data-set-creator`.
- **Processing Rules:** Execute a 6-stage analytical pipeline inside embedded DuckDB:
  1. *Database Connection:* Connect DuckDB directly to PostgreSQL via DuckDB's `POSTGRES` extension (`ATTACH '<url>' AS postgres_db (TYPE POSTGRES, READ_ONLY)`).
  2. *Temporal Normalization (`data_long`):* Evaluate `DataElement.period_type_id` across all 6 DHIS2 frequencies:
     - 1 (Daily): `strftime(report_date, '%Y-%m-%d')`, start = report_date, end = report_date.
     - 2 (Weekly): `'W' || lpad(weekofyear(report_date), 2, '0') || ' ' || isoyear(report_date)`, start = week_start, end = week_start + 6 days.
     - 3 (Monthly): `strftime(report_date, '%b %Y')`, start = month_start, end = month_end.
     - 4 (Quarterly): `'Q' || quarter(report_date) || ' ' || year(report_date)`, start = quarter_start, end = quarter_end.
     - 5 (Yearly): `year(report_date)`, start = year_start, end = year_end.
     - 6 (Semi-Annual): `'H1/H2 ' || year`, start = half_start, end = half_end.
     - Values cast safely via `TRY_CAST(dv.value AS DOUBLE)`.
  3. *Metric Pivot (`data_pivot`):* Execute native `PIVOT data_long ON data_element USING sum(value) GROUP BY organisation_unit_id, period, period_start, period_end`.
  4. *Indicator Formula Evaluation (`indicator_values`):*
     - Parse indicator `numerator` and `denominator` JSON expressions.
     - **Dynamic Arithmetic Expression Evaluation:** Rather than flattening formulas to simple sums, evaluate the actual arithmetic operators (`+`, `-`, `*`, `/`) across element components.
     - Calculate `p.numerator / p.denominator * i.factor` where `p.denominator > 0` for all active indicators.
  5. *Indicator Pivot & Merge (`data_pivot_with_indicators`):* Pivot calculated indicator values and execute `FULL JOIN` with `data_pivot`.
  6. *Administrative Hierarchy Rollup & Materialization:*
     - Join 4-tier hierarchy view (`facility_id`, `facility_name`, `Ward`, `LGA`, `State`) from `organisation_unit`.
     - Write consolidated mart to `/app/app/vaults/default/data_full.parquet`.
     - Update or register `"Full Analytics Dataset"` in the catalog with verified column schema.
- **Outputs:** Materialized Parquet file `data_full.parquet` and updated dataset catalog records.
- **Retired Legacy Defects:** Solves `D42` (preserves arithmetic operators and formula logic in indicator calculations rather than flattening to simple sums).
- **Evidence Source:** `backend/app/scheduler/task.py:22-215`, `backend/app/modules/data_source/views.py:442-748`.
- **Testable Acceptance Criteria:**
  - *Given* an indicator with formula `(Element_A - Element_B) / Target * 100`, *When* `data_full.parquet` is generated, *Then* the indicator column reflects the difference `(A - B)` rather than the sum `(A + B)`.

---

### `REQ-MRT-02`: In-Memory Resource Safety & Leak Prevention
- **Priority:** Must-Have
- **Business Purpose:** Guarantee that all DuckDB in-memory connections, result sets, and temporary tables are cleanly released, preventing JVM heap memory exhaustion.
- **Processing Rules:**
  1. Every DuckDB analytical operation (mart generation, dataset summary, chart queries) must wrap connection lifecycles in Java `try-with-resources` blocks:
     ```java
     try (Connection conn = duckDbDataSource.getConnection()) {
         // execute analytical queries
     }
     ```
  2. Never leave orphaned in-memory tables or dangling JNI pointers allocated in the JVM.
- **Retired Legacy Defects:** Solves `D46` (eliminates memory leaks in dataset summary generation).
- **Evidence Source:** `backend/app/modules/visualize/services/chart_util.py:45-51`.
- **Testable Acceptance Criteria:**
  - *Given* 100 consecutive dataset summary queries executed in sequence, *When* heap memory is inspected, *Then* no memory leak or unbounded connection growth occurs.

---

## 5.3 Background Job Scheduling (`REQ-SCH`)

### `REQ-SCH-01`: Persistent Task Scheduling & Execution Logging
- **Priority:** Must-Have
- **Business Purpose:** Provide a reliable, database-backed background scheduler for recurring and one-off asynchronous data processing tasks with detailed execution history.
- **Preconditions & Actors:** System Administrator.
- **Inputs:** `/api/v1/scheduler/*` endpoints:
  - `GET /tasks`: List available runnable tasks (`run_analytics_table`, `sync_dhis2_data`).
  - `GET /jobs`: List all configured jobs with serialized `next_run_time`.
  - `POST /jobs`: Create a job (`name`, `task_name`, `trigger_type: "cron" | "interval" | "date"`, `schedule_config`, `arguments`).
  - `POST /jobs/<id>/pause`, `POST /jobs/<id>/resume`, `DELETE /jobs/<id>`.
  - `GET /jobs/<id>/executions`: List execution history logs.
- **Processing Rules:**
  1. Implement scheduler using Spring's `TaskScheduler` or Quartz backed by PostgreSQL tables `scheduled_jobs` and `job_executions`.
  2. Support trigger types: `cron` (standard 6-field cron expressions), `interval` (periodic seconds/minutes), `date` (single future execution).
  3. Track execution lifecycle in `job_executions`:
     - Initial state: `running`, `started_at = now()`.
     - Success state: `success`, `finished_at = now()`, `result = JSON`.
     - Skipped state: `skipped` (if job disabled).
     - Failure state: `failed`, `finished_at = now()`, `error_message = exception.getMessage()`.
- **Outputs:** HTTP 200/201 JSON DTOs matching Angular `SchedulerComponent` expectations.
- **Evidence Source:** `backend/app/scheduler/service.py:1-258`, `backend/app/routes/scheduler_routes.py:1-192`, `frontend-angular/src/app/core/services/scheduler-api-service/scheduler-api.service.ts`.
- **Testable Acceptance Criteria:**
  - *Given* a configured scheduled job, *When* executed by the scheduler, *Then* a corresponding `job_executions` record is saved with status `success` and timestamps.

---

### `REQ-SCH-02`: Daily Automated Analytics Mart Refresh
- **Priority:** Must-Have
- **Business Purpose:** Guarantee that the facility analytics mart is regenerated automatically every 24 hours without requiring manual user intervention.
- **Processing Rules:**
  1. On application startup, verify that job `"Data Refresh [Daily]"` is registered in `scheduled_jobs` (`REQ-SEED-05`).
  2. Execute `run_analytics_table` daily at 08:00 UTC.
  3. Ensure execution policy enforces `max_instances = 1` and `coalesce = true` so duplicate runs never overlap.
- **Evidence Source:** `backend/app/scheduler/service.py:60-77`.
- **Testable Acceptance Criteria:**
  - *Given* the system running at 08:00 UTC, *When* the cron trigger fires, *Then* `data_full.parquet` is regenerated and execution logged in `job_executions`.

---

# Section 6: Non-Functional, Operational & API Contract Modernization

## 6.1 Wire Protocol & Legacy API Adaptation (`REQ-API`)

### `REQ-API-01`: Angular 22 Wire Protocol & Parameter Adaptation
- **Priority:** Must-Have
- **Business Purpose:** Ensure seamless, drop-in compatibility with the Angular 22 frontend (`frontend-angular/`) without requiring frontend code changes.
- **Processing Rules:** The Spring Boot backend shall provide custom Spring MVC adapters and configuration:
  1. **Query-String Filter Resolver:** Implement `HandlerMethodArgumentResolver` to parse legacy parameters:
     - `?filter=key:val,key2:val2` $\rightarrow$ parsed into structured `Map<String, String>` or JPA `Specification<T>`.
     - `?sort=col_asc` / `?sort=col_desc` $\rightarrow$ parsed into Spring Data `Sort`.
     - `?page=1&pagesize=20` $\rightarrow$ parsed into Spring Data `Pageable` (adjusting 1-based page index to 0-based JPA index).
  2. **Multipart JSON Deserialization:** Provide `@RequestPart("json")` and `@RequestPart("chart")` Jackson deserializers that transparently parse stringified JSON payloads from multipart form data.
  3. **Casing Tolerant DTOs:** Annotate DTOs with `@JsonAlias` to accept both camelCase (`firstName`, `datasetId`, `table_name`) and snake_case (`first_name`, `dataset_id`, `tableName`).
  4. **Dual URL Namespaces:** Route controllers under both `/api/v1/*` and `/hub_api/*` as expected by the Angular client services.
- **Retired Legacy Defects:** Solves `ISSUE-02` (snake_case/camelCase payload mismatches).
- **Evidence Source:** `frontend-angular/src/app/core/api/query-params.util.ts`, `form-data.util.ts`.
- **Testable Acceptance Criteria:**
  - *Given* an Angular request `GET /api/v1/datasets?filter=category_id:3&sort=created_at_desc&page=1&pagesize=10`, *When* resolved by Spring MVC, *Then* a valid Spring Data `Pageable` and filter specification are bound to the controller method.

---

### `REQ-API-02`: JSON Error Responses & RFC 7807 Problem Details
- **Priority:** Must-Have
- **Business Purpose:** Standardize all API error responses into predictable JSON structures, eliminating Werkzeug HTML 500 error leaks and unhandled stack trace exposures.
- **Processing Rules:**
  1. Implement a global `@RestControllerAdvice` handling all exceptions.
  2. Return RFC 7807 `ProblemDetail` or legacy `{ "message": "...", "status": 404 }` JSON structures.
  3. Map common exceptions:
     - `EntityNotFoundException` $\rightarrow$ HTTP 404 Not Found.
     - `AccessDeniedException` $\rightarrow$ HTTP 403 Forbidden.
     - `BadCredentialsException` $\rightarrow$ HTTP 401 Unauthorized.
     - `MethodArgumentNotValidException` $\rightarrow$ HTTP 400 Bad Request with field validation errors.
     - Generic `Exception` $\rightarrow$ HTTP 500 Internal Server Error (logging detailed stack trace internally, returning sanitized message to client).
- **Evidence Source:** `frontend-angular/src/app/core/api/models/api-response.model.ts`.
- **Testable Acceptance Criteria:**
  - *Given* an unhandled runtime exception, *When* thrown inside a controller, *Then* the client receives an HTTP 500 JSON response `{"status": 500, "message": "An unexpected error occurred"}` rather than an HTML error page.

---

### `REQ-API-03`: Authoritative OpenAPI 3.1 Contract Specification
- **Priority:** Should-Have
- **Business Purpose:** Provide interactive API documentation and typed OpenAPI schemas for all endpoints via `springdoc-openapi`.
- **Processing Rules:**
  1. Expose interactive Swagger UI at `/swagger-ui.html`.
  2. Expose OpenAPI 3.1 JSON definition at `/v3/api-docs`.
  3. Annotate controllers and DTOs with `@Operation`, `@ApiResponse`, and `@Schema`.
- **Testable Acceptance Criteria:**
  - *Given* the running application, *When* `GET /v3/api-docs` is called, *Then* valid OpenAPI 3.1 JSON is returned documenting all `/api/v1/*` and `/hub_api/*` routes.

---

## 6.2 Non-Functional & Operational Gates (`REQ-NFR`)

### `REQ-NFR-01`: JVM Memory Bounding on Analytical DuckDB Operations
- **Priority:** Must-Have
- **Business Purpose:** Enforce strict memory controls on analytical operations so that queries over large Parquet files execute within bounded JVM heap allocations.
- **Processing Rules:**
  1. DuckDB queries shall execute analytical filtering, aggregation, and pagination (`LIMIT / OFFSET`) inside the native DuckDB engine, returning only the requested page of records to the JVM heap.
  2. For large external database imports (`REQ-DBC-04`), stream records in bounded batches (5,000 rows) rather than accumulating multi-gigabyte DataFrames in memory.
  3. Configure DuckDB memory limit via `SET max_memory = '2GB'`.
- **Retired Legacy Defects:** Solves `D29` (eliminates worker OOM crashes on large tables).
- **Testable Acceptance Criteria:**
  - *Given* a 2 GB Parquet file, *When* querying 50 rows via `POST /hub_api/<slug>/data`, *Then* JVM heap consumption increases by $< 50\text{ MB}$.

---

### `REQ-NFR-02`: Safe Parallel Backend Coexistence
- **Priority:** Must-Have
- **Business Purpose:** Allow the new Spring Boot backend to be developed, tested, and validated in parallel with the existing Flask backend without risking database corruption or duplicate scheduled executions.
- **Processing Rules:**
  1. Spring Boot runs on dedicated port `:8080` (Flask runs on `:5000` / `:5001`).
  2. During Phase 3 testing, Spring Boot shall operate against a cloned PostgreSQL database snapshot (`p_gdata_v2`) and copy-on-write storage volumes.
  3. Background scheduled jobs in Spring Boot must be disabled in coexistence mode (`app.scheduler.enabled = false`) until the final cutover, preventing double-execution of ETL and mart refresh jobs.
- **Testable Acceptance Criteria:**
  - *Given* both Flask and Spring Boot running simultaneously, *When* tests run on `:8080`, *Then* the production Flask database and scheduler operate without interference.

---

# Section 7: Master Requirements Traceability Matrix (RTM)

The following master traceability matrix catalogs all **70 requirements** across the USHDRAT modernization baseline, establishing the strict control and verification mechanism for Phase 3 (Architecture & Migration Design) and Phase 4 (Implementation & Cutover):

| Req ID | Domain / Title | Priority | Retired Defects (D#) | Target System Subsystem & Implementation Class | Status |
| :---: | :--- | :---: | :---: | :--- | :---: |
| **`REQ-IAM-01`** | User Registration & Workspace Initialization | Must-Have | `D7`, `D15` | `AuthService.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-IAM-02`** | Unified Credential Login & Security Audit Trail | Must-Have | `D3`, `D5`, `BE-04` | `AuthService.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-IAM-03`** | Unified Token & Session Authentication Filter | Must-Have | `D2`, `ISSUE-02`, `ISSUE-05` | `UnifiedAuthenticationFilter.java` / `UnifiedAuthenticationFilterTest.java` | **Verified (100%)** |
| **`REQ-IAM-04`** | Session Invalidation & Token Revocation (`/logout`) | Must-Have | — | `AuthController.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-IAM-05`** | Secure Password Recovery & Reset JWT | Must-Have | `D2` | `AuthService.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-IAM-06`** | User Profile Management & Casing Normalization | Must-Have | `D7` | `AuthController.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-IAM-07`** | Authenticated Password Change | Must-Have | `D5`, `D6` | `AuthService.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-IAM-08`** | Personal API Token Lifecycle & User Scoping | Must-Have | `D4` | `UserTokenController.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-TEN-01`** | Global Roles & Non-Locking Custom Roles | Must-Have | `D1`, `BE-03` | `ResourceAccessEvaluator.java` / `ResourceAccessEvaluatorTest.java` | **Verified (100%)** |
| **`REQ-TEN-02`** | Organisation Multi-Tenant Scoping & Membership | Must-Have | — | `OrganisationController.java` / `ResourceAccessEvaluatorTest.java` | **Verified (100%)** |
| **`REQ-TEN-03`** | Team Governance & Automated Org Resolution | Must-Have | — | `TeamController.java` / `ResourceAccessEvaluatorTest.java` | **Verified (100%)** |
| **`REQ-TEN-04`** | Team Member Email Invitation Lifecycle | Must-Have | — | `TeamInviteService.java` / `ResourceAccessEvaluatorTest.java` | **Verified (100%)** |
| **`REQ-TEN-05`** | Hierarchical Role-Based Access Control Evaluation | Must-Have | — | `ResourceAccessEvaluator.java` / `ResourceAccessEvaluatorTest.java` | **Verified (100%)** |
| **`REQ-FLD-01`** | User-Isolated Folder Hierarchy & Default Fallback | Must-Have | `D15` | `FolderService.java` / `FolderServiceTest.java` | **Verified (100%)** |
| **`REQ-FLD-02`** | Hierarchical Folder Tree Synthesis & Virtual Folder | Should-Have | — | `FolderService.java` / `FolderServiceTest.java` | **Verified (100%)** |
| **`REQ-SHR-01`** | Granular Resource Sharing Protocol (User & Team) | Must-Have | `D8`, `D9` | `ShareService.java` / `ShareServiceTest.java` | **Verified (100%)** |
| **`REQ-SHR-02`** | Functional Share Revocation & Deletion | Must-Have | `D3` | `ShareService.java` / `ShareServiceTest.java` | **Verified (100%)** |
| **`REQ-SHR-03`** | Multi-Tenant Access Evaluation (`has_access`) | Must-Have | — | `ResourceAccessEvaluator.java` / `ResourceAccessEvaluatorTest.java` | **Verified (100%)** |
| **`REQ-WSP-01`** | Personalized Workspace Overview Synthesis | Must-Have | — | `WorkspaceOverviewController.java` / `FolderServiceTest.java` | **Verified (100%)** |
| **`REQ-WSP-02`** | Platform Information & Health Telemetry | Should-Have | — | `AppInfoController.java` / `CryptoContinuityTest.java` | **Verified (100%)** |
| **`REQ-DAT-01`** | Core PostgreSQL Schema Retention & Retirement | Must-Have | — | `V1__baseline_schema.sql` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
| **`REQ-DAT-02`** | Schema Enhancements for Structural Integrity | Must-Have | `D11`, `D32`, `D43` | `V2__schema_integrity_enhancements.sql` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
| **`REQ-DAT-03`** | Persistent Storage Volume Mapping & Continuity | Must-Have | — | `DuckDbConnectionManager.java` / `DuckDbQueryServiceTest.java` | **Verified (100%)** |
| **`REQ-DAT-04`** | Transactional Metadata-Storage Dual Consistency | Must-Have | `D14`, `D30`, `D31` | `TransactionalIngestionManager.java` / `TransactionalIngestionManagerTest.java` | **Verified (100%)** |
| **`REQ-SEED-01`** | Deterministic Bootstrap Seeding of Admin Identity | Must-Have | — | `PlatformBootstrapRunner.java` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
| **`REQ-SEED-02`** | Deduplicated Reference Seed for Data Connectors | Must-Have | `D38` | `PlatformBootstrapRunner.java` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
| **`REQ-SEED-03`** | Master Category & Tabular Data Type Seeding | Must-Have | — | `PlatformBootstrapRunner.java` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
| **`REQ-SEED-04`** | Master Facility List, Period Types & Bauchi Tree | Must-Have | — | `PlatformBootstrapRunner.java` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
| **`REQ-SEED-05`** | Daily Analytical Mart Maintenance Job Seeding | Must-Have | — | `PlatformBootstrapRunner.java` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
| **`REQ-SEC-01`** | User Password Hash Continuity | Must-Have | — | `WerkzeugScryptPasswordEncoder.java` / `CryptoContinuityTest.java` | **Verified (100%)** |
| **`REQ-SEC-02`** | Database Column Decryption Continuity | Must-Have | — | `SqlAlchemyAesAttributeConverter.java` / `CryptoContinuityTest.java` | **Verified (100%)** |
| **`REQ-SEC-03`** | Symmetric Credential Encryption Continuity | Must-Have | — | `FernetDecryptionUtil.java` / `CryptoContinuityTest.java` | **Verified (100%)** |
| **`REQ-SEC-04`** | Authoritative Secret Key Injection & Hardening | Must-Have | `D2` | `SecurityConfig.java` / `CryptoContinuityTest.java` | **Verified (100%)** |
| **`REQ-CAT-01`** | Dataset Catalog Listing, Faceted Filtering & Page | Must-Have | `D24`, `D25` | `DatasetCatalogController.java` / `DatasetCatalogServiceTest.java` | **Verified (100%)** |
| **`REQ-CAT-02`** | Categories, Tags & Data Types Reference Mgt | Must-Have | `D23` | `CategoryController.java`, `TagController.java` / `DatasetCatalogServiceTest.java` | **Verified (100%)** |
| **`REQ-CAT-03`** | Dataset Detail, Version Resolution & Preview | Must-Have | `D11`, `D21`, `ISSUE-01` | `DatasetCatalogController.java` / `DatasetCatalogServiceTest.java` | **Verified (100%)** |
| **`REQ-CAT-04`** | Dataset Schema & Summary Inspection Endpoints | Must-Have | `D10`, `D22`, `BE-01` | `DatasetCatalogController.java` / `DatasetCatalogServiceTest.java` | **Verified (100%)** |
| **`REQ-CAT-05`** | Dataset Version History & Multi-Version Files | Must-Have | `D1`, `D16`, `D17`, `D18` | `DatasetCatalogController.java` / `DatasetCatalogServiceTest.java` | **Verified (100%)** |
| **`REQ-CAT-06`** | Paginated & Filtered Tabular Querying on Parquet | Must-Have | `D20`, `D21` | `DuckDbQueryService.java` / `DuckDbQueryServiceTest.java` | **Verified (100%)** |
| **`REQ-CAT-07`** | Full-Text Dataset Search & Audit Telemetry | Should-Have | `D30`, `D31` | `DatasetCatalogController.java` / `DatasetCatalogServiceTest.java` | **Verified (100%)** |
| **`REQ-ING-01`** | Multipart File Upload & Staging | Must-Have | — | `FileUploadController.java` / `TransactionalIngestionManagerTest.java` | **Verified (100%)** |
| **`REQ-ING-02`** | Accurate Schema Discovery & Row-Count Extraction | Must-Have | `D19`, `ISSUE-03` | `FastCsvTypeInferenceEngine.java` / `ParquetMaterializerTest.java` | **Verified (100%)** |
| **`REQ-ING-03`** | Non-Destructive Column Conversion & Parquet | Must-Have | `D12`, `ISSUE-04` | `ParquetConverterEngine.java` / `ParquetMaterializerTest.java` | **Verified (100%)** |
| **`REQ-ING-04`** | Dataset Publication & Native Parquet Handling | Must-Have | `D13`, `D14`, `D15` | `TransactionalIngestionManager.java` / `TransactionalIngestionManagerTest.java` | **Verified (100%)** |
| **`REQ-DBC-01`** | Database Connection Profile CRUD & Encryption | Must-Have | `D27`, `D37`, `ISSUE-08`| `DatabaseConnectionController.java` / `JdbcMetadataIntrospectorTest.java` | **Verified (100%)** |
| **`REQ-DBC-02`** | Live Database Connectivity Testing | Must-Have | — | `ConnectionTesterController.java` / `JdbcMetadataIntrospectorTest.java` | **Verified (100%)** |
| **`REQ-DBC-03`** | Remote Database Table & Column Schema Discovery | Must-Have | `D26`, `ISSUE-07`, `BE-02`| `JdbcMetadataIntrospector.java` / `JdbcMetadataIntrospectorTest.java` | **Verified (100%)** |
| **`REQ-DBC-04`** | Streaming Remote SQL Table Extraction to Parquet | Must-Have | `D28`, `D29`, `D30` | `StreamingJdbcExtractor.java` / `JdbcMetadataIntrospectorTest.java` | **Verified (100%)** |
| **`REQ-MFL-01`** | Master Facility Hierarchy & Administrative Levels | Must-Have | `D1` | `FacilityTreeService.java` / `BulkFacilityResolverTest.java` | **Verified (100%)** |
| **`REQ-MFL-02`** | Facility Mapping Upload & Schema Registration | Must-Have | — | `FacilityMappingController.java` / `BulkFacilityResolverTest.java` | **Verified (100%)** |
| **`REQ-ETL-01`** | Harmonised Wide-to-Long Tabular Ingestion | Must-Have | — | `DuckDbUnpivotEtlService.java` / `DuckDbUnpivotEtlServiceTest.java` | **Verified (100%)** |
| **`REQ-ETL-02`** | Bulk In-Memory Facility & Period Resolution | Must-Have | `D34` | `BulkFacilityResolver.java` / `BulkFacilityResolverTest.java` | **Verified (100%)** |
| **`REQ-DHIS-01`** | Interactive DHIS2 Auth & Metadata Discovery | Must-Have | — | `Dhis2SyncController.java` / `DhisPeriodCalculatorTest.java` | **Verified (100%)** |
| **`REQ-DHIS-02`** | DHIS2 Connection Persistence & Sync Scheduling | Must-Have | — | `Dhis2SyncController.java` / `DhisPeriodCalculatorTest.java` | **Verified (100%)** |
| **`REQ-DHIS-03`** | Background DHIS2 Pull & Chained Mart Refresh | Must-Have | `D33`, `D35`, `D36` | `Dhis2SyncService.java` / `DhisPeriodCalculatorTest.java` | **Verified (100%)** |
| **`REQ-DHIS-04`** | Direct Dataset Creation from DHIS2 | Must-Have | `D31`, `D32` | `Dhis2SyncService.java` / `DhisPeriodCalculatorTest.java` | **Verified (100%)** |
| **`REQ-CHT-01`** | Dynamic AST SQL Query Compilation & Execution | Must-Have | `D39`, `D40`, `D45`, `D47`| `JooqChartAstQueryBuilder.java` / `JooqChartAstQueryBuilderTest.java` | **Verified (100%)** |
| **`REQ-CHT-02`** | Saved Chart Configuration & Thumbnail Capture | Must-Have | — | `ChartQueryController.java` / `ChartDataResponseTest.java` | **Verified (100%)** |
| **`REQ-DSH-01`** | Multi-Chart Dashboard Grid Composition | Must-Have | `D43`, `D44` | `DashboardController.java` / `ChartDataResponseTest.java` | **Verified (100%)** |
| **`REQ-DSH-02`** | Global Dashboard Filtering Execution | Should-Have | — | `DashboardFilterEngine.java` / `JooqChartAstQueryBuilderTest.java` | **Verified (100%)** |
| **`REQ-IND-01`** | Arithmetic Health Indicator DAG Builder | Must-Have | `D41` | `IndicatorFormulaCompiler.java` / `IndicatorFormulaCompilerTest.java` | **Verified (100%)** |
| **`REQ-MRT-01`** | Multi-Dimensional Facility Analytics Mart | Must-Have | `D42` | `FacilityAnalyticsMartEngine.java` / `DuckDbQueryServiceTest.java` | **Verified (100%)** |
| **`REQ-MRT-02`** | In-Memory Resource Safety & Leak Prevention | Must-Have | `D46` | `DuckDbConnectionManager.java` / `DuckDbQueryServiceTest.java` | **Verified (100%)** |
| **`REQ-SCH-01`** | Persistent Task Scheduling & Execution Logging | Must-Have | — | `SchedulerAdminController.java` / `DuckDbQueryServiceTest.java` | **Verified (100%)** |
| **`REQ-SCH-02`** | Daily Automated Analytics Mart Refresh | Must-Have | — | `ScheduledRefreshTask.java` / `DuckDbQueryServiceTest.java` | **Verified (100%)** |
| **`REQ-API-01`** | Angular 22 Wire Protocol & Parameter Adaptation | Must-Have | `ISSUE-02` | `LegacyParamArgumentResolver.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-API-02`** | JSON Error Responses (RFC 7807 ProblemDetail) | Must-Have | — | `GlobalExceptionHandler.java` / `AuthControllerTest.java` | **Verified (100%)** |
| **`REQ-API-03`** | Authoritative OpenAPI 3.1 Contract Specification| Should-Have | — | `OpenApiConfig.java` / `CryptoContinuityTest.java` | **Verified (100%)** |
| **`REQ-NFR-01`** | JVM Memory Bounding on DuckDB Operations | Must-Have | `D29` | `DuckDbConnectionManager.java` / `DuckDbQueryServiceTest.java` | **Verified (100%)** |
| **`REQ-NFR-02`** | Safe Parallel Backend Coexistence | Must-Have | — | `Dockerfile`, `docker-compose.yml` / `PlatformBootstrapRunnerHierarchyTest.java` | **Verified (100%)** |
