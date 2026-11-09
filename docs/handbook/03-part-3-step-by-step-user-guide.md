# Part III: Step-by-Step User & Operational Guide

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*The Practical Standard Operating Procedure (SOP) & End-to-End Workflow Manual*

---

## 1. Introduction to the Operational Guide

Welcome to **Part III** of the USHDRAT Handbook. While Part I established the health-informatics foundations and Part II mapped the application's interface anatomy, this chapter is the ultimate practical **"How-To" manual**.

Every procedure in this chapter is organized as a discrete **Operational Workflow (WF-01 through WF-17)**. Each workflow follows a strict seven-part instructional structure:
1. **Objective & Operational Context:** What you are accomplishing and why.
2. **Prerequisites & Required Permissions:** User roles and prerequisite assets.
3. **Starting Location:** The exact route and menu navigation path.
4. **Step-by-Step Operational Instructions:** Click-by-click, validated guidance.
5. **Interface Elements & Parameter Reference:** Clear explanations of options, toggles, and fields.
6. **Expected Results & Next Operational Steps:** Visual verification and workflow handoffs.
7. **Behind the Scenes (Level 2 Technical):** API requests, controller endpoints, database mutations, and Parquet operations.

Embedded throughout are genuine screenshots captured from the live running Angular 22 application, complete with visual walkthroughs and numbered callout tables.

---

## Section 1: Account, Profile & Team Workflows

```
Workflows in this Section:
- WF-01: Registering an Account, Logging In, and Navigating the Workspace
- WF-02: Recovering and Resetting a Forgotten Password
- WF-03: Managing Personal Profile, Rotating Passwords, and Issuing API Tokens
- WF-04: Creating Teams, Managing Members, and Sending/Accepting Email Invitations
```

### WF-01: Registering an Account, Logging In, and Navigating the Workspace

#### 1. Objective & Operational Context
Establish an individual institutional user account, authenticate securely into USHDRAT, and verify your landing orientation within the central workspace. This workflow is performed by all newly onboarded health information officers, M&E staff, and biostatisticians.

#### 2. Prerequisites & Permissions
* **Role Required:** Public / Unauthenticated (for registration and initial login).
* **System Prerequisite:** Running backend service (`:8080`) and accessible web portal (`:4200`).

#### 3. Starting Location
* **URL:** `http://localhost:4200/auth/login` (or `/auth/register` for new accounts).

#### 4. Step-by-Step Operational Instructions
1. Open your web browser and navigate to `http://localhost:4200/auth/login`.
2. If you do not yet possess credentials, click the **Create an account** link at the bottom of the sign-in card.
3. On the registration screen (`/auth/register`), enter your **First name** (e.g., `Amina`) and **Last name** (e.g., `Bello`).
4. Enter your institutional **Work email** address (e.g., `amina.bello@bauchistate.gov.ng`).
5. Enter a strong password of at least 6 characters in the **Password** field.
6. Re-enter the exact same password in the **Confirm password** field.
7. Click the primary button **Create Institutional Account**.
8. Return to `/auth/login`, enter your registered email address and password.
9. Click **Sign In to Workspace**.
10. The system redirects you to your **Workspace Intelligence Overview** (`/workspace`).

#### 5. Interface Elements & Parameter Reference
* **Visibility Eye Toggle:** Clicking the eye icon in the password field toggles between masked bullets and plaintext to prevent password entry errors.
* **Keep Me Signed In:** The system uses standard secure session cookies (`JSESSIONID`) alongside persistent browser tokens (`xaccessToken`).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The browser loads `/workspace` displaying the Obsidian left navigation rail, the top header bar with your user badge, the 4 KPI metric cards, and recent panels.
* **Next Step:** Proceed to **WF-05** to browse datasets or **WF-07** to upload a surveillance spreadsheet.

#### 7. Behind the Scenes (Level 2 Technical)
* **Registration API:** Dispatches `POST /signUp` with `{email, password, firstName, lastName}` handled by `AuthController.register()` in `backend-spring/`.
* **Login API:** Dispatches `POST /login` with `{email, password}`. `AuthController.login()` validates the SCrypt password hash via `WerkzeugScryptPasswordEncoder`.
* **Session Persistence:** Sets HTTP-only `JSESSIONID` cookie and returns `{token, user}`. The Angular `AuthService` saves `token` to `localStorage['xaccessToken']` and user data to `localStorage['xuser']`.

---

### WF-02: Recovering and Resetting a Forgotten Password

#### 1. Objective & Operational Context
Regain access to your USHDRAT account when credentials have been misplaced, without requiring administrative database intervention.

#### 2. Prerequisites & Permissions
* **Role Required:** Public / Unauthenticated.
* **Prerequisite:** An existing, registered account email.

#### 3. Starting Location
* **Path:** Sign-In Screen $\rightarrow$ Click **"Forgot password?"** hyperlink $\rightarrow$ `/auth/forgot-password`.

#### 4. Step-by-Step Operational Instructions
1. From `/auth/login`, click the **Forgot password?** link located directly above the password field.
2. In the email input, enter your registered institutional email address.
3. Click **Send Recovery Instructions**.
4. The system logs an informational confirmation alert confirming that instructions have been dispatched.
5. In development/testing environments, check the application logs or reset token table to retrieve the generated alphanumeric token. In production, open the secure reset email.
6. Open the password reset link: `http://localhost:4200/auth/reset-password/<token>`.
7. Enter your **New Password** (minimum 6 characters).
8. Re-enter the identical password in **Confirm New Password**.
9. Click **Update Account Password**.
10. The portal confirms the password update and redirects you to `/auth/login` to authenticate with your new credentials.

#### 5. Interface Elements & Parameter Reference
* **Recovery Email Input:** Must match an active `UserEntity` in the PostgreSQL database.
* **Reset Token URL Parameter:** A cryptographically secure, time-limited token bound to the user's ID.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** A green alert displays `"Password updated successfully. Please sign in with your new credentials."`
* **Next Step:** Authenticate at `/auth/login` and resume scheduled tasks.

#### 7. Behind the Scenes (Level 2 Technical)
* **Token Issuance:** `POST /forgot-password` calls `AuthController.forgotPassword()`. It generates a secure recovery token stored in PostgreSQL table `password_resets` with an expiration timestamp.
* **Password Mutation:** `POST /reset-password` calls `AuthController.resetPassword()`, validates token validity and expiration, encodes the new password using SCrypt (`WerkzeugScryptPasswordEncoder`), updates `user.password`, and deletes the consumed token.

---

### WF-03: Managing Personal Profile, Rotating Passwords, and Issuing API Tokens

#### 1. Objective & Operational Context
Maintain your institutional profile information, periodically rotate your account password in accordance with security policies, and generate 64-character Personal Access Tokens for programmatic automation.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (`ROLE_USER` or `ROLE_ADMIN`).

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Operations & Governance* $\rightarrow$ **Profile & API Tokens** (`/settings/profile`).

#### 4. Step-by-Step Operational Instructions

