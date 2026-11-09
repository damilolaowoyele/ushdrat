# Part VII: Scheduling, Jobs and Administration

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Background Automation, Job Orchestration, Team Governance, Granular Sharing, and Personal Access Tokens*

---

## 1. Background Automation & The Job Scheduler

### Level 1: Functional Explanation (The User's Perspective)

#### Why Public Health Platforms Need Scheduled Automation
Public health surveillance operates on predictable, routine cycles. Every month, peripheral clinics submit immunization and maternal health tallies; every night, external health management information systems (such as national DHIS2 instances) update aggregate reporting rates; and every morning, state epidemiologists require refreshed analytical dashboards.

Relying on manual human intervention to synchronize databases and regenerate analytics introduces delays, data staleness, and human error. USHDRAT provides a robust, built-in **Background Job Scheduler** that automates routine data operations behind the scenes.

Typical automated workflows include:
* **Nightly Routine Synchronization:** Pulling the latest aggregate routine data from national DHIS2 servers at 02:00 AM.
* **Consolidated Mart Recompilation:** Automatically regenerating the Master Facility Analytics Mart (`data_full.parquet`) immediately after routine synchronization finishes.
* **External Database Extraction:** Periodically polling partner SQL databases (e.g., electronic medical record servers or logistics databases) for new transactional records.
* **Housekeeping & Cache Eviction:** Purging expired user invitation tokens and clearing temporary upload staging files.

#### The Job Scheduler Dashboard
The **Scheduler Dashboard** (`/operations/scheduler`) provides system administrators and data managers with complete operational oversight of all automated pipelines.

Administrators can:
1. **View Configured Jobs:** Inspect task names, target data pipelines, trigger types (Cron vs. Interval), and next scheduled execution times.
2. **Control Execution:** Pause or resume scheduled jobs with a single click, or trigger an immediate on-demand execution run ("Run Now").
3. **Audit Execution History:** Inspect the chronological log of every job execution, including start timestamps, run durations in milliseconds, completion statuses (`SUCCESS`, `FAILED`, `SKIPPED_OVERLAP`), and full diagnostic error logs.

![Scheduler Jobs and History Screen](assets/screenshots/05-operations/scheduler-jobs-and-history.png)  
*Figure 7.1: The Background Job Scheduler screen showing the active task registry, trigger controls, and the detailed execution history monitor.*

#### Visual Walkthrough & Key Controls
| Area / Control | Visual Location | Functional Purpose |
| :--- | :--- | :--- |
| **New Job Button** | Top Right Header | Opens the scheduled job creation modal to define new automated background tasks. |
| **Active Jobs Registry** | Top Data Table | Lists all configured jobs, their trigger types, cron patterns, and enable/pause status switches. |
| **Run Now Action** | Job Row Actions Menu | Manually dispatches an immediate execution of the selected job without waiting for its scheduled time. |
| **Pause / Resume Toggle** | Job Row Switch | Temporarily suspends job scheduling without deleting the configuration. |
| **Execution History Table** | Bottom Section | Comprehensive audit log of past executions displaying duration, completion status, and error details. |
| **Stack Trace Drawer** | Failed Execution Row | Expandable drawer showing the complete Java exception stack trace for debugging failed executions. |

---

### Level 2: Behind-the-Scenes Technical Explainer

#### Scheduler Engine Architecture
USHDRAT's background automation engine is composed of two coordinated Spring Boot services: `SpringTaskSchedulerManager` and `JobExecutionOrchestrator`.

```mermaid
flowchart TD
    subgraph MANAGER["1. Spring Task Scheduler Manager"]
        STARTUP["ApplicationReadyEvent\n(Bootstrap Active Jobs)"]
        TASK_POOL["ThreadPoolTaskScheduler\n(Pool Size: 5, Prefix: 'ushdrat-sched-')"]
        TRIGGERS["CronTrigger / FixedDelay / DateTrigger"]
    end

    subgraph ORCHESTRATOR["2. Job Execution Orchestrator"]
        LOCK{"Single-Instance Lock\n(ConcurrentHashMap)"}
        DISPATCH["Task Dispatcher\n('sync_dhis2_data' | 'refresh_facility_mart')"]
        EXEC_LOG["JobExecutionEntity\n(PostgreSQL job_executions)"]
        CHAIN["Downstream Pipeline Chaining\n(Auto-Trigger Mart Refresh)"]
    end

    STARTUP --> TASK_POOL
    TASK_POOL --> TRIGGERS
    TRIGGERS -->|Fires| LOCK

    LOCK -->|Already Running| SKIPPED["Record SKIPPED_OVERLAP Status"]
    LOCK -->|Lock Acquired| DISPATCH

    DISPATCH -->|Execute Task| EXEC_LOG
    EXEC_LOG -->|Success / Finished| CHAIN
```

