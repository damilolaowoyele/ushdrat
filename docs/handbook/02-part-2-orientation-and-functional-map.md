# Part II: Application Orientation & Functional Overview

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Interface Anatomy, Visual Navigation Tour, Role Permissions, and Complete 16-Module Functional Inventory*

---

## 1. Signing In, Creating an Account & Understanding Access

Access to USHDRAT is governed by institutional authentication and granular role-based security. The platform provides a secure, modern authentication portal designed for public health practitioners, data managers, and state administrators.

### 1.1 The Sign-In Experience

![USHDRAT Sign In Portal](./assets/screenshots/01-orientation/auth-login.png)
*Figure 1.1: The USHDRAT Enterprise Sign-In Screen (`/auth/login`) rendered at 1440×900 desktop viewport.*

#### Visual Walkthrough: What You See on the Sign-In Screen
The sign-in page features a split-panel architectural layout designed to convey institutional stability while providing an uncluttered user authentication form:
* **The Left Institutional Branding Panel (#0B0F19 Obsidian):** Prominently displays the official platform badge (*USHDRAT DATA INTELLIGENCE WORKBENCH*), the primary headline (*Enterprise Health Data Harmonization & Analytics Engine*), and a high-level summary of the system's capabilities. Beneath this, four dark-tinted feature cards highlight the four foundational pillars of the platform: *Harmonized ETL & Parquet Vault*, *High-Performance ECharts BI*, *DHIS2 Interoperability & Sync*, and *Automated Pipeline Governance*. At the bottom of the branding panel, a live institutional indicator displays **Platform Operational** with an active green pulse.
* **The Right Authentication Canvas (Alabaster Daylight):** Contains a centered white modal card (`wb-panel`) with crisp typography. Users are prompted with a clear header (*Sign in to USHDRAT*) and concise guidance (*Enter your credentials to access the data harmonization platform*). Below the header are two input fields: **Email address** (with placeholder `name@organization.org`) and **Password** (masked with dots, equipped with an interactive eye toggle to reveal characters, and a right-aligned *Forgot password?* link). The primary blue submission button (*Sign In to Workspace*) spans the full width of the card. A footer link directs unregistered staff to the account creation form.

#### Key Interface Elements Callout Table (Figure 1.1)

| Callout ID | Interface Element | Region / Location | Visual Appearance | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- | :--- |
| **(1)** | **Institutional Brand Badge** | Left Panel, Top Left | Indigo square with white database icon + uppercase subtitle | Establishes the authoritative identity of the State Health Data Repository. |
| **(2)** | **Architectural Capability Cards** | Left Panel, Middle | 4 stacked rounded cards with subtle borders and icon badges | Informs incoming staff of the core pipelines (ETL, ECharts BI, DHIS2, Governance). |
| **(3)** | **Platform Operational Indicator** | Left Panel, Bottom | Small green status orb + "Platform Operational" text | Confirms that the underlying health data services are online and accepting connections. |
| **(4)** | **Email Address Input** | Right Card, First Field | Bordered text field with leading user profile icon | Captures the user's institutional email address; validated on blur for correct RFC 5322 format. |
| **(5)** | **Password Field with Visibility Toggle** | Right Card, Second Field | Bordered text field with leading lock icon + trailing eye icon | Captures secret credentials securely. Clicking the eye icon toggles plaintext visibility (`type="text"` vs `type="password"`). |
| **(6)** | **Forgot Password Recovery Link** | Right Card, Above Password | Indigo hyperlink ("Forgot password?") | Directs users to `/auth/forgot-password` to initiate an automated password reset workflow. |
| **(7)** | **Sign In Submission Button** | Right Card, Primary Action | Full-width indigo button (`wb-btn-primary`) | Validates the reactive form, triggers the authentication request, and displays a loading spinner during network transit. |
| **(8)** | **Account Registration Link** | Right Card, Bottom Footer | Gray footer text with indigo "Create an account" link | Routes new institutional staff to the self-service account registration portal (`/auth/register`). |

---

### 1.2 Self-Service Institutional Account Registration

![USHDRAT Institutional Registration](./assets/screenshots/01-orientation/auth-register.png)
*Figure 1.2: The USHDRAT Institutional Account Registration Screen (`/auth/register`) rendered at 1440×900 desktop viewport.*

#### Visual Walkthrough: What You See on the Registration Screen
The registration view retains the same institutional left branding panel while presenting a multi-field onboarding form on the right canvas:
* **The Registration Form Card:** Titled *Create Institutional Account* with the explanatory subtitle *Join the USHDRAT data intelligence & harmonization network*.
* **Two-Column Name Row:** Frontline staff enter their **First name** and **Last name** side by side.
* **Work Email Input:** Captures the institutional address that will serve as the unique login username and notification target.
* **Dual Password Inputs:** Requires entering a password (specifying a minimum of 6 characters) and a matching **Confirm password** field. Real-time form validation ensures that passwords match before the submission button is enabled.
* **Action Footer:** A primary blue button (*Create Institutional Account*) submits the application, while an *Already registered? Sign in* link allows returning users to navigate back to the login portal.

#### Key Interface Elements Callout Table (Figure 1.2)

| Callout ID | Interface Element | Region / Location | Visual Appearance | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- | :--- |
| **(1)** | **Form Header & Context** | Right Card, Top | Bold title + descriptive onboarding subtitle | Clarifies that this account connects to the official state health harmonization network. |
| **(2)** | **Name Grid (First & Last)** | Right Card, Top Inputs | Two half-width text inputs side by side | Captures the user's human identity for display in workbench headers and team member lists. |
| **(3)** | **Work Email Address** | Right Card, Middle Input | Full-width text input with placeholder | Enforces email formatting and uniqueness across all registered platform users. |
| **(4)** | **Password & Confirmation Inputs** | Right Card, Lower Inputs | Two stacked password inputs with minimum character hints | Enforces credential complexity and client-side match validation to prevent registration typos. |
| **(5)** | **Registration Action Button** | Right Card, Primary Action | Full-width indigo button (`wb-btn-primary`) | Disabled until all reactive form validations pass; submits user details to the registration API. |
| **(6)** | **Return to Login Link** | Right Card, Bottom | Text link ("Sign in") | Directs existing users back to `/auth/login` without losing navigation history. |

---

### 1.3 Pre-Seeded Default Administrator Account

To facilitate initial setup, local deployment, and administrative verification, USHDRAT includes a bootstrap Superuser Administrator account created automatically during database bootstrap if no user records exist:

* **Default Admin Email:** `admin@repository.com`
* **Default Admin Username:** `admin`
* **Initial Credentials:** Configured via application environment / deployment properties (hashed via Werkzeug-compatible SCrypt). In local development environments, refer to your deployment configuration or orchestrator setup.
* **System Role:** Superuser Administrator (`ROLE_ADMIN` / User Role ID `1`)

> **Security & Operational Practice Note:**  
> When the database is uninitialized, `PlatformBootstrapRunner` creates the initial platform administrator account using standard Werkzeug-compatible SCrypt hashing (`WerkzeugScryptPasswordEncoder`). In all staging and production deployments, administrators must retrieve credentials from secure environment configuration or deployment secrets, and immediately rotate the password upon first login via **Profile & API Tokens** (`/settings/profile`).

---

### 1.4 How Authentication Works (Functional vs. Technical)

#### Level 1 — Functional Explanation (From the User's Perspective)
When you type your email and password and click **Sign In to Workspace**:
1. USHDRAT validates that your email address is correctly formatted and your password is provided.
2. If your credentials are correct, the system creates your active session, remembers who you are, loads your profile details, and automatically opens your **Workspace Overview** (`/workspace`).
3. As long as you stay active, you can navigate between datasets, chart studios, and dashboards without having to sign in again. If you close your browser and return, USHDRAT remembers your login so you can resume work immediately.
4. If you attempt to access an internal page (such as `/analytics/charts` or `/operations/scheduler`) while signed out, USHDRAT automatically stops you, redirects you to the sign-in page, and remembers the page you were trying to visit so it can take you straight there as soon as you authenticate.
5. If you forget your password, clicking **Forgot password?** allows you to enter your email to receive a recovery token, which directs you to the password reset screen (`/auth/reset-password/:token`).

#### Level 2 — Technical Explanation (Behind the Scenes)
```
+--------------------------------------------------------------------------------------------------+
|                            USHDRAT DUAL-AUTHENTICATION LIFECYCLE                                 |
+--------------------------------------------------------------------------------------------------+
  Browser Client (Angular 22)                                    Backend (Spring Boot 3.4.2)
       |                                                                      |
       | 1. POST /login {"email": "...", "password": "..."}                   |
       |--------------------------------------------------------------------->|
       |                                                                      | 2. Verify SCrypt Hash
       |                                                                      | 3. Create HTTP Session
       |                                                                      | 4. Generate 64-char Token
       | 5. HTTP 200 OK                                                       |
       |    Set-Cookie: JSESSIONID=...; Path=/; HttpOnly                      |
       |    Body: {"token": "...", "user": {...}}                             |
       |<---------------------------------------------------------------------|
       |                                                                      |
  [Client Stores]                                                             |
  - localStorage['xaccessToken'] = token                                      |
  - localStorage['xuser'] = JSON.stringify(user)                              |
  - Signal: currentUser.set(user), token.set(token)                           |
       |                                                                      |
       | 6. Subsequent Request (e.g. GET /api/v1/workspaces)                  |
       |    Header: Authorization: Bearer <xaccessToken>                      |
       |    Cookie: JSESSIONID=...                                            |
       |--------------------------------------------------------------------->|
       |                                                                      | 7. UnifiedAuthenticationFilter
       |                                                                      |    Priority 1: Bearer Token
       |                                                                      |    Priority 2: Session Cookie
       |                                                                      | 8. Build UshdratUserPrincipal
       | 9. Response Data                                                     |
       |<---------------------------------------------------------------------|
```

* **Frontend Authentication State (`AuthService`):** Located at `frontend-angular/src/app/core/auth/auth-service/auth.service.ts`. Manages user state using Angular Signals (`currentUser = signal<User | null>(...)`, `token = signal<string | null>(...)`). Authentication validity is computed reactively via `isAuthenticated = computed(() => !!this.token() && !!this.currentUser())`.
* **Session Persistence:** When `/login` succeeds, `AuthService.setSession()` writes the JWT/opaque Bearer token to `localStorage.setItem('xaccessToken', token)` and the serialised user object to `localStorage.setItem('xuser', JSON.stringify(user))`.
* **Route Protection (`authGuard`):** Located at `core/auth/auth-guard/auth.guard.ts`. Evaluates `authService.isAuthenticated()`. If false, cancels navigation and constructs a `UrlTree` directing the browser to `/auth/login?returnUrl=<target>`.
* **Automatic Request Enrichment (`authInterceptor`):** Located at `core/auth/auth-interceptor/auth.interceptor.ts`. Intercepts all outgoing `HttpClient` requests. It sets `req.clone({ withCredentials: true })` to guarantee browser transmission of the `JSESSIONID` cookie, and appends `Authorization: Bearer <token>` when a stored token is present. It also captures incoming HTTP `401 Unauthorized` responses and automatically triggers `authService.logout()`.
* **Backend Authentication Filter (`UnifiedAuthenticationFilter`):** Located at `backend-spring/src/main/java/com/ushdrat/platform/identity/security/UnifiedAuthenticationFilter.java`. Operates as a Spring `OncePerRequestFilter`. It resolves identity through a dual-priority mechanism:
  1. *Priority 1 (Bearer Token):* Checks the `Authorization: Bearer <token>` header against the `user_tokens` table in PostgreSQL. If found and `expires_at > NOW()`, it authenticates the request.
  2. *Priority 2 (HTTP Session Cookie):* Inspects `request.getSession(false)` for session attributes `USER_ID` or `userId`.
* **Principal & Authorities (`UshdratUserPrincipal`):** Once resolved, the filter constructs a Spring Security `UshdratUserPrincipal` containing the user's ID, email, organisation ID, and granted authorities (`ROLE_ADMIN` if `userRole == 1`, else `ROLE_USER`), injecting it into `SecurityContextHolder.getContext().setAuthentication(authToken)`.

---

## 2. Navigating the Workbench (Layout & Interface Anatomy)

The USHDRAT interface is built upon the **Obsidian & Alabaster Daylight Workbench** design system (`AppShellComponent`), engineered to maximize data visibility, minimize eye fatigue during prolonged analysis, and provide clear mental separation between system navigation and analytical canvases.

### 2.1 The Full Desktop Workbench

![USHDRAT Workspace Overview](./assets/screenshots/01-orientation/workspace-overview-full.png)
*Figure 2.1: The USHDRAT Workspace Intelligence Overview (`/workspace`) rendered at 1440×900 desktop viewport.*

#### Visual Walkthrough: What You See on the Workspace Screen
Figure 2.1 displays the core landing workbench of USHDRAT after signing in as Administrator:
* **The Left Navigation Rail (#0B0F19 Obsidian):** A dark, high-contrast vertical sidebar that anchors all application navigation. The active page (*Workspace*) is highlighted with a luminous purple-indigo rounded pill. Navigation links are grouped into four clear operational categories: *Overview & Catalog*, *Ingestion Pipelines*, *Analytics & BI*, and *Operations & Governance*. At the bottom of the rail, a system status indicator confirms the backend version (`v2.0.0-spring`).
* **The Top Workbench Context Header:** A clean white bar across the top of the screen. On the far left, a sidebar collapse toggle button allows expanding or collapsing the rail. Next to it, an institutional breadcrumb displays `USHDRAT / Workspace Overview`. On the right side, an indigo quick-action button (`+ New Dataset`) allows immediate file uploading from any screen, alongside the user profile avatar and dropdown menu (*PA Platform Administrator*).
* **The Main Workspace Canvas (Alabaster Slate-50):** The primary operational area. It begins with the **Workspace Intelligence Overview** header, displaying a version pill (`v2.0.0-spring`) and top utility buttons (*Refresh*, *Chart Studio*, *Ingest Data*).
* **Four KPI Metric Summary Cards:** Large metric cards provide real-time counts of repository contents:
  1. *Harmonized Datasets:* **3** (Managed in Parquet ->)
  2. *Saved Visualizations:* **1** (Interactive ECharts BI ->)
  3. *Active Dashboards:* **1** (Executive Reporting ->)
  4. *Saved Queries:* **0** (DuckDB Analytical Marts ->)
* **Data Ingestion & Transformation Workflows:** A horizontal row of quick-start action cards detailing supported ingestion channels (Parquet, CSV, Excel, SQL, DHIS2).
* **Lower Operational Split Panels:** 
  * *Recent Datasets (Left Panel):* Displays recently updated repository datasets (such as `Facility Analytics Mart`, `Direct Parquet Upload Dataset`, and `Health Facility Indicators v4 Updated`), complete with public/private badges and direct **Explore ->** links.
  * *Recent Visualizations (Right Panel):* Displays saved charts (such as `LGA ANC Retention`), complete with chart type tags (`BAR`) and an **Open ->** button.

#### Key Interface Elements Callout Table (Figure 2.1)

| Callout ID | Interface Element | Region / Location | Visual Appearance | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- | :--- |
| **(1)** | **Obsidian Navigation Rail** | Left Edge (0B0F19) | Full-height dark sidebar with categorized links | Provides single-click navigation across all 16 application modules; preserves scroll position. |
| **(2)** | **Active Navigation Pill** | Left Rail, Top Item | Luminous purple-indigo pill background + white text | Indicates current route (`/workspace`); updates automatically as the user navigates. |
| **(3)** | **Sidebar Collapse Toggle** | Top Header, Far Left | Square icon button with collapse/expand arrows | Collapses sidebar into a compact 72px icon-only rail to maximize horizontal data canvas width. |
| **(4)** | **Breadcrumb Trail** | Top Header, Left | Gray hierarchical breadcrumb links | Displays current structural depth; clicking parent links navigates up the hierarchy. |
| **(5)** | **Global "+ New Dataset" Action** | Top Header, Right | Prominent indigo button with plus icon | Universal shortcut available on all screens; launches the Staged File Upload Wizard (`/ingestion/file-upload`). |
| **(6)** | **User Identity Badge & Menu** | Top Header, Far Right | Circular initials avatar ("PA") + username dropdown | Displays current user; clicking opens dropdown to access User Profile or execute Sign Out. |
| **(7)** | **Workspace Header & Controls** | Main Canvas, Top | Page title + version badge + Refresh / Studio buttons | Displays workspace summary; Refresh button triggers instant re-fetching of all metrics. |
| **(8)** | **KPI Summary Metrics Cards** | Main Canvas, Upper Row | 4 rounded cards with colored icons and large numerals | Provides real-time counts of datasets, visualizations, dashboards, and analytical queries. |
| **(9)** | **Ingestion Workflow Shortcuts** | Main Canvas, Middle Row | 4 cards detailing File, Database, DHIS2, and Indicator tools | Provides direct one-click entry points into data ingestion and formula creation pipelines. |
| **(10)** | **Recent Datasets Panel** | Main Canvas, Lower Left | Bordered white card with dataset rows and badges | Lists most recently modified datasets; clicking "Explore" opens the dataset data preview. |
| **(11)** | **Recent Visualizations Panel** | Main Canvas, Lower Right | Bordered white card with chart titles and type tags | Lists saved charts; clicking "Open" launches the chart inside interactive Chart Studio. |
| **(12)** | **System Platform Footer** | Left Rail, Bottom | Green status orb + platform name + version string | Displays live connection status and backend software version (`v2.0.0-spring`). |

---

### 2.2 The Responsive Mobile Navigation Drawer

![USHDRAT Mobile Drawer](./assets/screenshots/01-orientation/workspace-mobile-drawer.png)
*Figure 2.2: The USHDRAT Obsidian Navigation Rail adapted as a responsive mobile drawer (390×844 mobile viewport).*

#### Visual Walkthrough: How Navigation Adapts on Mobile Devices
On tablets, mobile inspection devices, or resized browser windows (<1024px width), USHDRAT automatically shifts into a **responsive drawer layout**:
* **The Background Overlay:** The main data canvas is darkened with a translucent slate-950 backdrop overlay (`bg-slate-950/70 backdrop-blur-xs`), focusing the user's attention entirely on navigation. Clicking anywhere on this blurred background instantly dismisses the drawer.
* **The Slide-Out Obsidian Drawer:** The complete `#0B0F19` navigation rail slides smoothly from the left edge of the screen (`translate-x-0 w-64 shadow-2xl`), displaying all four functional groups, the active page highlight, and the system footer in an easily tappable vertical list.
* **Touch-Optimized Hit Targets:** Every navigation link expands to a minimum height of 44 pixels to ensure effortless touch navigation on mobile devices without accidental misclicks.

#### Key Interface Elements Callout Table (Figure 2.2)

| Callout ID | Interface Element | Region / Location | Visual Appearance | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- | :--- |
| **(1)** | **Mobile Brand Header** | Drawer, Top | Indigo database icon + USHDRAT brand text | Maintains clear institutional branding on smaller handheld screens. |
| **(2)** | **Active Mobile Route Pill** | Drawer, Top Item | Luminous purple-indigo pill (`Workspace`) | Clearly marks current screen location within the slide-out menu. |
| **(3)** | **Navigation Group Headers** | Drawer, Group Dividers | Uppercase slate-400 category labels | Segregates links into Overview, Ingestion, Analytics, and Operations on mobile screens. |
| **(4)** | **Touch-Optimized Nav Links** | Drawer, Body | Full-width vertical menu items with clear leading icons | Provides comfortable touch targets (44px) for one-thumb mobile navigation. |
| **(5)** | **Dismissible Backdrop Overlay** | Screen Right (Behind Drawer) | Darkened translucent backdrop overlay | Tapping the overlay triggers `closeMobileMenu()`, smoothly sliding the rail off-screen. |
| **(6)** | **Mobile Status Footer** | Drawer, Bottom | Status orb + version label | Confirms backend connectivity directly within the mobile navigation drawer. |

---

## 3. User Roles, Resource Sharing & What Each Role Can Do

Security in USHDRAT is enforced through a dual-layer access control model: **Platform Roles** (system-wide permissions) and **Resource Shares** (granular permissions on specific datasets).

### 3.1 Role & Capability Matrix

The following matrix documents what each user role is permitted to see and execute across the platform:

| Screen or Functional Action | Public Visitor | Standard User (`ROLE_USER`) | Resource Collaborator (Viewer / Editor / Admin) | System Administrator (`ROLE_ADMIN`) |
| :--- | :---: | :---: | :---: | :---: |
| **Browse Public Datasets** (`/datasets`) | Yes | Yes | Yes | Yes |
| **View Dataset Schema & Rows** (`/datasets/:slug`) | Public Only | Owned / Shared Only | Based on Share Level (1, 2, or 3) | All Datasets |
| **Upload Tabular Files** (`/ingestion/file-upload`) | No | Yes | Yes | Yes |
| **Import External Databases** (`/ingestion/database`) | No | Yes | Yes | Yes |
| **Upload Facility Mapping Crosswalk** (`/ingestion/facility-mapping`) | No | No | No | Yes |
| **Upload Harmonised Facility Spreadsheets** (`/ingestion/harmonized-upload`) | No | Yes | Yes | Yes |
| **Configure DHIS2 Sync & Ingestion** (`/ingestion/dhis2`) | No | Yes | Yes | Yes |
| **Compose Health Indicators** (`/analytics/indicators`) | No | Yes | Yes | Yes |
| **Trigger Facility Mart Rebuild** (`/analytics/facility-mart`) | No | No `[LIMITATION]` | No `[LIMITATION]` | Yes `[VERIFIED LIVE]` |
| **Create & Edit Visual Charts** (`/analytics/charts`) | No | Yes | Yes | Yes |
| **Build Multi-Chart Dashboards** (`/analytics/dashboards`) | Public Only | Yes | Yes | Yes |
| **Manage Background Scheduler** (`/operations/scheduler`) | No | No `[LIMITATION]` | No `[LIMITATION]` | Yes `[VERIFIED LIVE]` |
| **Manage Teams & Members** (`/settings/teams`) | No | Member / Team Admin | Member / Team Admin | Full Governance |
| **Generate Personal API Tokens** (`/settings/profile`) | No | Yes | Yes | Yes |

---

### 3.2 Granular Resource Sharing Model (`ResourceAccessEvaluator`)

For tabular datasets, USHDRAT enforces fine-grained collaboration through `ResourceAccessEvaluator` (`backend-spring/src/main/java/com/ushdrat/platform/identity/security/ResourceAccessEvaluator.java`):

* **Public Datasets:** Any dataset with `is_public = true` is immediately readable by any user, including unauthenticated public visitors, without checking user IDs or token scopes.
* **Superuser Override:** Any user possessing `ROLE_ADMIN` (or user role ID `1`) bypasses individual share checks and receives full read, edit, and deletion privileges across all repository assets.
* **Owner Access:** The user who created the dataset (`dataset.user_id == principal.userId`) automatically retains full administrative ownership.
* **Direct User Shares (`user_shares`):** The dataset owner can grant explicit access to specific individual users by assigning a numeric role level:
  * **Level 1 (Viewer / READ):** Can preview data rows, download the Parquet file, and build visual charts on top of the dataset.
  * **Level 2 (Editor / WRITE):** Can update dataset metadata (descriptions, tags, categories) and upload new file versions.
  * **Level 3 (Administrator / ADMIN):** Can manage user shares, change privacy settings, or delete the dataset.
* **Team Shares (`team_shares`):** Owners can share a dataset with an entire departmental team (such as *Malaria Surveillance Team*). Any member belonging to that team automatically inherits the team's assigned role level (1, 2, or 3).

---

### 3.3 Current Architectural Boundaries & Operational Constraints `[ARCHITECTURAL BOUNDARY / LIMITATION]`

To maintain platform stability, three specific operational boundaries are enforced in the codebase:
1. **Scheduler Administration Requires `ROLE_ADMIN`:** Only Superuser Administrators can create, pause, resume, or delete background cron jobs (`/operations/scheduler`). Standard users who attempt to access these endpoints receive `403 Forbidden`.
2. **Facility Analytics Mart Generation Requires `ROLE_ADMIN`:** Rebuilding the consolidated DuckDB `data_full` facility mart (`POST /api/v1/data-set-creator`) performs resource-intensive in-process joins across all state observation records. To protect server CPU and memory, this action is restricted to Administrators.
3. **Indicator & Chart Isolation:** In the current implementation, Health Indicators, Charts, and Dashboards created by authenticated users are visible across workspace members to foster cross-departmental alignment, while individual datasets remain strictly bound to owner/share permissions.

---

## 4. Complete Module & Feature Inventory

The USHDRAT platform consists of **16 core functional modules** organized strictly into **5 Application Functional Navigation Groups**. Below is the exhaustive reference guide for each module, providing both the functional walkthrough (Level 1) and behind-the-scenes technical explainer (Level 2).

---

### Group 1: Workspace & Personal Orientation

```
Navigation Group: OVERVIEW & CATALOG
- 4.1 Workspace Overview (/workspace)
- 4.2 Authentication & Account Recovery Screens (/auth/*)
```

#### 4.1 Workspace Overview (`/workspace`)

##### The 8 Functional Attributes
1. **What it is:** The central executive landing page and personalized mission-control dashboard of USHDRAT.
2. **Purpose it serves:** Provides a comprehensive high-level summary of the user's health data repository, displaying key performance indicators, recent activity, and one-click shortcuts to primary ingestion pipelines.
3. **Problem it solves:** Eliminates disorientation when signing in; prevents users from having to search through complex menus to find recently modified datasets or check system counts.
4. **Who uses it:** All registered platform users, from executive health commissioners checking total dashboard counts to M&E officers resuming work on recent files.
5. **When and why to use it:** Used automatically upon logging in, or whenever you need an immediate snapshot of repository activity or a quick path to upload data.
6. **Prerequisites & required inputs:** Authenticated user session; relies on existing datasets, charts, and dashboards stored in the repository.
7. **What it produces or changes:** Read-only intelligence overview; provides interactive navigation links to datasets and charts.
8. **Downstream features that consume its output:** Launches Chart Studio (`/analytics/charts`), Dataset Detail (`/datasets/:slug`), File Upload (`/ingestion/file-upload`), and Dashboards (`/analytics/dashboards`).

##### Level 1 — Functional Explanation (From the User's Perspective)
When you log in to USHDRAT, you arrive at the **Workspace Intelligence Overview**. At a single glance, you see:
* **The Header Bar:** Confirms the active software version (`v2.0.0-spring`) and provides three primary action buttons: **Refresh** (re-queries all statistics), **Chart Studio** (jumps directly into chart creation), and **Ingest Data** (opens file upload).
* **The Four Metric KPI Cards:** Displays the total number of *Harmonized Datasets* managed in Parquet, *Saved Visualizations* built with ECharts, *Active Dashboards* for executive reporting, and *Saved Queries* compiled by DuckDB.
* **The Ingestion & Transformation Row:** Four visual shortcut cards guiding you to the *File Ingest Wizard*, *External Database Import*, *DHIS2 Sync Studio*, or *Health Indicator Builder*.
* **Recent Activity Panels:** Below the shortcuts, two split cards display your most recently updated datasets and visual charts, complete with publication tags and direct **Explore** and **Open** buttons.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `WorkspaceOverviewComponent` located at `frontend-angular/src/app/features/workspace/overview/workspace-overview.component.ts`.
* **State & Signals:** Utilizes Angular Signals (`workspaceData = signal<WorkspaceSummary | null>(null)`, `loading = signal<boolean>(true)`). Loads data in `ngOnInit()` via `WorkspaceApiService.getWorkspaceSummary()`.
* **API Endpoints:**
  * `GET /api/v1/workspaces` — Returns aggregated counts and lists of recent datasets, charts, and dashboards.
  * `GET /api/app-info` — Returns platform branding, system version, and release name.
* **Spring Boot Controller:** `WorkspaceController` (`backend-spring/src/main/java/com/ushdrat/platform/workspace/controller/WorkspaceController.java`).
* **Database & Storage Queries:** Queries PostgreSQL tables `dataset`, `chart`, `dashboard`, and `query` using Spring Data JPA repositories (`DatasetRepository`, `ChartRepository`, `DashboardRepository`), applying count aggregations and ordering by `updated_at DESC LIMIT 5`.

---

#### 4.2 Authentication & Account Recovery Screens (`/auth/*`)

##### The 8 Functional Attributes
1. **What it is:** The complete institutional identity gateway, encompassing Sign In (`/auth/login`), Self-Service Registration (`/auth/register`), Forgot Password (`/auth/forgot-password`), and Reset Password (`/auth/reset-password/:token`).
2. **Purpose it serves:** Verifies user identity, protects confidential health records, provisions new accounts, and allows self-service password recovery without requiring manual database intervention.
3. **Problem it solves:** Prevents unauthorized access to sensitive patient and facility health records while eliminating administrative bottlenecks associated with forgotten passwords.
4. **Who uses it:** Prospective users creating accounts, registered users signing in, and staff resetting forgotten credentials.
5. **When and why to use it:** At the start of every work session, when joining the health commission, or when unable to remember an account password.
6. **Prerequisites & required inputs:** Valid email address and password for login; first name, last name, email, and password confirmation for registration; reset token sent via email for password reset.
7. **What it produces or changes:** Generates authenticated HTTP session cookies (`JSESSIONID`) and 64-character Bearer tokens (`xaccessToken`); creates new `UserEntity` records in PostgreSQL.
8. **Downstream features that consume its output:** Injects `UshdratUserPrincipal` into the security context, unlocking all internal workbench modules.

##### Level 1 — Functional Explanation (From the User's Perspective)
The authentication suite ensures that only authorized health personnel can view or alter health records. You sign in using your institutional email and password. If you do not have an account, clicking **Create an account** allows you to submit your name and work email. If you forget your password, clicking **Forgot password?** prompts you to enter your email. The platform emails you a secure, time-limited reset link. Clicking the link takes you to a screen where you choose a new password, immediately restoring access to your workspace.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Components:** `LoginComponent`, `RegisterComponent`, `ForgotPasswordComponent`, `ResetPasswordComponent` under `frontend-angular/src/app/features/auth/`.
* **Routing Shell:** Wrapped within `AuthShellComponent` (`layout/auth-shell/`), which provides the `#0B0F19` Obsidian left branding banner and centering container.
* **Form Validation:** Built using Angular Reactive Forms (`FormGroup`, `FormControl`, `Validators.required`, `Validators.email`, `Validators.minLength(6)`).
* **API Endpoints:**
  * `POST /login` — Accepts `{email, password}`; returns `{token, user}` and sets `JSESSIONID` cookie.
  * `POST /signUp` — Accepts `{email, password, firstName, lastName}`; creates inactive or active user.
  * `POST /forgot-password` — Accepts `{email}`; generates a secure token and logs/emails recovery instructions.
  * `POST /reset-password` — Accepts `{token, password}`; updates the SCrypt password hash.
* **Backend Controller:** `AuthController` (`backend-spring/src/main/java/com/ushdrat/platform/identity/controller/AuthController.java`).
* **Cryptographic Standards:** Passwords are hashed using `WerkzeugScryptPasswordEncoder` (`common/crypto/WerkzeugScryptPasswordEncoder.java`), maintaining full backwards compatibility with historical Werkzeug hashes (`scrypt:32768:8:1$...`).

---

### Group 2: Dataset Catalog & Exploration

```
Navigation Group: OVERVIEW & CATALOG
- 4.3 Dataset Catalog & Search (/datasets)
- 4.4 Dataset Detail, Data Preview, Schema Dictionary & Version History (/datasets/:slug)
```

#### 4.3 Dataset Catalog & Search (`/datasets`)

##### The 8 Functional Attributes
1. **What it is:** The central searchable index of all tabular health datasets published, imported, or shared across the health repository.
2. **Purpose it serves:** Enables users to quickly discover, filter, and access structured datasets across health domains (Immunization, Maternal Health, Malaria, Clinical Care).
3. **Problem it solves:** Eliminates "dark data" buried in local computer folders; provides a centralized, organized library with clear ownership, public/private tags, and category classifications.
4. **Who uses it:** Health data analysts, biostatisticians, program directors, and public researchers searching for specific data tables.
5. **When and why to use it:** Whenever you need to locate an existing dataset to inspect its contents, export its file, or build a new visualization in Chart Studio.
6. **Prerequisites & required inputs:** None for public datasets; authenticated user session to view private or shared team datasets; optional search terms and category filters.
7. **What it produces or changes:** Renders a paginated, filterable grid or table view of datasets; provides direct navigation links to individual dataset explorers.
8. **Downstream features that consume its output:** Directs users to Dataset Detail (`/datasets/:slug`), Chart Studio (`/analytics/charts/new?dataset=...`), or the File Ingest Wizard (`/ingestion/file-upload`).

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Dataset Catalog** is the public health library of USHDRAT. At the top of the screen, a search toolbar lets you type keywords to instantly filter datasets by title or description. A category dropdown allows you to narrow results by public health domains (such as *Maternal, Newborn & Child Health*, *Infectious Diseases*, or *Health Systems*). Each dataset card displays its title, slug identifier, row count, category badge, publication status (*Public* vs *Private*), last updated date, and direct action buttons to **Explore Data** or launch **Chart Studio**. A layout toggle button allows switching between comfortable visual cards and a compact data table.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `DatasetCatalogComponent` located at `features/datasets/dataset-catalog/dataset-catalog.component.ts`.
* **Services & Signals:** Calls `DatasetApiService.getDatasets(page, pageSize, search, categoryId)`. Manages state with signals (`datasets = signal<DatasetItem[]>([])`, `total = signal<number>(0)`).
* **API Endpoints:**
  * `GET /api/v1/datasets?page=1&per_page=12&q=...&category_id=...` — Returns paginated datasets accessible to the current user.
  * `GET /api/v1/categories` — Returns seeded public health categories.
  * `GET /api/v1/tags` — Returns classification tags.
* **Spring Boot Controller:** `CatalogController` (`backend-spring/src/main/java/com/ushdrat/platform/catalog/controller/CatalogController.java`).
* **Security & Permissions:** Filtered via `DatasetRepository` and Spring Security. Public visitors receive only `is_public = true` datasets; authenticated users receive public datasets plus datasets they created (`user_id = ?`) or that are shared via `user_shares` or `team_shares`.

---

#### 4.4 Dataset Detail, Data Preview, Schema Dictionary & Version History (`/datasets/:slug`)

##### The 8 Functional Attributes
1. **What it is:** The comprehensive data explorer and inspection studio for an individual tabular dataset.
2. **Purpose it serves:** Allows users to preview actual rows of data, examine column data types, verify descriptive metadata, and audit historical version uploads.
3. **Problem it solves:** Prevents analysts from building charts or running calculations on corrupt or misunderstood datasets; provides complete transparency into schema structures and data quality before analysis.
4. **Who uses it:** Data analysts inspecting newly uploaded files, M&E officers verifying monthly numbers, and biostatisticians auditing column data types.
5. **When and why to use it:** Immediately after uploading a new dataset, or whenever you need to verify what fields and values exist inside a specific table.
6. **Prerequisites & required inputs:** Valid dataset slug in the URL path; appropriate read permissions (public dataset or shared access).
7. **What it produces or changes:** Displays live Parquet row previews, column dictionaries, and version changelogs; allows editing metadata or uploading newer file versions.
8. **Downstream features that consume its output:** Directly launches Chart Studio pre-loaded with the dataset's columns; exports raw Parquet files.

##### Level 1 — Functional Explanation (From the User's Perspective)
When you click on any dataset in the catalog, USHDRAT opens its **Dataset Detail Explorer**. The page is organized into three informative tabs:
1. **Data Preview Tab:** Displays an interactive, horizontally scrollable spreadsheet showing the first 100 rows of the dataset. You can verify column headers, inspect cell values, and check for missing entries.
2. **Schema Dictionary Tab:** Lists every single column in the dataset, its inferred data type (*Integer*, *Decimal*, *String*, *Date*), and whether it contains null values. This acts as a data dictionary so you know exactly what each column represents.
3. **Version History Tab:** Shows the audit history of the dataset. If a new version of the file was uploaded this month, USHDRAT records who uploaded it, the date of upload, the file size, and the previous version number, allowing you to track how the data evolved over time.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `DatasetDetailComponent` located at `features/datasets/dataset-detail/dataset-detail.component.ts`.
* **Route Extraction:** Subscribes to route parameters via `inject(ActivatedRoute).paramMap` to extract `:slug`.
* **API Endpoints:**
  * `GET /hub_api/:slug` — Returns dataset metadata, owner info, category, and column definitions.
  * `GET /hub_api/:slug/data?limit=100&offset=0` — Returns actual rows extracted from the physical Parquet file.
  * `GET /hub_api/:slug/versions` — Returns past version records.
* **Spring Boot Controller:** `CatalogController` and `DatasetHubController`.
* **Storage & Parquet Reading:** Resolves the physical storage path from `/vaults/default/{slug}.parquet`. The backend uses DuckDB's native Java JNI engine or Apache Parquet readers to execute `SELECT * FROM read_parquet('/vaults/default/{slug}.parquet') LIMIT 100` and serializes the result into a lightweight JSON array.

---

### Group 3: Data Ingestion & Health-System Harmonisation

```
Navigation Group: INGESTION PIPELINES
- 4.5 Staged File Upload Wizard (/ingestion/file-upload)
- 4.6 External Relational Database Import (/ingestion/database)
- 4.7 Master Facility List (MFL) Crosswalk Mapping (/ingestion/facility-mapping)
- 4.8 Harmonised Wide-to-Long Facility Data Upload (/ingestion/harmonized-upload)
- 4.9 DHIS2 Integration & Synchronisation (/ingestion/dhis2)
```

#### 4.5 Staged File Upload Wizard (`/ingestion/file-upload`)

##### The 8 Functional Attributes
1. **What it is:** A 3-step guided wizard for uploading ad-hoc tabular files (CSV, Excel `.xlsx`/`.xls`, or Apache Parquet `.parquet`) into the repository.
2. **Purpose it serves:** Ingests external spreadsheet files, automatically detects column names and data types, allows schema corrections, and publishes the table as an optimized, versioned Parquet dataset.
3. **Problem it solves:** Eliminates format mismatches, encoding errors, and manual schema definition; converts fragile Excel files into durable, compressed columnar storage.
4. **Who uses it:** Health program officers, researchers, and data managers importing ad-hoc spreadsheets or survey results.
5. **When and why to use it:** Whenever you have an offline CSV or Excel file that you want to store in the repository and analyze in Chart Studio.
6. **Prerequisites & required inputs:** A well-structured tabular file on your computer with a header row; authenticated user session.
7. **What it produces or changes:** Generates a new `dataset` record in PostgreSQL and saves a compressed file to `/vaults/default/{slug}.parquet`.
8. **Downstream features that consume its output:** The dataset becomes immediately available in Dataset Catalog (`/datasets`), Chart Studio (`/analytics/charts`), and Dashboards.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **File Ingest Wizard** breaks the technical task of uploading data into three easy steps:
* **Step 1: Upload File:** A large drag-and-drop zone prompts you to drop your CSV, Excel, or Parquet file. As soon as you select the file, USHDRAT scans the first few rows, analyzes the headers, and prepares the schema.
* **Step 2: Review & Coerce Schema:** USHDRAT presents a table showing every column detected in your file and the data type it guessed (e.g., `String`, `Integer`, `Decimal`, `Date`). If the system guessed `String` for a column that actually contains numbers, you can click a dropdown to coerce it to `Integer`.
* **Step 3: Assign Metadata & Publish:** You provide a human-friendly title, select a public health category (*Immunization*, *Maternal Health*, etc.), assign tags, choose whether the dataset should be public or private, and click **Publish Dataset**. The system converts the data and opens your new dataset in the catalog.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `FileUploadComponent` located at `features/ingestion/file-upload/file-upload.component.ts`.
* **Form Data Construction:** Uses `buildJsonFormData` utility (`core/utils/form-data.util.ts`) to bundle multipart file data alongside structured JSON metadata.
* **API Endpoints:**
  * `POST /hub_api/upload` — Staged upload endpoint; reads file bytes, uses DuckDB/FastCSV to infer column types, and returns temporary file token and candidate schema.
  * `POST /hub_api` — Finalizes dataset creation; converts staged file to Zstandard-compressed Parquet in `/vaults/default/{slug}.parquet`, inserts rows into `dataset`, `dataset_files`, and `columns` in PostgreSQL.
* **Spring Boot Controller:** `FileIngestController` (`backend-spring/src/main/java/com/ushdrat/platform/ingestion/controller/FileIngestController.java`).
* **Transactional Safety:** Uses Spring `@Transactional`. If the physical Parquet write fails, the database transaction rolls back immediately, preventing orphaned metadata records.

---

#### 4.6 External Relational Database Import (`/ingestion/database`)

##### The 8 Functional Attributes
1. **What it is:** A secure connector studio for introspecting and extracting tables from external relational database management systems (RDBMS).
2. **Purpose it serves:** Allows USHDRAT to connect directly to external SQL databases (PostgreSQL, MySQL, SQLite, MSSQL), browse their schemas, and extract tables directly into repository Parquet datasets.
3. **Problem it solves:** Eliminates the risky practice of having hospital IT staff manually run SQL dumps, export unencrypted CSV files, and email them across insecure channels.
4. **Who uses it:** Health informatics officers and database administrators integrating hospital electronic medical record (EMR) systems or central ministry databases.
5. **When and why to use it:** Whenever health data resides in an external database server and must be periodically ingested into USHDRAT for centralized state analysis.
6. **Prerequisites & required inputs:** Network connectivity to the database; database host, port, database name, username, and password credentials; read permissions on target tables.
7. **What it produces or changes:** Creates a saved connection profile in `database_connections`; creates a new Parquet dataset containing the extracted table data.
8. **Downstream features that consume its output:** The extracted table becomes a standard repository dataset accessible in the Catalog and Chart Studio.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **External Database Import** screen lets you link USHDRAT directly to hospital databases:
1. **Manage Connections:** You enter database connection details (host IP, port, database name, username, password) and select the database type (*PostgreSQL*, *MySQL*, *SQLite*, *MSSQL*).
2. **Test Connection:** Clicking **Test Connection** verifies that USHDRAT can reach the server and authenticate without altering any data.
3. **Introspect & Extract:** Once connected, USHDRAT displays a list of all tables found in the database. You select the table you want (such as `inpatient_admissions` or `laboratory_tests`), give it a dataset name, and click **Import Table**. USHDRAT queries the database, converts the rows into a high-speed Parquet file, and adds it to your Dataset Catalog.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `DatabaseImportComponent` located at `features/ingestion/database/database.component.ts`.
* **API Endpoints:**
  * `GET /api/v1/database_connections` — Lists saved database connections.
  * `POST /api/v1/database_connections` — Saves a new connection profile (passwords stored encrypted).
  * `POST /api/v1/database_connections/test` — Attempts live JDBC connection and returns status.
  * `POST /hub_api/post_db` — Executes extraction: connects via dynamic JDBC DataSource, reads rows, streams them into a local Parquet writer, and registers the dataset.
* **Spring Boot Controller:** `ConnectionController` and `DbIngestController`.
* **Concurrency:** Uses Java 21 Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`) to handle high-throughput JDBC streaming without exhausting system thread pools.

---

#### 4.7 Master Facility List (MFL) Crosswalk Mapping (`/ingestion/facility-mapping`)

##### The 8 Functional Attributes
1. **What it is:** The management portal for health facility translation dictionaries (Master Facility List Crosswalks).
2. **Purpose it serves:** Allows administrators to upload and maintain mapping tables that link messy external clinic names and partner codes to the state's authoritative Master Facility List.
3. **Problem it solves:** Solves the naming discrepancy problem; prevents clinics from being counted multiple times or lost as "unmatched" during routine surveillance uploads.
4. **Who uses it:** Health information managers, M&E directors, and system administrators.
5. **When and why to use it:** Whenever a new health program partner joins the state, or when clinic names in Excel sheets change and need to be mapped to the official hierarchy.
6. **Prerequisites & required inputs:** Administrative privileges (`ROLE_ADMIN`); a mapping file (Excel or CSV) containing master facility IDs alongside partner-specific clinic names and codes.
7. **What it produces or changes:** Creates or updates `organisation_mapping` records and saves the mapping table as a Parquet crosswalk file in the backend.
8. **Downstream features that consume its output:** Essential prerequisite for Harmonised Upload (`/ingestion/harmonized-upload`) and DHIS2 Sync (`/ingestion/dhis2`).

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Facility Mapping Crosswalk** screen is where you manage USHDRAT's "translation dictionaries". It lists all active crosswalks in the system (such as the pre-seeded *NHDARS HIV Facility Crosswalk* and *NHMIS DHIS2 Facility Crosswalk*). You can inspect the column definitions of each crosswalk to see how external partner columns (`dataset3_facility`, `dhis2_uid`) map to master columns (`master_hf_id`, `master_lga`, `master_ward`). An upload button allows administrators to upload an updated mapping spreadsheet whenever new clinics are commissioned or external facility codes are updated.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `FacilityMappingComponent` located at `features/ingestion/facility-mapping/facility-mapping.component.ts`.
* **API Endpoints:**
  * `GET /api/v1/organisation-mappings` — Lists all registered mapping crosswalks and column definitions.
  * `POST /api/v1/organisation-mappings` — Multipart upload endpoint to create or update an MFL mapping table.
* **Spring Boot Controller:** `OrganisationMappingController` (`backend-spring/src/main/java/com/ushdrat/platform/ingestion/controller/OrganisationMappingController.java`).
* **Entity & Storage:** Persisted in PostgreSQL table `organisation_mapping` (`id`, `name`, `file_name`, `column_definitions`). The underlying mapping table is stored as a Parquet file and loaded into memory by `BulkFacilityResolver` during ingestion.

---

#### 4.8 Harmonised Wide-to-Long Facility Data Upload (`/ingestion/harmonized-upload`)

##### The 8 Functional Attributes
1. **What it is:** The specialized ingestion engine for routine, monthly health facility surveillance spreadsheets.
2. **Purpose it serves:** Ingests wide-format clinical tallies, matches facility names against the MFL crosswalk, extracts the reporting month, and unpivots metric columns into standardized longitudinal observations.
3. **Problem it solves:** Automates the painful manual task of reshaping wide spreadsheets into normalized database records; catches unmapped facilities and invalid data elements before database commit.
4. **Who uses it:** State M&E officers and health information officers responsible for ingesting monthly routine surveillance forms (NHMIS, MNCH, Immunization).
5. **When and why to use it:** Monthly or quarterly, as soon as health facilities submit their routine service summary workbooks.
6. **Prerequisites & required inputs:** A wide-format spreadsheet (Excel or CSV); an active Facility Mapping Crosswalk selected from the dropdown; reporting period date.
7. **What it produces or changes:** Inserts thousands of normalized records into PostgreSQL `data_value` table; logs file ingestion status in `file_datasource`.
8. **Downstream features that consume its output:** Feeds raw observations into the Consolidated Facility Analytics Mart (`/analytics/facility-mart`).

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Harmonised Facility Upload** screen is built specifically for monthly clinic reports. Rather than uploading files as generic tables, this screen knows about health facilities:
1. **Select Crosswalk:** You choose which translation dictionary to use (e.g., *NHMIS Routine Facility Crosswalk*).
2. **Select Reporting Period:** You specify the month and year the data represents (e.g., `October 2026`).
3. **Upload Spreadsheet:** You drop the wide monthly workbook into the upload area.
4. **Automated Validation & Ingestion:** USHDRAT processes the file row by row. It matches each clinic name to the authoritative Master Facility List, takes the 40 horizontal disease columns (ANC visits, deliveries, malaria treatments), unpivots them into individual observations, and saves them into the repository. A progress report confirms how many records were successfully ingested and alerts you if any clinic names were unrecognized.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `HarmonizedUploadComponent` located at `features/ingestion/harmonized-upload/harmonized-upload.component.ts`.
* **API Endpoints:**
  * `POST /api/v1/file-datasource` — Multipart form-data endpoint accepting the wide spreadsheet, mapping ID, and period metadata.
  * `GET /api/v1/organisation-mappings` — Fetches available crosswalks for the dropdown selector.
  * `GET /api/v1/data-elements` — Fetches registered data elements for column name verification.
* **Spring Boot Controller:** `HarmonisedUploadController`.
* **Unpivoting Engine (`BulkFacilityResolver`):** Parses the spreadsheet using `FastCSV` or Apache POI, matches clinic strings against the cached Parquet crosswalk, resolves the canonical `organisation_unit_id`, and executes high-speed batch inserts into PostgreSQL table `data_value` (`period_id`, `data_element_id`, `organisation_unit_id`, `value`).

---

#### 4.9 DHIS2 Integration & Synchronisation (`/ingestion/dhis2`)

##### The 8 Functional Attributes
1. **What it is:** An enterprise integration studio for connecting to national and district instances of the District Health Information Software 2 (DHIS2).
2. **Purpose it serves:** Enables direct API communication with DHIS2 web servers, allowing USHDRAT to test credentials, introspect DHIS2 metadata, and pull routine aggregate data directly into the repository.
3. **Problem it solves:** Eliminates the manual process of logging into DHIS2, running pivot tables, downloading CSV files, and manually re-uploading them into state databases.
4. **Who uses it:** System administrators, state health informatics leads, and M&E officers coordinating with the Federal Ministry of Health.
5. **When and why to use it:** Whenever routine health data must be synchronized from national DHIS2 instances into the state repository for local analysis.
6. **Prerequisites & required inputs:** DHIS2 server URL (e.g., `https://dhis2.health.gov.ng`), username, password, and target DHIS2 dataset UID.
7. **What it produces or changes:** Saves connection credentials in `dhis_configurations`; triggers background synchronization jobs; ingests observations into `data_value` or saves standalone Parquet datasets.
8. **Downstream features that consume its output:** Supplies observations to the Facility Analytics Mart (`/analytics/facility-mart`) and creates catalog datasets.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **DHIS2 Sync Studio** bridges state and national health systems:
* **Connection Profile:** You enter the DHIS2 server web address and your API login credentials.
* **Test Authentication:** Clicking **Test Connection** immediately contacts the DHIS2 server and validates your login, confirming whether the remote instance is online.
* **Metadata & Dataset Selection:** USHDRAT retrieves the list of datasets available on the DHIS2 server. You select the dataset you want to pull, select the reporting period (e.g., `2026-10`), and click **Sync Now**.
* **Sync Monitor:** The screen displays an active progress log showing records retrieved from the DHIS2 Web API and confirmed in the state repository.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `Dhis2Component` located at `features/ingestion/dhis2/dhis2.component.ts`.
* **API Endpoints:**
  * `POST /api/v1/dhis` — Tests DHIS2 API connectivity and fetches metadata.
  * `POST /hub_api/post_dhis` — Executes full dataset synchronization.
* **Spring Boot Controller:** `DhisController`.
* **DHIS2 REST Client:** Communicates with remote DHIS2 Web API endpoints (`/api/me`, `/api/dataValueSets`, `/api/organisationUnits`) using Spring `RestClient` or `WebClient`. Automatically maps DHIS2 11-character UIDs to USHDRAT Master Facility IDs via the stored crosswalk.

---

### Group 4: Analytics, Health Indicators & Executive Reporting

```
Navigation Group: ANALYTICS & BI
- 4.10 Arithmetic Health Indicator Builder (/analytics/indicators)
- 4.11 Consolidated Facility Analytics Mart & Hierarchy Explorer (/analytics/facility-mart)
- 4.12 Interactive Chart Studio & Saved Chart Catalog (/analytics/charts)
- 4.13 Composable Multi-Chart Dashboards & Global Filters (/analytics/dashboards)
```

#### 4.10 Arithmetic Health Indicator Builder (`/analytics/indicators`)

##### The 8 Functional Attributes
1. **What it is:** A visual, modular mathematical formula designer for defining public health indicators.
2. **Purpose it serves:** Allows biostatisticians to construct complex health rate formulas by assembling modular expression blocks (data elements, mathematical operators, constants, and multiplier factors).
3. **Problem it solves:** Eliminates hardcoded spreadsheet formulas; establishes standardized, audited indicator definitions that compute identically across all state reports.
4. **Who uses it:** Biostatisticians, epidemiologists, and M&E directors defining state performance metrics.
5. **When and why to use it:** Whenever a new health program is launched, or when national health guidelines update an indicator formula (e.g., modifying ANC retention or immunization coverage).
6. **Prerequisites & required inputs:** Registered raw data elements in PostgreSQL; authenticated user session.
7. **What it produces or changes:** Creates or updates records in PostgreSQL table `indicator`, storing JSON expression trees and human-readable formula strings.
8. **Downstream features that consume its output:** The Consolidated Facility Analytics Mart (`/analytics/facility-mart`) compiles these indicators into columns in `data_full.parquet`.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Health Indicator Builder** transforms mathematical formula authoring into a visual drag-and-drop experience:
* **The Expression Canvas:** You define a **Numerator** and a **Denominator** using interactive building blocks. Each block can be a **Data Element** (selected from a searchable dropdown of clinic metrics, like `ANC 4th Visits`), a **Mathematical Operator** (`+`, `-`, `×`, `÷`), or a **Constant Number**.
* **The Factor Multiplier:** You specify a multiplier factor (e.g., `100` for a percentage, or `1,000` for a maternal mortality ratio).
* **Live Formula Preview:** As you add or arrange blocks, USHDRAT dynamically renders the formula in plain mathematical notation:  
  $$\text{ANC 4 Retention Rate} = \left(\frac{\text{ANC 4th Visits}}{\text{ANC 1st Visits}}\right) \times 100$$
* **Catalog Management:** A list on the side displays all existing indicators, allowing you to edit formulas, update descriptions, or remove obsolete metrics.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `IndicatorsComponent` located at `features/analytics/indicators/indicators.component.ts`.
* **State Management:** Manages expression arrays (`numeratorBlocks = signal<IndicatorBlock[]>([])`, `denominatorBlocks = signal<IndicatorBlock[]>([])`).
* **API Endpoints:**
  * `GET /api/v1/indicators` — Lists all registered indicators and their formula structures.
  * `POST /api/v1/indicators` — Creates a new indicator.
  * `PUT /api/v1/indicators/:id` — Updates an existing indicator.
  * `DELETE /api/v1/indicators/:id` — Deletes an indicator.
  * `GET /api/v1/data-elements` — Fetches available raw data elements.
* **Spring Boot Controller:** `IndicatorController`.
* **Data Model:** Stored in PostgreSQL table `indicator` (`id`, `name`, `description`, `numerator_expression`, `denominator_expression`, `factor`, `created_at`). Expressions are stored as JSON structures and evaluated dynamically during analytical mart compilation.

---

#### 4.11 Consolidated Facility Analytics Mart & Hierarchy Explorer (`/analytics/facility-mart`)

##### The 8 Functional Attributes
1. **What it is:** The executive analytical data mart browser and DuckDB compilation center for the state's consolidated health records.
2. **Purpose it serves:** Displays the master pivoted facility surveillance mart (`data_full`), complete with geographic hierarchy levels and calculated indicators, while providing an interactive 4-tier administrative hierarchy explorer drawer.
3. **Problem it solves:** Eliminates the barrier between raw clinic observations and executive decision-making; allows instant browsing of facility performance without running complex SQL joins.
4. **Who uses it:** Health commissioners, epidemiologists, biostatisticians, and administrators auditing state-wide clinic performance.
5. **When and why to use it:** Whenever you need to review state-wide health indicators across LGAs and Wards, or trigger a full rebuild of the analytical mart after ingesting new monthly data.
6. **Prerequisites & required inputs:** Requires administrative privileges (`ROLE_ADMIN`) to trigger mart rebuilds `[LIMITATION]`; read access to view data.
7. **What it produces or changes:** Compiles and saves the consolidated columnar Parquet file (`Facility Analytics Mart` / `data_full.parquet`) using DuckDB.
8. **Downstream features that consume its output:** Serves as the primary data source for high-level epidemiological charts and executive dashboards.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Facility Analytics Mart** screen provides an executive view of all health data across the state:
* **The Master Analytical Table:** A wide, horizontally scrollable data grid showing facility records. Each row represents a clinic and month, displaying its **State**, **LGA**, **Ward**, **Facility Name**, and every calculated indicator column (such as *ANC 4 Retention Rate* and *Immunization Coverage*).
* **Hierarchy Explorer Drawer:** Clicking the hierarchy toggle opens a slide-out drawer displaying the complete **Bauchi State 4-Tier Administrative Tree** (State $\rightarrow$ 20 LGAs $\rightarrow$ Wards $\rightarrow$ Facilities). Clicking any LGA or Ward instantly filters the table to clinics in that catchment zone.
* **Rebuild Mart Action (Admin Only):** Administrators see a **Rebuild Facility Mart** button. Clicking this instructs DuckDB to scan all newly ingested observations, recalculate all health indicators, and update the master `data_full` mart in memory.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `FacilityMartComponent` located at `features/analytics/facility-mart/facility-mart.component.ts`.
* **API Endpoints:**
  * `GET /api/v1/data-set-creator` — Returns paginated rows from the compiled `data_full` Parquet mart.
  * `POST /api/v1/data-set-creator` — Admin-only endpoint triggering full DuckDB compilation.
  * `GET /api/v1/organisation-units` — Returns the 844 pre-seeded Bauchi administrative units loaded from `bauchi_organisation_hierarchy.csv`.
* **Spring Boot Controller:** `AnalyticsMartController`.
* **DuckDB JNI Vectorized Compilation:** When triggered, the backend executes an in-process DuckDB analytical query that joins PostgreSQL tables (`data_value`, `data_element`, `organisation_unit`) with the Master Facility List crosswalk, executes PIVOT logic across all reporting periods, evaluates indicator arithmetic formulas, and writes the resulting columnar table to `/vaults/default/data_full.parquet`.

---

#### 4.12 Interactive Chart Studio & Saved Chart Catalog (`/analytics/charts`, `/analytics/charts/new`, `/analytics/charts/:id`)

##### The 8 Functional Attributes
1. **What it is:** A web-based visual analytics studio and saved chart catalog powered by Apache ECharts.
2. **Purpose it serves:** Allows users to build, customize, filter, and save interactive visual charts (Bar, Line, Stacked Area, Pie, Scatter) directly on top of any repository dataset or facility mart.
3. **Problem it solves:** Eliminates dependency on expensive, proprietary business intelligence licenses (Tableau, PowerBI); enables public health officers to generate publication-grade charts directly in their browser.
4. **Who uses it:** Health data analysts, biostatisticians, epidemiologists, and report authors.
5. **When and why to use it:** Whenever you need to visualize health trends, compare disease rates across districts, or prepare charts for an executive presentation.
6. **Prerequisites & required inputs:** An existing dataset in the repository; dimensions (categories) and metrics (numeric values) selected from the dataset schema.
7. **What it produces or changes:** Creates and persists visual chart definitions in PostgreSQL table `chart`; generates interactive ECharts visual canvases.
8. **Downstream features that consume its output:** Saved charts can be pinned onto Multi-Chart Dashboards (`/analytics/dashboards`).

##### Level 1 — Functional Explanation (From the User's Perspective)
**Chart Studio** is USHDRAT's visual exploration center:
* **The Configuration Sidebar:** On the left, you select your target dataset. Once loaded, USHDRAT populates two dropdown lists: **Dimensions** (non-numeric categories like `lga_name`, `ward`, or `month`) and **Metrics** (numeric values like `anc_retention_rate` or `cases`). You choose your visualization type: **Bar Chart**, **Line Trend**, **Stacked Area**, **Pie Chart**, or **Scatter Plot**.
* **Filter Controls:** You can apply distinct value filters (e.g., filtering `lga_name = "Alkaleri"`).
* **Live Interactive Canvas:** As you change options, the chart updates instantly on the right. You can hover over bars or lines to see precise tooltip numbers, click legend items to toggle series, or zoom into specific time ranges.
* **Aggregated Data Table:** Below the chart, a clean summary table shows the exact numbers used to draw the visualization.
* **Save & Export:** You provide a chart title, click **Save Chart**, and USHDRAT saves the visualization to your catalog. You can also download the chart as an image for reports.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Components:** `ChartStudioComponent` (`features/analytics/charts/chart-studio.component.ts`) and `ChartCatalogComponent` (`features/analytics/charts/chart-catalog.component.ts`).
* **Visualization Engine:** Uses `ngx-echarts` and `echarts` (v6.1.0). Option mapping is performed by `mapChartDataToEChartsOption` utility (`core/utils/echarts-mapper.util.ts`).
* **API Endpoints:**
  * `POST /api/v1/chart-data` — Executes vectorized DuckDB queries against Parquet files, performing grouping, filtering, and aggregation, returning `{columns, rows}` in milliseconds.
  * `GET /api/v1/chart-data?unique_values=...` — Returns distinct values for filter dropdowns.
  * `GET /api/v1/charts` — Lists saved charts.
  * `POST /api/v1/charts` — Saves a new chart configuration.
  * `PUT /api/v1/charts/:id` — Updates an existing chart.
  * `DELETE /api/v1/charts/:id` — Deletes a chart.
* **Spring Boot Controller:** `ChartController`.
* **DuckDB Analytical Execution:** DuckDB reads the dataset's Parquet file directly from disk using `read_parquet(...)`, executes the GROUP BY and aggregate functions (`SUM`, `AVG`, `COUNT`), and returns the compressed vector result without loading unnecessary columns into memory.

---

#### 4.13 Composable Multi-Chart Dashboards & Global Filters (`/analytics/dashboards`, `/analytics/dashboards/:id`)

##### The 8 Functional Attributes
1. **What it is:** A responsive multi-chart executive dashboard designer and viewing canvas.
2. **Purpose it serves:** Allows users to assemble multiple saved charts into a unified executive monitoring canvas with adjustable column spans, live data refreshing, and full-screen presentation mode.
3. **Problem it solves:** Prevents decision-makers from having to open multiple separate charts; brings maternal health, immunization, disease surveillance, and facility operations onto a single operational dashboard.
4. **Who uses it:** Health commissioners, emergency operations managers, program directors, and public stakeholders.
5. **When and why to use it:** For executive briefings, daily epidemic monitoring meetings, or public transparency portals.
6. **Prerequisites & required inputs:** One or more saved charts created in Chart Studio; authenticated user session to edit dashboards.
7. **What it produces or changes:** Creates and persists dashboard layouts in PostgreSQL table `dashboard`; renders live multi-chart grid canvases.
8. **Downstream features that consume its output:** Displayed on high-resolution briefing displays; links featured on the Workspace Overview.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Dashboards Studio** allows you to combine multiple charts into executive control rooms:
* **Dashboard Catalog:** Lists all existing state dashboards (e.g., *State Executive Health Overview*).
* **The Dashboard Canvas:** Opening a dashboard displays an organized grid of live charts. You can view district comparison bar charts alongside monthly disease trend lines.
* **Interactive Controls:** Each chart widget can be refreshed independently or expanded to full screen for presentations.
* **Layout Editor:** Clicking **Edit Layout** allows you to rearrange charts, add new visualizations from your catalog, or adjust widget widths (spanning 6, 8, or the full 12 grid columns).

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Components:** `DashboardListComponent` and `DashboardViewComponent` located under `features/analytics/dashboards/`.
* **Layout Grid:** Implemented using CSS Grid and Flexbox with responsive column spanning (`col-span-12`, `col-span-6`).
* **API Endpoints:**
  * `GET /api/v1/dashboards` — Lists all dashboards.
  * `POST /api/v1/dashboards` — Creates a new dashboard.
  * `GET /api/v1/dashboards/:id` — Retrieves dashboard layout and associated chart configurations.
  * `PUT /api/v1/dashboards/:id` — Saves modified chart placements and grid spans.
  * `DELETE /api/v1/dashboards/:id` — Deletes a dashboard.
* **Spring Boot Controller:** `DashboardController`.
* **Data Flow:** When a dashboard renders, `DashboardViewComponent` iterates through its assigned charts and dispatches concurrent `POST /api/v1/chart-data` requests. DuckDB executes the queries in parallel, ensuring the entire dashboard loads rapidly.

---

### Group 5: Operations, Automation & Governance

```
Navigation Group: OPERATIONS & GOVERNANCE
- 4.14 Background Job Scheduler & Execution History Monitor (/operations/scheduler)
- 4.15 Teams Governance & Member Invitations (/settings/teams)
- 4.16 User Profile, Password Management & Personal API Tokens (/settings/profile)
```

#### 4.14 Background Job Scheduler & Execution History Monitor (`/operations/scheduler`)

##### The 8 Functional Attributes
1. **What it is:** The centralized operational monitor and scheduler control center for automated background pipeline workers.
2. **Purpose it serves:** Allows administrators to configure recurring automated tasks (daily DHIS2 syncs, nightly analytical mart rebuilds, token cleanup), pause/resume jobs, and audit past execution logs.
3. **Problem it solves:** Eliminates reliance on brittle, untracked server cron jobs; provides full operational visibility and error recovery within the web browser.
4. **Who uses it:** System administrators, DevOps engineers, and lead health informatics officers.
5. **When and why to use it:** Whenever automated recurring pipelines need to be scheduled, monitored, paused for maintenance, or diagnosed after a failure.
6. **Prerequisites & required inputs:** Administrative privileges (`ROLE_ADMIN`) `[LIMITATION]`; selection of a registered task (`refresh_analytics_mart`, `dhis2_routine_sync`, `cleanup_expired_tokens`); interval or cron trigger expression.
7. **What it produces or changes:** Creates, pauses, or resumes job schedules in PostgreSQL table `scheduled_jobs`; writes execution logs to `job_executions`.
8. **Downstream features that consume its output:** Automatically triggers the Facility Analytics Mart (`/analytics/facility-mart`) and DHIS2 Sync pipelines behind the scenes.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Background Job Scheduler** is the automated heartbeat of USHDRAT:
* **The Registered Tasks Tab:** Lists all automated background tasks known to the system, such as *Rebuild Facility Analytics Mart*, *DHIS2 Routine Synchronization*, and *Cleanup Expired Tokens*.
* **Active Scheduled Jobs Table:** Shows every recurring job currently scheduled, its schedule cadence (e.g., *Every 24 hours* or a Cron expression like `0 2 * * *`), its current status (*Running* vs *Paused*), and when it will execute next.
* **Action Toggles:** Administrators can click **Pause** to temporarily suspend a job during server maintenance, or **Resume** to reactivate it.
* **Execution History Drawer:** Clicking on any job opens a slide-out drawer displaying its execution audit log. You can see every time the job ran, whether it succeeded or failed, how long it took in seconds, and the exact error message if a failure occurred.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `SchedulerComponent` located at `features/operations/scheduler/scheduler.component.ts`.
* **API Endpoints:**
  * `GET /api/v1/scheduler/tasks` — Lists registered executable background tasks.
  * `GET /api/v1/scheduler/jobs` — Lists active scheduled jobs.
  * `POST /api/v1/scheduler/jobs` — Creates a new scheduled job.
  * `POST /api/v1/scheduler/jobs/:id/pause` — Pauses a scheduled job.
  * `POST /api/v1/scheduler/jobs/:id/resume` — Resumes a paused job.
  * `DELETE /api/v1/scheduler/jobs/:id` — Deletes a job.
  * `GET /api/v1/scheduler/jobs/:id/executions` — Returns past execution logs and error messages.
* **Spring Boot Controller:** `SchedulerAdminController` (`backend-spring/src/main/java/com/ushdrat/platform/scheduler/controller/SchedulerAdminController.java`).
* **Scheduling Engine:** Implemented using Spring's native `SpringTaskSchedulerManager`, `JobExecutionOrchestrator`, and `ThreadPoolTaskScheduler`, backed by PostgreSQL tables `scheduled_jobs` and `job_executions`.

---

#### 4.15 Teams Governance & Member Invitations (`/settings/teams`)

##### The 8 Functional Attributes
1. **What it is:** The departmental collaboration and access control management studio.
2. **Purpose it serves:** Allows administrators and team leads to organize staff into functional teams (e.g., *Malaria Elimination Team*, *Immunization Unit*), manage member roles, and invite new colleagues via email.
3. **Problem it solves:** Eliminates chaotic one-off permission management; allows entire departments to share datasets, ingestion pipelines, and dashboards securely within their program boundary.
4. **Who uses it:** Team administrators, departmental directors, and system administrators.
5. **When and why to use it:** When setting up a new health program unit, onboarding new staff members, or managing departmental dataset sharing.
6. **Prerequisites & required inputs:** Authenticated user session; team administrator or system administrator privileges to invite members.
7. **What it produces or changes:** Creates records in PostgreSQL tables `app_team`, `app_team_user`, and `app_team_user_invite`.
8. **Downstream features that consume its output:** Drives team-based resource sharing across the Dataset Catalog (`team_shares`).

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Teams Governance** screen provides an intuitive master-detail interface for managing departmental staff:
* **Left Team Selection Rail:** Lists all teams in your organization (such as the pre-seeded *Default* team or newly created departmental units). An **Add Team** button allows creating new collaboration teams.
* **Team Details Canvas:** Selecting a team displays its description, creation date, and total member count.
* **Team Members Table:** Lists all colleagues assigned to the team, displaying their full name, email address, and assigned team role (*Team Admin* vs *Team Member*).
* **Invite Member Modal:** Team administrators can click **Invite Member**, enter a colleague's work email address, and select their initial role. USHDRAT issues an invitation record, allowing the colleague to join the team upon signing in.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `TeamsComponent` located at `features/operations/teams/teams.component.ts`.
* **API Endpoints:**
  * `GET /api/v1/teams` — Lists teams in the user's organisation.
  * `POST /api/v1/teams` — Creates a new team.
  * `DELETE /api/v1/teams/:id` — Deletes a team.
  * `GET /api/v1/team_users?team_id=...` — Lists members of a specific team.
  * `POST /api/v1/team_user_invites` — Creates a new email invitation.
* **Spring Boot Controller:** `TeamController`.
* **Data Model:** Backed by PostgreSQL tables `app_team` (`id`, `name`, `organisation_id`, `created_by`), `app_team_user` (`id`, `team_id`, `user_id`, `role`), and `app_team_user_invite` (`id`, `team_id`, `email`, `user_role`, `invite_code`, `expires_at`).

---

#### 4.16 User Profile, Password Management & Personal API Tokens (`/settings/profile`)

##### The 8 Functional Attributes
1. **What it is:** The personal account management, security credential, and API access token control studio.
2. **Purpose it serves:** Enables users to update their personal profile details, change their account password securely, and generate or revoke 64-character Personal Access Tokens for programmatic API integration.
3. **Problem it solves:** Empowers users to maintain their own credentials; provides secure, auditable programmatic API access without exposing personal passwords in code scripts.
4. **Who uses it:** All registered platform users, especially software developers and data engineers writing automated extraction scripts.
5. **When and why to use it:** Whenever you need to update your contact name, change your password, or generate an API token to automate data ingestion from external scripts.
6. **Prerequisites & required inputs:** Authenticated user session; current password to authorize password changes; descriptive token name to generate API tokens.
7. **What it produces or changes:** Updates `user` records in PostgreSQL; generates secure 64-character hexadecimal tokens in `user_tokens`.
8. **Downstream features that consume its output:** The generated API tokens authenticate external scripts and automated pipelines via `UnifiedAuthenticationFilter`.

##### Level 1 — Functional Explanation (From the User's Perspective)
The **Profile & API Tokens** screen puts you in complete control of your account security:
1. **Personal Information Card:** Allows you to review and update your First Name, Last Name, and Work Email address.
2. **Change Password Card:** Lets you change your account password. To guarantee security, you must enter your current password, type your new password (minimum 6 characters), and confirm it.
3. **Personal Access Tokens Studio:** At the bottom of the page, a dedicated studio lets you manage API tokens. You enter a description (such as `"Monthly Python Ingestion Script"`), choose an expiration period (such as 30 or 90 days), and click **Generate Token**. USHDRAT generates a secure 64-character token and displays it once. You can copy this token into your external script to authenticate API requests without using your password. You can revoke tokens at any time with a single click.

##### Level 2 — Technical Explanation (Behind the Scenes)
* **Angular Component:** `ProfileComponent` located at `features/operations/profile/profile.component.ts`.
* **API Endpoints:**
  * `POST /update-profile` — Updates user name and details.
  * `POST /change-password` — Validates current password and sets new SCrypt hash.
  * `GET /api/v1/user_tokens` — Lists active personal access tokens (token secrets are masked).
  * `POST /api/v1/user_tokens` — Generates a new 64-character token.
  * `DELETE /api/v1/user_tokens/:id` — Revokes an API token immediately.
* **Spring Boot Controller:** `ProfileController` and `UserTokenController`.
* **Token Generation & Security:** Generates cryptographically secure 64-character hexadecimal tokens using `SecureRandom`. The token is stored in PostgreSQL table `user_tokens` (`user_id`, `token`, `name`, `expires_at`, `created_at`). When external clients include `Authorization: Bearer <token>`, `UnifiedAuthenticationFilter` validates the token and establishes the user's security context without requiring interactive browser cookies.

---

*This concludes Part II of the USHDRAT Application Handbook. Proceed to Part III for detailed exploration of the Dataset Catalog and Parquet data dictionaries.*