![Profile and Tokens Screen](./assets/screenshots/05-operations/profile-and-tokens-screen.png)
*Figure 1.3: Personal Profile, Password Management & API Tokens Studio (`/settings/profile`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Profile & API Tokens Studio
Figure 1.3 displays the complete security control center for individual users:
* **The Personal Information Card:** Displays editable fields for First Name, Last Name, and Work Email.
* **The Password Security Card:** Contains three fields: Current Password, New Password, and Confirm New Password, with real-time match validation.
* **The Personal Access Tokens Studio:** Displays an active table of issued API tokens, their creation dates, expiration dates, and quick **Revoke** buttons, alongside a **Generate New Token** creation toolbar.

##### Key Interface Elements Callout Table (Figure 1.3)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Personal Information Card** | Upper Left Panel | Allows editing first name, last name, and display email. |
| **(2)** | **Save Profile Button** | Personal Card, Bottom | Submits profile changes to `POST /update-profile`. |
| **(3)** | **Password Rotation Form** | Upper Right Panel | Requires current password verification before updating SCrypt hash. |
| **(4)** | **Token Name Description** | Token Studio, Input Field | Captures descriptive usage label (e.g., "Monthly ETL Python Script"). |
| **(5)** | **Expiration Selector** | Token Studio, Dropdown | Configures validity lifespan (30 Days, 60 Days, 90 Days, 1 Year). |
| **(6)** | **Generate Token Action** | Token Studio, Primary Button | Generates cryptographically secure 64-character token. |
| **(7)** | **Active Tokens Table** | Lower Panel | Lists all issued tokens, last used dates, and revocation controls. |
| **(8)** | **Revoke Token Button** | Token Table, Action Column | Immediately invalidates the token in the backend database. |

##### Operational Steps
1. Navigate to `/settings/profile`.
2. To update your name, edit **First name** and **Last name**, then click **Save Profile Changes**.
3. To rotate your password, enter your **Current Password**, type your **New Password** (minimum 6 characters), re-enter it in **Confirm Password**, and click **Update Password**.
4. To issue an automated API token, scroll to the **Personal Access Tokens** panel.
5. In the **Token Name / Description** field, enter a clear identifier (e.g., `Bauchi DHIS2 Sync Daemon`).
6. Select an **Expiration Period** from the dropdown (e.g., `90 Days`).
7. Click **Generate New Token**.
8. A modal appears displaying your new 64-character token:  
   `95bf8839...[REDACTED_64_CHAR_HEX_TOKEN]...1234abcd`
9. **Copy this token immediately** and store it securely. USHDRAT will never display this plaintext value again.

#### 5. Interface Elements & Parameter Reference
* **Token Secret:** A 64-character hexadecimal string generated using `SecureRandom`.
* **Revocation:** Clicking **Revoke** sends an immediate delete request, rendering any external script using that token unauthorized within milliseconds.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** A success toast confirms token creation; the new token appears in the active token table with masked secret (`••••••••••••`).
* **Next Step:** Use the token in external Python or curl pipelines by appending `Authorization: Bearer <token>` to all HTTP headers.

#### 7. Behind the Scenes (Level 2 Technical)
* **Profile Update API:** Dispatches `POST /update-profile` to `ProfileController`.
* **Password API:** Dispatches `POST /change-password`, verifying the current password before updating the database.
* **Token APIs:**
  * `GET /api/v1/user_tokens` — Lists active tokens for current user.
  * `POST /api/v1/user_tokens` — Handled by `UserTokenController.createToken()`, inserting into PostgreSQL `user_tokens`.
  * `DELETE /api/v1/user_tokens/:id` — Removes token row from `user_tokens`.

---

### WF-04: Creating Teams, Managing Members, and Sending/Accepting Email Invitations

#### 1. Objective & Operational Context
Establish secure departmental collaboration boundaries (e.g., *State Malaria Elimination Program*, *Maternal Health Directorate*), assign member roles, and invite colleagues to share repository assets.

#### 2. Prerequisites & Permissions
* **Role Required:** Team Administrator or System Administrator (`ROLE_ADMIN`).

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Operations & Governance* $\rightarrow$ **Teams & Access** (`/settings/teams`).

#### 4. Step-by-Step Operational Instructions

![Teams Governance Screen](./assets/screenshots/05-operations/teams-governance-screen.png)
*Figure 1.4: Departmental Teams Governance & Member Invitations (`/settings/teams`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Teams Governance Studio
Figure 1.4 shows the master-detail collaboration management view:
* **Left Team Selection Rail:** Lists all teams belonging to the state health organization (such as `Default` and `Epi Analysts`), alongside an **+ Add Team** button.
* **Right Team Detail Canvas:** Displays the active team's name, description, and creation metadata, followed by an active **Team Members** table and an **Invite Colleague** modal trigger.

##### Key Interface Elements Callout Table (Figure 1.4)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Teams Directory Rail** | Left Panel | Shows list of teams with member counts; click to select active team. |
| **(2)** | **Create Team Button** | Left Panel, Header | Opens modal to create a new departmental team. |
| **(3)** | **Active Team Header** | Right Canvas, Top | Shows active team name, description, and creation timestamp. |
| **(4)** | **Team Member Roster Table** | Right Canvas, Center | Displays member names, emails, and assigned roles (*Admin* vs *Member*). |
| **(5)** | **Invite Member Button** | Right Canvas, Action | Opens invitation modal to dispatch team email invitations. |
| **(6)** | **Member Role Selector** | Inside Invite Modal | Sets member privilege: *Member (Standard)* vs *Team Admin*. |

##### Operational Steps
1. Navigate to `/settings/teams`.
2. To create a new team, click **+ Add Team** in the left rail.
3. Enter the **Team Name** (e.g., `Maternal Health Directorate`) and **Description**, then click **Create Team**.
4. Select the newly created team in the left list.
5. In the right panel, click **Invite Member**.
6. Enter the colleague's **Institutional Email** (e.g., `fatima.garba@bauchistate.gov.ng`).
7. Select their **Team Role** (*Member* or *Admin*).
8. Click **Send Invitation**.
9. The colleague receives an invitation record and is automatically enrolled into the team when they access the platform.

#### 5. Interface Elements & Parameter Reference
* **Team Roles:**
  * *Team Member:* Inherits access to any dataset or dashboard shared with the team.
  * *Team Admin:* Can invite new members, change member roles, and delete the team.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The new member appears in the team roster with a blue *Member* or purple *Admin* badge.
* **Next Step:** Proceed to **WF-06** to share a health dataset with your newly created team.

#### 7. Behind the Scenes (Level 2 Technical)
* **Team Endpoints:**
  * `GET /api/v1/teams` — Handled by `TeamController.listTeams()`.
  * `POST /api/v1/teams` — Inserts a record into PostgreSQL table `teams`.
  * `GET /api/v1/team_users?team_id=...` — Retrieves active members from `team_users`.
  * `POST /api/v1/team_user_invites` — Persists pending invitation in `team_user_invites`.

---

## Section 2: Data Catalog & Exploration Workflows

```
Workflows in this Section:
- WF-05: Browsing, Searching, Filtering, and Inspecting Datasets in the Catalog
- WF-06: Organizing Datasets into Workspace Folders and Sharing with Users/Teams
```

### WF-05: Browsing, Searching, Filtering, and Inspecting Datasets in the Catalog

#### 1. Objective & Operational Context
Locate an existing health dataset within the repository, filter by disease domain, preview real data rows, and inspect the schema data dictionary.

#### 2. Prerequisites & Permissions
* **Role Required:** Public Visitor (public datasets only) or Authenticated User (all accessible datasets).

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Overview & Catalog* $\rightarrow$ **Dataset Catalog** (`/datasets`).

#### 4. Step-by-Step Operational Instructions

![Dataset Catalog Grid](./assets/screenshots/02-catalog/dataset-catalog-grid.png)
*Figure 2.1: The USHDRAT Dataset Catalog & Search Interface (`/datasets`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Dataset Catalog Grid
Figure 2.1 shows the primary data discovery catalog:
* **The Top Search & Filter Bar:** Contains an instant keyword search input, a public health category dropdown, and a view mode toggle (Card Grid vs Compact Table).
* **Dataset Cards Grid:** Displays repository datasets (e.g., *Health Facility Indicators v4 Updated*, *Direct Parquet Upload Dataset*, *Facility Analytics Mart*). Each card displays title, category badge, privacy status (*Public* / *Private*), row count, version code (`v1`, `v2`), and direct **Explore ->** links.

##### Key Interface Elements Callout Table (Figure 2.1)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Keyword Search Input** | Top Filter Bar, Left | Filters dataset titles and descriptions in real time. |
| **(2)** | **Category Filter Dropdown** | Top Filter Bar, Center | Narrows catalog by public health domain (e.g., *Health & Demographics*). |
| **(3)** | **Card / Table Layout Toggle** | Top Filter Bar, Right | Switches between visual card grid and dense data table view. |
| **(4)** | **Dataset Title & Slug** | Dataset Card, Top | Displays human name and URL slug (e.g., `health-facility-indicators-v4`). |
| **(5)** | **Privacy Badge** | Dataset Card, Top Right | Indicates accessibility (*Public* in green, *Private* in gray). |
| **(6)** | **Category Badge** | Dataset Card, Middle | Shows assigned health domain badge. |
| **(7)** | **Row Count & Version** | Dataset Card, Bottom Left | Displays verified Parquet row count (e.g., `30 rows • v2`). |
| **(8)** | **Explore Data Action** | Dataset Card, Bottom Right | Direct link navigating to `/datasets/:slug`. |

##### Operational Steps
1. Navigate to `/datasets`.
2. In the search box, type `Facility` or `Indicators` to filter the list.
3. In the category dropdown, select `Health & Demographics`.
4. Click **Explore Data** on the `Health Facility Indicators v4 Updated` card.
5. The **Dataset Detail Explorer** opens (`/datasets/health-facility-indicators-v4`).

![Dataset Detail Data Preview](./assets/screenshots/02-catalog/dataset-detail-preview.png)
*Figure 2.2: Dataset Detail Explorer — Data Preview Tab (`/datasets/health-facility-indicators-v4`) at 1440×900 desktop viewport.*

6. Inspect the first tab, **Data Preview (Parquet Grid)**, reviewing the first 100 rows of data in the interactive table.
7. Click the second tab, **Schema Dictionary**.

![Dataset Detail Schema Dictionary](./assets/screenshots/02-catalog/dataset-detail-schema.png)
*Figure 2.3: Dataset Detail Explorer — Schema Dictionary Tab (`/datasets/health-facility-indicators-v4`) at 1440×900 desktop viewport.*

8. Review the column names, inferred data types (`VARCHAR`, `BIGINT`, `DOUBLE`), and metric vs dimension classifications.

#### 5. Interface Elements & Parameter Reference
* **Dynamic Parquet Filters:** On the Data Preview tab, the filter toolbar allows filtering specific columns (e.g., `lga_name = "Alkaleri"`) directly against the Parquet file.
* **Shuffle Switch:** Toggling **Shuffle** randomizes the preview rows to audit data spread.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** Verified data rows and schema data dictionary render with zero latency.
* **Next Step:** Click **Visualize in Chart Studio** in the upper right header to launch **WF-15**.

#### 7. Behind the Scenes (Level 2 Technical)
* **Catalog API:** `GET /api/v1/datasets?page=1&per_page=12&q=...` handled by `CatalogController.listDatasets()`.
* **Detail Metadata:** `GET /hub_api/:slug` retrieves dataset record and column schemas from PostgreSQL.
* **Parquet Data Extraction:** `GET /hub_api/:slug/data?limit=100&offset=0` instructs DuckDB to execute `SELECT * FROM read_parquet('/vaults/default/{slug}.parquet') LIMIT 100`.

---

### WF-06: Organizing Datasets into Workspace Folders and Sharing with Users/Teams

#### 1. Objective & Operational Context
Classify datasets into logical public health categories and grant fine-grained permissions to individual colleagues or entire departmental teams.

#### 2. Prerequisites & Permissions
* **Role Required:** Dataset Owner or System Administrator (`ROLE_ADMIN`).

#### 3. Starting Location
* **Path:** Dataset Catalog $\rightarrow$ Select Dataset $\rightarrow$ **Dataset Detail** (`/datasets/:slug`).

#### 4. Step-by-Step Operational Instructions
1. Navigate to `/datasets/:slug` for a dataset you own.
2. In the upper right action bar, click **Edit Metadata & Access**.
3. In the metadata modal:
   * Select a **Health Category** (e.g., *Maternal, Newborn & Child Health (MNCH)*).
   * Modify the **Privacy Setting** using the Public/Private switch.
4. Scroll to the **Collaboration & Sharing** panel:
   * To share with an individual user: Enter their email address and select their access level:
     * *Viewer (Level 1):* Can view rows and build charts.
     * *Editor (Level 2):* Can edit metadata and upload new versions.
     * *Admin (Level 3):* Full control including deletion.
   * To share with a team: Select the target team (e.g., `Epi Analysts`) and choose the team's access level.
5. Click **Save Changes**.

#### 5. Interface Elements & Parameter Reference
* **Public vs Private Toggle:** Public datasets are visible to all users including unauthenticated visitors. Private datasets are strictly limited to the owner and explicitly shared users/teams.
* **Role Levels:** 1 = Read/View, 2 = Write/Edit, 3 = Admin/Delete.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The privacy badge updates immediately; shared team members will now see the dataset in their catalog.
* **Next Step:** Notify your team members that the dataset is ready for collaborative analysis in Chart Studio.

#### 7. Behind the Scenes (Level 2 Technical)
* **Metadata Update:** Dispatches `PUT /hub_api/:slug` with updated category ID and description.
* **Permission Persistence:** Writes sharing records into PostgreSQL tables `user_shares` (`dataset_id`, `user_id`, `role_level`) and `team_shares` (`dataset_id`, `team_id`, `role_level`), evaluated by `ResourceAccessEvaluator`.

---

## Section 3: Data Ingestion & Integration Workflows

```
Workflows in this Section:
- WF-07: Uploading a Raw Tabular File via the 3-Step Ingestion Wizard
- WF-08: Appending a New Version (e.g., v2) to an Existing Dataset
- WF-09: Connecting an External SQL Database, Introspecting Schemas, and Importing a Table
- WF-10: Uploading a Master Facility List (MFL) Crosswalk Mapping
- WF-11: Running a Harmonised Wide-to-Long Facility Data Upload (Routine Surveillance)
- WF-12: Connecting to DHIS2, Discovering Metadata, Extracting Datasets, and Triggering Background Sync
```

### WF-07: Uploading a Raw Tabular File via the 3-Step Ingestion Wizard

#### 1. Objective & Operational Context
Import an offline CSV, Excel, or Parquet file into USHDRAT, inspect its inferred column schema, adjust data types, assign metadata, and publish it as an optimized columnar Parquet dataset.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (`ROLE_USER` or `ROLE_ADMIN`).
* **Input Prerequisite:** A valid tabular file on your computer (`.csv`, `.xlsx`, `.parquet`).

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Ingestion Pipelines* $\rightarrow$ **File Ingest Wizard** (`/ingestion/file-upload`).

#### 4. Step-by-Step Operational Instructions

##### Step 1: Upload Source File

![File Upload Step 1 Dropzone](./assets/screenshots/03-ingestion/file-upload-step1-dropzone.png)
*Figure 3.1: File Ingest Wizard — Step 1: Upload Source File (`/ingestion/file-upload`) at 1440×900 desktop viewport.*

1. Navigate to `/ingestion/file-upload`. The wizard opens on **Step 1: Upload Source File**.
2. Drag and drop your file into the dashed dropzone, or click **Browse Local Files** to select it.
3. The file preview bar confirms the selected file name and size.
4. Click **Stage & Inspect Schema**. USHDRAT uploads the file to the staging cache and advances to Step 2.

##### Step 2: Verify & Adjust Inferred Column Schema

![File Upload Step 2 Schema](./assets/screenshots/03-ingestion/file-upload-step2-schema.png)
*Figure 3.2: File Ingest Wizard — Step 2: Verify Column Schema (`/ingestion/file-upload`) at 1440×900 desktop viewport.*

5. USHDRAT displays a table of all columns detected in the file.
6. Review the **Inferred Data Type** for each column:
   * If a numeric metric was inferred as `String`, click the dropdown and coerce it to `Integer` or `Decimal`.
   * If a date column was inferred as `String`, select `Date`.
7. Mark non-numeric geographic columns (e.g., `lga_name`) as **Dimension**, and numeric metrics (e.g., `anc_1st_visit`) as **Metric**.
8. Click **Next: Metadata & Publish** to advance to Step 3.

##### Step 3: Configure Metadata & Publish

![File Upload Step 3 Metadata](./assets/screenshots/03-ingestion/file-upload-step3-metadata.png)
*Figure 3.3: File Ingest Wizard — Step 3: Metadata & Publish (`/ingestion/file-upload`) at 1440×900 desktop viewport.*

9. Enter a descriptive **Dataset Name** (e.g., `Routine Health Facility Surveillance October 2026`).
10. Enter a detailed **Description** explaining the source and methodology.
11. Select a **Health Category** from the dropdown (e.g., `Health & Demographics`).
12. Configure the **Privacy Setting** (toggle *Public* on or off).
13. Click **Publish Dataset to Catalog**.
14. USHDRAT compiles the file into a compressed Parquet vault and opens the new dataset in the Catalog.

#### 5. Interface Elements & Parameter Reference
* **Data Type Coercion:** Supported types include `String`, `Integer`, `Decimal`, `Date`, `DateTime`, `Boolean`.
* **Dimension vs Metric Role:** Tells Chart Studio how to categorize fields when building charts.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** A success notification displays `"Dataset published successfully!"` and redirects to `/datasets/:slug`.
* **Next Step:** Launch Chart Studio to visualize your new dataset.

#### 7. Behind the Scenes (Level 2 Technical)
* **Staging API:** `POST /hub_api/upload` streams file to temporary storage; DuckDB scans headers and samples rows to infer types, returning `{file_path, file_schema, rows}`.
* **Publishing API:** `POST /hub_api` receives `{file_path, name, description, category_id, is_public, columns}`. Handled by `FileIngestController.createDataset()`.
* **Storage Execution:** Converts the file into Zstandard-compressed Parquet at `/vaults/default/{slug}.parquet`. Creates records in PostgreSQL tables `dataset`, `dataset_files` (`v1`), and `columns`.

---

### WF-08: Appending a New Version (e.g., v2) to an Existing Dataset

#### 1. Objective & Operational Context
Update an existing dataset with fresh monthly numbers or corrected rows while preserving complete audit history and past versions.

#### 2. Prerequisites & Permissions
* **Role Required:** Dataset Owner, Editor (Level 2+), or System Administrator.
* **Input Prerequisite:** An updated tabular file matching the dataset's column structure.

#### 3. Starting Location
* **Path:** Dataset Catalog $\rightarrow$ Select Target Dataset $\rightarrow$ **Dataset Detail** (`/datasets/:slug`).

#### 4. Step-by-Step Operational Instructions
1. Navigate to `/datasets/:slug` (e.g., `/datasets/health-facility-indicators-v4`).
2. In the upper right action toolbar, click **Upload New Version**.
3. In the version upload modal, drag and drop the updated file (e.g., `indicators_v2.csv`).
4. Enter a **Changelog Description** (e.g., `"Appended October 2026 surveillance records and corrected 3 facility typos"`).
5. Click **Process Version Upgrade**.
6. The system verifies column compatibility, writes the new Parquet version, and refreshes the explorer.
7. Click the **Version Lineage** tab to verify that the dataset now displays **v2** as active, while preserving **v1** in the audit log.

#### 5. Interface Elements & Parameter Reference
* **Changelog Field:** Mandatory descriptive note recorded in the version audit ledger.
* **Version Code:** Automatically increments (e.g., `v1` $\rightarrow$ `v2` $\rightarrow$ `v3`).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The header displays badge `v2`; all charts pointing to this dataset automatically query the updated records.
* **Next Step:** Re-open your saved charts in Chart Studio to verify that October numbers are reflected.

#### 7. Behind the Scenes (Level 2 Technical)
* **Version API:** Dispatches `POST /hub_api/:slug/version` with multipart file and changelog string.
* **Backend Execution:** `CatalogController` creates a new `dataset_files` record with incremented version code, updates `dataset.updated_at`, and saves the updated Parquet file.

---

### WF-09: Connecting an External SQL Database, Introspecting Schemas, and Importing a Table

#### 1. Objective & Operational Context
Connect directly to an external hospital EMR or ministry SQL database (PostgreSQL, MySQL, SQLite, MSSQL), browse its tables, and extract records into a repository Parquet dataset without manual CSV export.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (`ROLE_USER` or `ROLE_ADMIN`).
* **Input Prerequisite:** Network address, port, database name, and credentials for the target SQL server.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Ingestion Pipelines* $\rightarrow$ **Database Import** (`/ingestion/database`).

#### 4. Step-by-Step Operational Instructions

![Database Import Screen](./assets/screenshots/03-ingestion/database-import-screen.png)
*Figure 3.4: External Relational Database Import Studio (`/ingestion/database`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Database Import Screen
Figure 3.4 shows the dual-panel database extraction studio:
* **The Connection Configuration Form (Left Panel):** Allows configuring database engine type, host IP, port, database name, username, and password, complete with a live **Test Connection** button.
* **The Schema Introspection & Table Extraction Canvas (Right Panel):** Displays active tables discovered on the external database, allowing selection, previewing, and one-click import into USHDRAT.

##### Key Interface Elements Callout Table (Figure 3.4)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Database Engine Selector** | Left Form, Top | Dropdown selecting RDBMS type (PostgreSQL, MySQL, SQLite, MSSQL). |
| **(2)** | **Host & Port Fields** | Left Form, Middle | Specifies external database network address. |
| **(3)** | **Database Name & Auth** | Left Form, Center | Credentials fields (Database Name, Username, Password). |
| **(4)** | **Test Connection Action** | Left Form, Bottom | Executes live JDBC connection check without reading data. |
| **(5)** | **Introspected Tables List** | Right Panel, Top | Dropdown displaying all tables discovered in the database. |
| **(6)** | **Import Table Action** | Right Panel, Action | Streams table rows into a local Parquet dataset. |

##### Operational Steps
1. Navigate to `/ingestion/database`.
2. Select your **Database Type** (e.g., `PostgreSQL` or `MySQL`).
3. Enter the **Host** (e.g., `192.168.1.50`), **Port** (e.g., `5432`), and **Database Name** (e.g., `hospital_emr`).
4. Enter the **Username** and **Password**.
5. Click **Test Connection**. A green alert confirms: `"Connection successful! Found 18 tables."`
6. Click **Save Connection Profile** to preserve credentials securely.
7. In the **Select Table** dropdown, choose the table to import (e.g., `inpatient_admissions`).
8. Enter a **Target Dataset Name** (e.g., `General Hospital Inpatient Admissions Q3`).
9. Click **Extract & Publish Table**.
10. USHDRAT queries the external database, writes the rows to a Parquet vault, and creates the catalog entry.

#### 5. Interface Elements & Parameter Reference
* **Encrypted Credential Storage:** Passwords in `database_connections` are stored securely and never transmitted in plaintext responses.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** Success notification displays `"Table imported successfully as Parquet dataset"`.
* **Next Step:** Explore the imported table in the Dataset Catalog.

#### 7. Behind the Scenes (Level 2 Technical)
* **Test API:** `POST /api/v1/database_connections/test` calls `ConnectionController.testConnection()`, attempting a dynamic JDBC handshake.
* **Extraction API:** `POST /hub_api/post_db` executes table streaming on Java 21 Virtual Threads, reading result sets directly into an Apache Parquet writer.

---

### WF-10: Uploading a Master Facility List (MFL) Crosswalk Mapping

#### 1. Objective & Operational Context
Upload or update a Master Facility List Crosswalk dictionary that maps external partner clinic spellings and DHIS2 UIDs to the authoritative 4-tier health administrative hierarchy.

#### 2. Prerequisites & Permissions
* **Role Required:** System Administrator (`ROLE_ADMIN`).
* **Input Prerequisite:** An Excel or CSV mapping spreadsheet containing master facility IDs alongside partner facility names.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Ingestion Pipelines* $\rightarrow$ **Facility Mapping** (`/ingestion/facility-mapping`).

#### 4. Step-by-Step Operational Instructions

![Facility Mapping Screen](./assets/screenshots/03-ingestion/facility-mapping-screen.png)
*Figure 3.5: Master Facility List Crosswalk Mapping Studio (`/ingestion/facility-mapping`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Facility Mapping Screen
Figure 3.5 shows the active crosswalk management portal:
* **The Registered Crosswalks Table:** Lists all active crosswalk dictionaries (e.g., *NHDARS HIV Facility Crosswalk*, *NHMIS DHIS2 Facility Crosswalk*).
* **Column Definitions Panel:** Displays the JSON column mappings showing which external columns match `master_hf_id`, `master_lga`, and `master_ward`.
* **The Upload Action Button:** Allows uploading a new mapping spreadsheet.

##### Key Interface Elements Callout Table (Figure 3.5)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Mapping Crosswalks Table** | Top Panel | Lists registered crosswalk names and underlying Parquet file names. |
| **(2)** | **Column Mapping Viewer** | Center Panel | Displays exact JSON mappings linking partner columns to master MFL fields. |
| **(3)** | **Upload Crosswalk Button** | Top Action Bar | Opens file upload dialog to import an updated MFL mapping file. |
| **(4)** | **Download Active Crosswalk** | Table Row, Action | Exports the active crosswalk spreadsheet for offline review. |

##### Operational Steps
1. Navigate to `/ingestion/facility-mapping`.
2. Review the active mappings to ensure your target program is listed (e.g., `NHMIS Routine Facility Crosswalk`).
3. To upload a new or updated crosswalk, click **Upload Mapping Crosswalk**.
4. Select your prepared mapping file (e.g., `bauchi_mfl_crosswalk_2026.xlsx`).
5. Enter a **Mapping Name** (e.g., `Bauchi Comprehensive Health Facility Crosswalk`).
6. Click **Validate & Ingest Mapping**.
7. USHDRAT validates the columns, converts the mapping table to Parquet, and registers it for all routine surveillance uploads.

#### 5. Interface Elements & Parameter Reference
* **Canonical Fields:** Must contain `master_hf_id`, `master_hf_name`, `master_lga`, `master_ward`, alongside partner columns (e.g., `dataset4_facility`, `dhis2_uid`).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The new crosswalk appears in the table with status *Active*.
* **Next Step:** Proceed to **WF-11** to upload monthly facility surveillance data using this crosswalk.

#### 7. Behind the Scenes (Level 2 Technical)
* **Endpoints:** `GET /api/v1/organisation-mappings` and `POST /api/v1/organisation-mappings` handled by `OrganisationMappingController`.
* **Cache Re-indexing:** Updates `organisation_mappings` in PostgreSQL and updates the in-memory cache in `BulkFacilityResolver`.

---

### WF-11: Running a Harmonised Wide-to-Long Facility Data Upload (Routine Surveillance)

#### 1. Objective & Operational Context
Ingest a monthly wide-format facility surveillance spreadsheet, match clinic names against the Master Facility List crosswalk, and unpivot metrics into normalized observations.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (`ROLE_USER` or `ROLE_ADMIN`).
* **Input Prerequisite:** A wide monthly routine reporting spreadsheet (e.g., NHMIS Summary); an active Facility Mapping Crosswalk.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Ingestion Pipelines* $\rightarrow$ **Harmonized Upload** (`/ingestion/harmonized-upload`).

#### 4. Step-by-Step Operational Instructions

![Harmonized Upload Screen](./assets/screenshots/03-ingestion/harmonized-upload-screen.png)
*Figure 3.6: Harmonised Wide-to-Long Facility Data Upload Studio (`/ingestion/harmonized-upload`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Harmonised Upload Screen
Figure 3.6 displays the clinical routine ingestion studio:
* **Configuration Header:** Prominently guides users through selecting the translation crosswalk and reporting month.
* **Upload Dropzone:** Dedicated drag-and-drop area for monthly Excel/CSV workbooks.
* **Validation & Progress Report:** Displays live feedback during unpivoting, showing successfully matched clinics, unrecognized facility names, and total observation counts.

##### Key Interface Elements Callout Table (Figure 3.6)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Mapping Crosswalk Selector** | Configuration Panel | Dropdown selecting which MFL crosswalk dictionary to apply. |
| **(2)** | **Reporting Period Selector** | Configuration Panel | Sets target month (e.g., `October 2026`). |
| **(3)** | **Wide File Dropzone** | Center Area | Accepts `.csv` or `.xlsx` wide routine facility files. |
| **(4)** | **Ingestion Status Bar** | Bottom Panel | Shows real-time progress and row processing counts. |
| **(5)** | **Unmatched Facility Warnings** | Feedback Alert | Identifies clinics that could not be mapped to the MFL. |

##### Operational Steps
1. Navigate to `/ingestion/harmonized-upload`.
2. In the **Facility Mapping Crosswalk** dropdown, select `NHMIS Routine Facility Crosswalk`.
3. In the **Reporting Period** picker, select `2026-10` (October 2026).
4. Drop your wide routine surveillance workbook (e.g., `nhmis_monthly_oct2026.xlsx`) into the dropzone.
5. Click **Start Harmonisation & Ingestion**.
6. The system scans each row:
   * Translates clinic names to Master Facility IDs.
   * Unpivots columns (`anc_1st_visit`, `anc_4th_visit`, `deliveries`) into longitudinal rows.
   * Inserts observations into PostgreSQL table `data_value`.
7. A summary alert confirms: `"Ingestion Complete: 840 facilities mapped, 33,600 observations recorded."`

#### 5. Interface Elements & Parameter Reference
* **Period Format:** Standard normalized format `YYYY-MM` (e.g., `2026-10`).
* **Unmatched Facility Handling:** If a clinic name is unrecognized, USHDRAT records it in the ingestion log for administrator review without aborting valid clinics.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** Progress bar reaches 100%; observation counter increments.
* **Next Step:** Proceed to **WF-14** to rebuild the Facility Analytics Mart and review the updated numbers.

#### 7. Behind the Scenes (Level 2 Technical)
* **Ingestion API:** `POST /api/v1/file-datasource` handled by `HarmonisedUploadController`.
* **Unpivoting Engine:** `BulkFacilityResolver` parses rows, resolves IDs via the cached Parquet crosswalk, and executes batch SQL inserts into PostgreSQL `data_value` (`period_id`, `data_element_id`, `organisation_unit_id`, `value`).

---

### WF-12: Connecting to DHIS2, Discovering Metadata, Extracting Datasets, and Triggering Background Sync

#### 1. Objective & Operational Context
Establish an API link to a national or federal DHIS2 server, discover available datasets and data elements, pull routine aggregated records, and configure automated recurring sync schedules.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (for manual pull) or System Administrator (for scheduled daemon).
* **Input Prerequisite:** DHIS2 server URL, API username, and password.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Ingestion Pipelines* $\rightarrow$ **DHIS2 & Health Sync** (`/ingestion/dhis2`).

#### 4. Step-by-Step Operational Instructions

![DHIS2 Sync Screen](./assets/screenshots/03-ingestion/dhis2-sync-screen.png)
*Figure 3.7: DHIS2 Interoperability & Automated Synchronisation Studio (`/ingestion/dhis2`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: DHIS2 Sync Screen
Figure 3.7 shows the national aggregate sync portal:
* **Server Connection Profile:** Fields for DHIS2 Server URL, Username, and Password, alongside a **Test Connection** button.
* **Dataset Discovery & Sync Panel:** Dropdowns for remote datasets, period pickers, and a **Sync Now** action button.
* **Live Synchronisation Telemetry Log:** Terminal-style execution log showing API request status and records ingested.

##### Key Interface Elements Callout Table (Figure 3.7)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **DHIS2 Server URL** | Connection Panel | Web address of the target DHIS2 instance. |
| **(2)** | **Authentication Inputs** | Connection Panel | Username and password credentials for DHIS2 Web API. |
| **(3)** | **Test Connection Action** | Connection Panel | Validates remote credentials against `/api/me`. |
| **(4)** | **Remote Dataset Selector** | Sync Panel | Lists datasets discovered on the DHIS2 instance. |
| **(5)** | **Sync Now Action** | Sync Panel | Triggers immediate extraction and ingestion. |
| **(6)** | **Sync Telemetry Console** | Bottom Area | Displays live progress logs of records retrieved and mapped. |

##### Operational Steps
1. Navigate to `/ingestion/dhis2`.
2. Enter the **DHIS2 Server URL** (e.g., `https://dhis2.health.gov.ng`).
3. Enter your **Username** and **Password**.
4. Click **Test Connection**. A green notification confirms: `"Authenticated to DHIS2 v2.40 successfully."`
5. Select the **Remote Dataset** (e.g., `Routine Immunization Monthly Summary`).
6. Select the **Reporting Period** (e.g., `202610`).
7. Click **Sync Now**.
8. The telemetry console displays records retrieved from DHIS2 `dataValueSets`, mapped against the Master Facility List crosswalk, and committed to the repository.

#### 5. Interface Elements & Parameter Reference
* **Period Format:** DHIS2 compact period syntax (e.g., `202610` for October 2026).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** Telemetry log confirms: `"Sync complete: 14,200 data values imported."`
* **Next Step:** Proceed to **WF-17** if you want to automate this sync on a nightly cron schedule.

#### 7. Behind the Scenes (Level 2 Technical)
* **DHIS2 Test API:** `POST /api/v1/dhis` calls `DhisController.testConnection()`.
* **Sync API:** `POST /hub_api/post_dhis` executes the extraction, maps 11-character UIDs to Master Facility IDs, and writes normalized observations to `data_value`.

---

## Section 4: Analytics, Visualisation & Reporting Workflows

```
Workflows in this Section:
- WF-13: Building an Arithmetic Health Indicator Formula with Thresholds
- WF-14: Generating and Exploring the Consolidated Facility Analytics Mart
- WF-15: Designing, Filtering, Previewing, and Saving Visualizations in Chart Studio
- WF-16: Composing Multi-Chart Dashboards, Adjusting Layouts, and Applying Global Filters
```

### WF-13: Building an Arithmetic Health Indicator Formula with Thresholds

#### 1. Objective & Operational Context
Construct a standardized public health indicator formula (such as *ANC 4 Retention Rate* or *Immunization Dropout Rate*) using modular expression building blocks, define performance thresholds, and publish it for state-wide calculation.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (`ROLE_USER` or `ROLE_ADMIN`).
* **Prerequisite:** Registered raw data elements in PostgreSQL.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Analytics & BI* $\rightarrow$ **Health Indicators** (`/analytics/indicators`).

#### 4. Step-by-Step Operational Instructions

![Indicators Builder Screen](./assets/screenshots/04-analytics/indicators-builder-screen.png)
*Figure 4.1: Arithmetic Health Indicator Builder & Catalog (`/analytics/indicators`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Health Indicator Builder
Figure 4.1 shows the visual mathematical designer:
* **Left Indicator Catalog:** Lists existing indicators (such as `ANC 4 Retention Rate`).
* **Numerator & Denominator Expression Canvas:** Interactive block builder allowing addition of data element tokens, mathematical operators (`+`, `-`, `×`, `÷`), and constants.
* **Multiplier Factor & Thresholds Panel:** Configures the multiplier factor (`100`) and low/high benchmark thresholds (e.g., `50%` low, `80%` high).
* **Live Formula Preview Banner:** Displays the compiled mathematical equation.

##### Key Interface Elements Callout Table (Figure 4.1)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Indicator Catalog List** | Left Panel | Lists registered indicators; click to load into builder. |
| **(2)** | **Numerator Expression Canvas** | Builder Canvas, Top | Modular container for numerator formula tokens. |
| **(3)** | **Denominator Expression Canvas**| Builder Canvas, Middle | Modular container for denominator formula tokens. |
| **(4)** | **Add Token Dropdowns** | Canvases, Action | Adds Data Elements, Operators, or Numbers to expressions. |
| **(5)** | **Multiplier Factor Input** | Settings Row, Left | Sets scaling factor (`100` for percentage, `1000` for population rate). |
| **(6)** | **Benchmark Thresholds** | Settings Row, Right | Sets low/high alert thresholds (e.g., low: 50, high: 80). |
| **(7)** | **Live Mathematical Preview** | Formula Banner | Displays rendered KaTeX/plain formula equation. |
| **(8)** | **Save Indicator Action** | Header / Footer Action | Commits indicator definition to PostgreSQL. |

##### Operational Steps
1. Navigate to `/analytics/indicators`.
2. Click **Create New Indicator**.
3. In the **Indicator Name** field, enter `ANC 4 Retention Rate`.
4. In **Description**, enter `Percentage of pregnant women attending ANC 1 who completed their 4th ANC visit`.
5. Under **Numerator Expression**, click **Add Token** $\rightarrow$ select `Data Element` $\rightarrow$ choose `anc_fourth_visit`.
6. Under **Denominator Expression**, click **Add Token** $\rightarrow$ select `Data Element` $\rightarrow$ choose `anc_first_visit`.
7. In the **Factor Multiplier** field, enter `100.0`.
8. Under **Thresholds**, set **Low Threshold** to `50` and **High Threshold** to `80`.
9. Verify the live formula preview:  
   $$\text{ANC 4 Retention Rate} = \left(\frac{\text{anc\_fourth\_visit}}{\text{anc\_first\_visit}}\right) \times 100$$
10. Click **Save Indicator**.

#### 5. Interface Elements & Parameter Reference
* **Expression Tokens:** Can be nested with parentheses to support complex equations:  
  $$\text{DPT Dropout Rate} = \left(\frac{\text{Penta 1} - \text{Penta 3}}{\text{Penta 1}}\right) \times 100$$
* **Thresholds:** Used by dashboards and tables to color-code values (Red = below low, Green = above high).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The indicator appears in the catalog with formula preview and active status badge.
* **Next Step:** Rebuild the Facility Analytics Mart (**WF-14**) to calculate this indicator across all clinics.

#### 7. Behind the Scenes (Level 2 Technical)
* **Indicator APIs:** `GET /api/v1/indicators` and `POST /api/v1/indicators` handled by `IndicatorController`.
* **Data Model:** Stored in PostgreSQL table `indicator` (`name`, `description`, `numerator_expression`, `denominator_expression`, `factor`, `thresholds`).

---

### WF-14: Generating and Exploring the Consolidated Facility Analytics Mart

#### 1. Objective & Operational Context
Trigger an embedded DuckDB vectorized aggregation that unpivots all state health facility records, joins the 4-tier geographic hierarchy, calculates all health indicators dynamically, and explore the consolidated mart.

#### 2. Prerequisites & Permissions
* **Role Required:** System Administrator (`ROLE_ADMIN`) to rebuild mart `[LIMITATION]`; Authenticated User to browse.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Analytics & BI* $\rightarrow$ **Facility Analytics Mart** (`/analytics/facility-mart`).

#### 4. Step-by-Step Operational Instructions

![Facility Mart Table and Tree](./assets/screenshots/04-analytics/facility-mart-table-and-tree.png)
*Figure 4.2: Facility Analytics Mart & Administrative Hierarchy Explorer (`/analytics/facility-mart`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Facility Analytics Mart & Hierarchy Explorer
Figure 4.2 shows the consolidated state lakehouse mart:
* **The Telemetry Header Strip:** Displays live record counts (e.g., `14 rows`, `metrics`, `dimensions`).
* **The Pivoted Master Grid:** A wide data grid displaying **State**, **LGA**, **Ward**, **Facility Name**, reporting month, and dynamic calculated indicator columns (`ANC 4 Retention Rate`).
* **The Slide-Out Hierarchy Explorer Drawer (Right):** Displays the complete **Bauchi State 4-Tier Tree** (State $\rightarrow$ 20 LGAs $\rightarrow$ Wards $\rightarrow$ Facilities). Clicking any LGA or Ward immediately filters the table.

##### Key Interface Elements Callout Table (Figure 4.2)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Mart Telemetry Badges** | Header Strip | Shows active row counts, metrics count, and dimensions count. |
| **(2)** | **Rebuild DuckDB Mart Action** | Top Action Bar (Admin) | Triggers full DuckDB vectorized compilation. |
| **(3)** | **Browse Org Units Action** | Top Action Bar | Opens/closes the slide-out hierarchy tree drawer. |
| **(4)** | **Pivoted Master Data Table** | Center Canvas | Horizontally scrollable grid of facility indicators. |
| **(5)** | **Calculated Indicator Column**| Table Grid | Displays dynamic formula output (e.g., `ANC 4 Retention Rate`). |
| **(6)** | **Hierarchy Tree Drawer** | Slide-Out Drawer (Right) | Navigates Bauchi State 4-tier hierarchy (844 units). |
| **(7)** | **Hierarchy Filter Node** | Tree Drawer | Clicking an LGA node filters the table to clinics in that district. |

##### Operational Steps
1. Navigate to `/analytics/facility-mart`.
2. As Administrator, click **Rebuild DuckDB Mart** to incorporate newly ingested monthly records.
3. Confirm the popconfirm prompt: *"Trigger DuckDB PostgreSQL full table pivot?"*
4. DuckDB compiles the master Parquet table in memory; the table refreshes.
5. Click **Browse Org Units** to open the hierarchy tree drawer.
6. Expand **Bauchi State** $\rightarrow$ expand **Alkaleri LGA** $\rightarrow$ select **Pali Ward**.
7. The table instantly filters to show only health facilities located in Pali Ward.
8. Scroll horizontally to inspect calculated indicators across the clinics.

#### 5. Interface Elements & Parameter Reference
* **Dual Rebuild Protection:** The rebuild button displays a spinning loading indicator and is debounced to prevent concurrent heavy joins.

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The table updates with recalculated rates; the hierarchy drawer allows instant drilling.
* **Next Step:** Open Chart Studio (**WF-15**) and select dataset `data_full` to visualize facility performance across LGAs.

#### 7. Behind the Scenes (Level 2 Technical)
* **Rebuild API:** `POST /api/v1/data-set-creator` handled by `AnalyticsMartController.createDataSet()`.
* **DuckDB JNI Execution:** In-process DuckDB joins `data_value`, `data_element`, and `organisation_unit`, pivots periods, compiles arithmetic indicators into SQL `CASE` statements, and writes `/vaults/default/data_full.parquet`.
* **Data Retrieval:** `GET /api/v1/data-set-creator` reads the compiled Parquet file via DuckDB vectorized scan.

---

### WF-15: Designing, Filtering, Previewing, and Saving Visualizations in Chart Studio

#### 1. Objective & Operational Context
Select a health dataset, choose chart dimensions and numeric metrics, apply categorical filters, configure visual styling (Bar, Line, Area, Pie, Scatter), and save the chart to the catalog.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (`ROLE_USER` or `ROLE_ADMIN`).
* **Prerequisite:** At least one dataset in the repository.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Analytics & BI* $\rightarrow$ **Chart Studio** (`/analytics/charts/new` or select a chart at `/analytics/charts`).

#### 4. Step-by-Step Operational Instructions

![Chart Studio Canvas](./assets/screenshots/04-analytics/chart-studio-canvas.png)
*Figure 4.3: Interactive Chart Studio & Live ECharts Canvas (`/analytics/charts/1`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Chart Studio Canvas
Figure 4.3 shows the interactive visual analytics studio:
* **The Left Configuration Rail:** Contains the dataset selector, chart type pills (**Bar**, **Line**, **Area**, **Pie**, **Scatter**), dimension dropdown (`facility_name`), metric selection with aggregation type (`AVG(ANC 4 Retention Rate)`), and dynamic filter builders.
* **The Center Live ECharts Canvas:** Renders the interactive visualization with tooltips, legend controls, and smooth animations.
* **The Lower Aggregated Data Table:** Displays the exact tabular numbers generated by the DuckDB query.

##### Key Interface Elements Callout Table (Figure 4.3)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Chart Type Selector** | Left Rail, Top | Visual buttons to select Bar, Line, Area, Pie, or Scatter. |
| **(2)** | **Target Dataset Selector** | Left Rail, Dataset | Dropdown selecting the underlying Parquet dataset. |
| **(3)** | **Dimension Category Picker** | Left Rail, Dimensions | Chooses the categorical grouping column (e.g., `facility_name`). |
| **(4)** | **Metric & Aggregation Picker**| Left Rail, Metrics | Chooses numeric column and function (`SUM`, `AVG`, `COUNT`). |
| **(5)** | **Distinct Filter Builder** | Left Rail, Filters | Dropdown filtering distinct values (e.g., `lga_name = "Alkaleri"`). |
| **(6)** | **Interactive ECharts Canvas** | Center Stage | High-performance interactive visual canvas. |
| **(7)** | **Chart Options Bar** | Top Action Bar | Chart title, subtitle, and legend placement settings. |
| **(8)** | **Save Chart Action** | Top Right Action | Commits chart configuration and thumbnail to PostgreSQL. |

##### Operational Steps
1. Navigate to `/analytics/charts/new` (or open existing chart at `/analytics/charts/1`).
2. Select your **Target Dataset** (e.g., `Facility Analytics Mart` / `data_full`).
3. Select **Chart Type** by clicking the **Bar** or **Line** icon.
4. Under **Dimensions**, select `facility_name`.
5. Under **Metrics**, select `ANC 4 Retention Rate` and set **Aggregation** to `AVG`.
6. Under **Filters**, add a filter for `state_name = "Bauchi"`.
7. In the header bar, enter a **Chart Title** (e.g., `Facility ANC 4 Retention Rate Comparison`).
8. The ECharts canvas updates instantly, displaying the ranked bars across facilities.
9. Click **Save Chart**.
10. The system saves the visualization to your **Saved Charts Catalog**.

#### 5. Interface Elements & Parameter Reference
* **Aggregation Functions:** `SUM` (total counts), `AVG` (rates and percentages), `COUNT` (occurrences), `MIN`/`MAX` (boundary limits).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** A success toast confirms `"Chart saved successfully"`.
* **Next Step:** Proceed to **WF-16** to add this chart into an Executive Multi-Chart Dashboard.

#### 7. Behind the Scenes (Level 2 Technical)
* **DuckDB Analytical Query API:** Dispatches `POST /api/v1/chart-data` with `{dataset_id, dimensions, metrics, filters}`. DuckDB executes a vectorized query against the Parquet file and returns `{columns, rows}` in milliseconds.
* **Chart Persistence:** Dispatches `POST /api/v1/charts` handled by `ChartController.saveChart()`, inserting a record into PostgreSQL table `chart`.

---

### WF-16: Composing Multi-Chart Dashboards, Adjusting Layouts, and Applying Global Filters

#### 1. Objective & Operational Context
Assemble multiple saved charts into a responsive executive dashboard, customize column-span layouts, apply global filters, and present unified public health intelligence.

#### 2. Prerequisites & Permissions
* **Role Required:** Authenticated User (`ROLE_USER` or `ROLE_ADMIN`).
* **Prerequisite:** At least one saved chart created in Chart Studio.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Analytics & BI* $\rightarrow$ **Dashboards** (`/analytics/dashboards`).

#### 4. Step-by-Step Operational Instructions

![Dashboard Grid and Global Filter](./assets/screenshots/04-analytics/dashboard-grid-and-global-filter.png)
*Figure 4.4: Executive Multi-Chart Dashboard & Grid Layout Studio (`/analytics/dashboards/1`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Dashboard Grid View
Figure 4.4 shows the executive dashboard control room:
* **Dashboard Header Bar:** Displays the dashboard title (*Maternal Health Executive Dashboard*), description, global refresh button, full-screen toggle, and layout editor.
* **Multi-Chart Grid Canvas:** Renders saved charts in responsive cards. Each card includes independent refresh, expand, and removal controls.
* **Global Filter Strip:** Applies unified categorical filters across all charts on the canvas simultaneously.

##### Key Interface Elements Callout Table (Figure 4.4)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Dashboard Title & Details** | Top Left Header | Shows dashboard title and description. |
| **(2)** | **Global Filter Strip** | Below Header | Configures global filters that apply to all dashboard widgets. |
| **(3)** | **Edit Layout Action** | Top Action Bar | Enters grid edit mode to rearrange or resize charts. |
| **(4)** | **Fullscreen Mode Toggle** | Top Action Bar | Expands canvas to full display for presentations. |
| **(5)** | **Chart Widget Card** | Grid Canvas | Houses an individual interactive ECharts visualization. |
| **(6)** | **Widget Refresh Button** | Widget Header | Re-queries DuckDB for this specific chart. |
| **(7)** | **Widget Column Span Control** | Edit Mode Toolbar | Adjusts width (e.g., span 6 columns for side-by-side, or 12 for full-width). |

##### Operational Steps
1. Navigate to `/analytics/dashboards`.
2. Click **Create Dashboard**, enter the title `State Maternal & Child Health Executive Overview`, and click **Create**.
3. On the dashboard canvas (`/analytics/dashboards/:id`), click **Add Chart Widget**.
4. Select `LGA ANC Retention` from your saved chart catalog and click **Add to Dashboard**.
5. Click **Add Chart Widget** again to add a second chart (e.g., `Facility Test Chart`).
6. Click **Edit Layout**:
   * Set Chart 1 to **Column Span 6** (half-width).
   * Set Chart 2 to **Column Span 6** (half-width).
7. Under **Global Filters**, click **Add Filter** $\rightarrow$ select `state_name` $\rightarrow$ set value to `Bauchi`.
8. Click **Save Dashboard Layout**.
9. Both charts update simultaneously to reflect the global filter.

#### 5. Interface Elements & Parameter Reference
* **Column Spans:** 12-column grid system (`col-span-12` = 100% width, `col-span-6` = 50% width, `col-span-4` = 33% width).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The dashboard presents a unified multi-chart view. Clicking **Full Screen** optimizes the canvas for executive briefings.
* **Next Step:** Present the dashboard at the monthly State Health Commission review.

#### 7. Behind the Scenes (Level 2 Technical)
* **Dashboard APIs:** `GET /api/v1/dashboards/:id` and `PUT /api/v1/dashboards/:id` handled by `DashboardController`.
* **Parallel Execution:** `DashboardViewComponent` dispatches concurrent `POST /api/v1/chart-data` requests. DuckDB executes the queries in parallel, ensuring the entire multi-chart canvas loads in milliseconds.

---

## Section 5: Administration & Automation

```
Workflows in this Section:
- WF-17: Creating, Running, Pausing, Resuming, and Auditing Background Jobs
```

### WF-17: Creating, Running, Pausing, Resuming, and Auditing Background Jobs

#### 1. Objective & Operational Context
Automate recurring background health data operations (such as nightly DHIS2 pulls, daily Facility Analytics Mart rebuilds, and expired token cleanup) using cron or interval schedules, and audit past execution logs.

#### 2. Prerequisites & Permissions
* **Role Required:** System Administrator (`ROLE_ADMIN`) `[LIMITATION]`.

#### 3. Starting Location
* **Path:** Left Navigation Rail $\rightarrow$ *Operations & Governance* $\rightarrow$ **Job Scheduler** (`/operations/scheduler`).

#### 4. Step-by-Step Operational Instructions

![Scheduler Jobs and History](./assets/screenshots/05-operations/scheduler-jobs-and-history.png)
*Figure 5.1: Automated Background Job Scheduler & Execution History Drawer (`/operations/scheduler`) at 1440×900 desktop viewport.*

##### Visual Walkthrough: Background Job Scheduler
Figure 5.1 shows the automated daemon control room:
* **The Telemetry Strip:** Displays counts of Total Jobs (3), Active Jobs (2), Paused Jobs (1), and Registered Tasks (3).
* **The Scheduled Jobs Pipeline Panel:** Lists active jobs (e.g., `Data Refresh [Daily]`, `Recurring Facility Mart Refresh 10s`, `DHIS2 Ingestion & Mart Pipeline`), their cron/interval schedules, next run times, and action buttons (**Pause**, **Resume**, **History**, **Delete**).
* **The Slide-Out Execution History Drawer (Right):** Displays detailed audit logs of past executions, showing start timestamps, completion durations in seconds, success/failure statuses, and error messages.

##### Key Interface Elements Callout Table (Figure 5.1)

| Callout ID | Interface Element | Region / Location | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Scheduler Telemetry Strip** | Top Header | Displays counts of total, active, paused jobs, and registered tasks. |
| **(2)** | **Schedule Job Action** | Top Action Bar | Opens modal to create a new scheduled background daemon. |
| **(3)** | **Jobs Pipeline Table** | Left Panel | Lists active jobs with trigger types (Cron vs Interval) and status. |
| **(4)** | **Pause / Resume Action** | Job Row, Action | Suspends or re-activates background daemon without deleting schedule. |
| **(5)** | **View Execution History** | Job Row, History Icon | Opens the slide-out execution audit drawer for that specific job. |
| **(6)** | **Execution History Drawer** | Slide-Out Drawer (Right) | Audits execution timestamps, durations, and error tracebacks. |
| **(7)** | **Delete Job Action** | Job Row, Trash Icon | Permanently removes the background schedule. |

##### Operational Steps
1. Navigate to `/operations/scheduler`.
2. To create a new automated job, click **Schedule Job**.
3. In the modal:
   * Select a **Task** (e.g., `run_analytics_table` to rebuild the mart, or `sync_dhis2_data` to pull DHIS2).
   * Enter a **Job Name** (e.g., `Nightly Facility Mart Rebuild`).
   * Select **Trigger Type**: choose **Cron** and enter `0 0 2 * * ?` (runs daily at 2:00 AM UTC), or select **Interval** and enter `86400` seconds.
4. Click **Create Schedule**.
5. To temporarily suspend a job during server maintenance, click **Pause** on the job's row. The status updates to an amber *Paused* badge.
6. To re-activate the job, click **Resume**. The status returns to green *Active*.
7. To audit past runs, click the **History (clock icon)** button on the job row.
8. The **Execution History Drawer** slides out from the right, displaying every past run, execution time in seconds, and status.

#### 5. Interface Elements & Parameter Reference
* **Trigger Types:**
  * *Interval:* Runs every $N$ seconds (e.g., `3600` for hourly).
  * *Cron:* Standard 6-field Spring Cron expression (`second minute hour day-of-month month day-of-week`).

#### 6. Expected Results & Next Operational Steps
* **Visual Success:** The new scheduled daemon is registered; the next execution timestamp is calculated; the drawer displays zero errors.
* **Next Step:** Rest assured that routine health surveillance data and analytical marts will remain automatically updated on schedule.

#### 7. Behind the Scenes (Level 2 Technical)
* **Scheduler APIs:**
  * `GET /api/v1/scheduler/tasks` — Lists registered executable background tasks.
  * `GET /api/v1/scheduler/jobs` — Lists active jobs.
  * `POST /api/v1/scheduler/jobs` — Created by `SchedulerAdminController.createJob()`.
  * `POST /api/v1/scheduler/jobs/:id/pause` & `/resume` — Updates `enabled` state in `scheduled_jobs`.
  * `GET /api/v1/scheduler/jobs/:id/executions` — Queries execution logs from PostgreSQL table `job_executions`.
* **Daemon Execution:** Spring's native `SpringTaskSchedulerManager`, `JobExecutionOrchestrator`, and `ThreadPoolTaskScheduler` execute tasks asynchronously on background threads, catching exceptions and logging execution times into `job_executions`.

---

*This concludes Part III of the USHDRAT Application Handbook. Proceed to Part IV for comprehensive deep-dives into Data Ingestion and Harmonisation internals.*