#### Key Technical Responsibilities of the Manager: `SpringTaskSchedulerManager.java`
* **Isolated Thread Pool:** Background tasks run inside a dedicated `ThreadPoolTaskScheduler` with a pool size of 5 threads (`ushdrat-sched-1` through `ushdrat-sched-5`). This ensures heavy analytical transformations never block incoming HTTP REST requests.
* **Lifecycle Initialization:** On application startup, an `@EventListener(ApplicationReadyEvent.class)` queries `scheduled_jobs` where `is_active = true` and dynamically registers each task.
* **Flexible Trigger Models:**
  * **Cron Expressions:** Standard 6-field Spring cron syntax (e.g., `0 0 2 * * ?` for 02:00 AM daily).
  * **Interval Delays:** Fixed delay intervals (in seconds) using `taskScheduler.scheduleWithFixedDelay(...)`.
  * **One-Time Date Triggers:** Precise future instant scheduling via `ZonedDateTime`.

#### Concurrency Safeguards & Execution Tracking: `JobExecutionOrchestrator.java`
When a trigger fires, the orchestrator enforces strict operational safety:
1. **Single-JVM Instance Execution Lock (`max_instances = 1`) `[ARCHITECTURAL BOUNDARY / LIMITATION]`:**
   Heavy tasks like DuckDB mart compilation or DHIS2 sync must never run concurrently with themselves. The orchestrator maintains an in-memory lock set (`ConcurrentHashMap.newKeySet()`). If a trigger fires while a previous run of the same job is still processing on the same JVM instance, the trigger is gracefully recorded with status `SKIPPED_OVERLAP`, preventing memory exhaustion and DuckDB write lock contention:
   ```java
   if (!runningJobs.add(jobId)) {
       JobExecutionEntity skipped = new JobExecutionEntity();
       skipped.setScheduledJobId(jobId);
       skipped.setStatus("SKIPPED_OVERLAP");
       executionRepository.save(skipped);
       return;
   }
   ```
   > **Architectural Boundary Note:** Because `runningJobs` is an in-memory `ConcurrentHashMap` set within the single Spring Boot process, it coordinates concurrency only within that JVM instance. If the platform is deployed in a horizontally scaled cluster across multiple container replicas, a distributed locking mechanism (such as PostgreSQL advisory locks or Redis Redlock) would be required to prevent overlapping executions across nodes.
2. **Precise Execution History & Duration:**
   Every execution creates a record in `job_executions`. Start and finish times are captured with `Instant.now()`, computing the exact execution duration in milliseconds (`Duration.between(start, finish).toMillis()`).
3. **Complete Stack Trace Capture:**
   If a background task encounters an unexpected network disconnection or database exception, the orchestrator catches the `Throwable`, converts the stack trace to a string via `StringWriter`, and persists it in `job_executions.stack_trace` for instant administrative diagnosis.
4. **Automated Pipeline Chaining:**
   The orchestrator implements event-driven pipeline chaining. Whenever a `sync_dhis2_data` job completes, the orchestrator automatically invokes `martEngine.generateFacilityMart(...)` in the `finally` block, ensuring that newly synchronized surveillance data is immediately compiled into the Master Facility Mart without requiring human intervention.

---

## 2. Teams, Collaboration & Granular Sharing

### Level 1: Functional Explanation (The User's Perspective)

#### Cross-Functional Team Collaboration
State health ministries and public health agencies are organized into specialized directorates and technical working groups:
* **The Routine Immunization Directorate** manages vaccine stock tallies, cold chain logistics, and drop-out rates.
* **The Maternal & Child Health Unit** tracks antenatal care attendance, facility deliveries, and maternal mortality audits.
* **The Disease Surveillance & Epidemiology Branch** monitors epidemic-prone diseases (cholera, measles, Lassa fever).
* **The Executive Leadership Team** requires high-level executive dashboards summarizing state-wide performance.

Sharing health datasets and analytical dashboards cannot be an "all-or-nothing" decision. If an analyst makes a draft dataset public, unverified data could mislead external partners; if data remains locked to a single personal user account, team members cannot collaborate.

USHDRAT resolves this with **Team Governance & Granular Sharing** (`/settings/teams`).

#### Team Governance & Member Management
Authorized team managers can:
* **Create Departmental Teams:** Group users by functional responsibility (e.g., `Bauchi M&E Technical Working Group`).
* **Invite Team Members:** Send secure email invitations containing expiring verification tokens.
* **Assign Team Roles:** Designate team members as Team Admins, Editors, or Viewers.

![Teams Governance Screen](assets/screenshots/05-operations/teams-governance-screen.png)  
*Figure 7.2: The Teams Governance screen showing active team workspaces, member rosters, and the invite collaborator modal.*

#### Granular Resource Sharing Model
Any dataset, chart, or dashboard in USHDRAT can be shared with specific individual users or with entire teams. When sharing a resource, the owner assigns one of three explicit permission levels:

| Permission Level | Role Code | Capabilities Granted |
| :--- | :---: | :--- |
| **Viewer** | `1` | Can view the resource, inspect data rows, explore charts, and apply dashboard filters. Cannot modify, edit, or delete the resource. |
| **Editor** | `2` | Can modify dataset metadata, edit chart dimensions and metrics, re-arrange dashboard grids, and update filters. Cannot delete the resource. |
| **Admin** | `3` | Full control. Can edit, re-share, assign team permissions, or permanently delete the resource. |

---

### Level 2: Behind-the-Scenes Technical Explainer

#### Team Invitation Token Architecture: `TeamService.java`
When an administrator invites a colleague via `/api/v1/teams/{id}/invites`, the backend executes strict verification:
1. **Duplicate Membership Prevention:** Checks whether the recipient's email is already registered and an active member of the target team.
2. **Cryptographic Token Generation:** Generates a secure, cryptographically random UUID token (`UUID.randomUUID().toString()`).
3. **7-Day Expiration Policy:** Sets the token expiration timestamp exactly 7 days into the future (`LocalDateTime.now().plus(7, ChronoUnit.DAYS)`).
4. **Relational Persistence:** Persists the invitation entity in the PostgreSQL `app_team_user_invite` table:
   ```sql
   INSERT INTO app_team_user_invite (team_id, email, user_role, invite_code, expires_at)
   VALUES (4, 'analyst@statehealth.gov.ng', 2, 'd7a9b1c2-xxxx-xxxx-xxxx-e5c1d2e3f4a5', '2026-11-13 14:00:00');
   ```

When the invited user clicks the invitation link, the system validates that the token exists, has not expired, and matches the authenticated user's email before granting membership.

#### Runtime Authorization Engine: `ResourceAccessEvaluator.java`
Security in USHDRAT is enforced dynamically at runtime using the Spring Security `@PreAuthorize` annotation linked to the custom bean `@accessEvaluator`:

```java
@PreAuthorize("@accessEvaluator.canAccess(#id, 'dataset', 'READ')")
```

The `ResourceAccessEvaluator` executes a 5-tier evaluation hierarchy:

```mermaid
flowchart TD
    START(["User Requests Access to Resource"]) --> SUPER{"1. Is User ROLE_ADMIN?"}
    
    SUPER -->|Yes| ALLOW(["GRANT ACCESS (Superuser Bypass)"])
    SUPER -->|No| OWNER{"2. Is User the Owner?"}
    
    OWNER -->|"Yes (owner_id = user_id)"| ALLOW
    OWNER -->|No| PUBLIC{"3. Is Resource Public & Action = READ?"}
    
    PUBLIC -->|"Yes (is_public = true)"| ALLOW
    PUBLIC -->|No| USER_SHARE{"4. Is There a Direct User Share?"}
    
    USER_SHARE -->|Yes & role >= minRole| ALLOW
    USER_SHARE -->|No| TEAM_SHARE{"5. Does Any of User's Teams Have Share?"}
    
    TEAM_SHARE -->|Yes & team_share.role >= minRole| ALLOW
    TEAM_SHARE -->|No| DENY(["DENY ACCESS (403 Forbidden)"])
```

#### Evaluation Hierarchy Detailed
1. **Superuser Bypass:** Users holding `ROLE_ADMIN` bypass resource-level checks, guaranteeing administrative recovery capability.
2. **Ownership Check:** The creator (`dataset.user_id` or `created_by`) always possesses full permissions.
3. **Public Access:** If the resource is marked `is_public = true` and the requested action is `READ`, access is granted even to unauthenticated guests.
4. **Direct User Share:** Checks the `user_shares` table for a record matching `(item_id, item_type, user_id)` where `role >= required_role`.
5. **Team Share Hierarchy:** Checks the `team_shares` table across all active teams that the user belongs to (`principal.teamIds()`). If any team holds sufficient privileges (`role >= required_role`), access is granted.

---

## 3. User Profile, Preferences & Personal Access Tokens

### Level 1: Functional Explanation (The User's Perspective)

#### Managing Identity & Programmatic Access
Every health officer requires control over their system profile, authentication credentials, and programmatic data access permissions. The **User Profile & Settings** module (`/settings/profile`) centralizes these functions.

Users can:
* **Update Profile Information:** Maintain their display name, email address, phone number, and administrative designation.
* **Change Account Password:** Update account credentials with enforced password complexity rules.
* **Generate Personal Access Tokens (PATs):** Create secure, long-lived API tokens to connect external data science tools (Python, R, Jupyter notebooks, PowerBI, or Excel) directly to USHDRAT's REST API without exposing their personal login passwords.

![Profile and Tokens Screen](assets/screenshots/05-operations/profile-and-tokens-screen.png)  
*Figure 7.3: The User Profile & API Tokens screen showing account preferences, password change controls, and the personal access token generator.*

#### Visual Walkthrough & Key Controls
| Area / Control | Visual Location | Functional Purpose |
| :--- | :--- | :--- |
| **Profile Information Card** | Left Column (Top) | Form to view and update display name, organization title, and contact details. |
| **Security & Password Card** | Left Column (Bottom) | Form to update user password with current password verification and strength checks. |
| **Personal Access Tokens Card** | Right Column | Interface to view active API tokens, generate new tokens, and revoke obsolete ones. |
| **Generate Token Button** | Tokens Card Header | Opens the token creation modal to specify token name and expiration duration (30, 60, 90 days, or Never). |
| **One-Time Token Secret Banner** | Modal Display | Shows the newly generated 64-character token secret. Must be copied immediately as it is never displayed again. |
| **Revoke Token Action** | Token Row Action | Instantly revokes programmatic access for that token, invalidating any active external scripts. |

---

### Level 2: Behind-the-Scenes Technical Explainer

#### Personal Access Token Architecture & Storage
Personal Access Tokens allow external automated pipelines to authenticate via the standard HTTP `Authorization: Bearer <TOKEN>` header. Because these tokens grant programmatic access, USHDRAT applies rigorous cryptographic hygiene:

```
[Raw Token: 64-character hex string] ---> SecureRandom (Entropy) ---> Stored in user_tokens.token
                                     ---> Validated by UnifiedAuthenticationFilter
```

1. **Secure Cryptographic Generation:**
   Tokens are generated using Java's `SecureRandom` engine, producing a 64-character high-entropy hexadecimal string (e.g., `95bf8839...[REDACTED_64_CHAR_HEX_TOKEN]...1234abcd`).
2. **Token Storage & Registry:**
   The 64-character token is stored directly in the `user_tokens` table (`token VARCHAR(500)`) alongside its descriptive name, owning `user_id`, creation timestamp, and optional expiration date (`expires_at`).
3. **Authentication Verification:**
   When an external Python script or BI tool sends `Authorization: Bearer <TOKEN>`, `UnifiedAuthenticationFilter` extracts the token and queries `user_tokens.token`. If the token exists, is unexpired, and the parent user account is active, the request is authenticated with the user's specific roles and team permissions.
4. **Instant Revocation:**
   Clicking **Revoke** deletes the token record from the `user_tokens` table. Any subsequent API request using that token is immediately rejected with `401 Unauthorized`.

