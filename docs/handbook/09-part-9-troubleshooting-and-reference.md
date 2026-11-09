# Part IX: Troubleshooting and Practical Reference

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Error Diagnostics, Problem Details (RFC 7807), Symptom-to-Solution Matrix, and Known System Boundaries*

---

## 1. Understanding System Errors (RFC 7807)

When something goes wrong in enterprise software, vague error messages like *"An error occurred"* or opaque technical stack dumps frustrate users and impede rapid resolution. USHDRAT implements standardized, structured error handling governed by **RFC 7807 (Problem Details for HTTP APIs)** via `GlobalExceptionHandler.java`.

### The Standardized Error Payload Format
Whenever an operation fails—whether due to an invalid form input, an expired authentication token, or an unreachable database—the backend returns a consistent, machine-readable and human-friendly JSON payload:

```json
{
  "error": "VALIDATION_ERROR",
  "message": "Validation failed for dataset creation",
  "status": 422,
  "timestamp": "2026-11-06T20:15:30.123Z",
  "validationErrors": {
    "title": "Title cannot be empty",
    "slug": "Slug must contain only lowercase letters, numbers, and hyphens"
  }
}
```

#### Payload Fields Explained
* `error`: A high-level, standardized operational error code (e.g., `NOT_FOUND`, `FORBIDDEN`, `VALIDATION_ERROR`).
* `message`: A plain-English explanation describing exactly why the request could not be processed.
* `status`: The official standard HTTP status code representing the outcome.
* `timestamp`: The exact UTC timestamp when the error occurred, essential for correlating issues in server log files.
* `validationErrors`: A field-by-field breakdown detailing which specific form inputs failed validation rules.

---

### Standard HTTP Status Codes in USHDRAT

| HTTP Code | Error Name | Plain-English Meaning & Typical Trigger | Frontend User Experience |
| :---: | :--- | :--- | :--- |
| **`400`** | **Bad Request** | The request was malformed, syntactically invalid, or contained illegal arguments (e.g., an unparseable date format or an illegal math operator in an indicator formula). | Displays an amber warning notification indicating which parameter was rejected. |
| **`401`** | **Unauthorized** | The user is not authenticated, their session has expired, or their Bearer token is invalid or missing. | The Angular application automatically clears the local session and redirects the user to `/auth/login`, preserving the intended destination in `returnUrl`. |
| **`403`** | **Forbidden** | The user is logged in, but their account role or team membership does not grant sufficient permission to access or modify this specific resource. | Displays a red *"Access Denied"* screen or warning banner explaining that higher administrative privileges are required. |
| **`404`** | **Not Found** | The requested resource (dataset slug, chart ID, team, or file) does not exist in the database or storage vault. | Displays a *"Resource Not Found"* error page with a button to return to the Dataset Catalog or Dashboard list. |
| **`422`** | **Unprocessable Entity** | The JSON syntax was valid, but form field validation constraints were violated (e.g., password too short, duplicate dataset slug). | Highlights the offending form inputs in red with inline explanatory error text beneath each field. |
| **`500`** | **Internal Server Error** | An unexpected exception occurred on the server (e.g., database network disconnection or DuckDB query failure). | Displays a system alert banner and records the complete Java stack trace in the backend server log for administrative audit. |

---

## 2. Common Operational Errors & Resolution Guide

This section provides a symptom-to-solution reference for the most frequent operational challenges encountered by public health officers and system administrators.

```mermaid
flowchart TD
    SYMPTOM{"What Symptom Are You Experiencing?"}

    SYMPTOM -->|File Upload Fails| ERR_UPLOAD["1. File Upload Issues\n- Size limit exceeded\n- Unsupported extension"]
    SYMPTOM -->|Database Import Fails| ERR_DB["2. Database Connector Issues\n- Connection refused\n- Authentication failed"]
    SYMPTOM -->|Preview Blank / Error| ERR_PARQUET["3. Storage Artifact Issues\n- Missing Parquet file\n- Storage volume unmounted"]
    SYMPTOM -->|DHIS2 Sync Incomplete| ERR_DHIS["4. DHIS2 Integration Issues\n- Bad credentials\n- Network timeout"]
    SYMPTOM -->|Scheduler Not Running| ERR_SCHED["5. Job Scheduler Issues\n- Overlap lock skipped\n- Invalid cron expression"]
    SYMPTOM -->|Clinic Names Rejected| ERR_MFL["6. Facility Harmonisation Issues\n- Unmapped clinic names\n- MFL code mismatch"]
```

---

### Issue 1: File Upload Rejection ("File Exceeds Maximum Size" or "Unsupported Format")

#### Error Symptoms
When attempting to upload a monthly clinic spreadsheet or surveillance CSV on the **File Ingest Wizard** (`/ingestion/file-upload`), the upload progress bar stops, and the interface displays:
> `BAD_REQUEST: Maximum upload size of 500MB exceeded` or `Unsupported file type: .rar`

#### Root Cause in Plain English
USHDRAT enforces strict input boundaries to prevent server resource exhaustion:
1. The default multipart file upload ceiling is configured to **500 MB**. Files exceeding this threshold are blocked by the gateway before reaching the ingestion engine.
2. The ingestion pipeline natively supports delimited text (**`.csv`**, **`.tsv`**, **`.txt`**), Excel workbooks (**`.xlsx`**, **`.xls`**), and columnar **Apache Parquet (`.parquet`)**. Compressed archive files (`.zip`, `.rar`) or unsupported formats (`.pdf`, `.doc`) are rejected.

#### Step-by-Step Resolution
* **For the User:**
  1. If uploading an Excel file, ensure the file is not password-protected or corrupted. While both `.xlsx` and legacy `.xls` formats are supported, modern `.xlsx` or compressed `.parquet` files are recommended for superior throughput.
  2. If the file is a massive multi-year dataset exceeding 500 MB, split the file by year or convert it locally to **Apache Parquet** format before uploading. Parquet files typically achieve 70% to 90% storage savings relative to raw CSVs (dependent on cardinality).
* **For the Administrator:**
  1. If legitimate surveillance datasets routinely exceed 500 MB, increase the upload threshold in `application.yml` or container environment variables:
     ```yaml
     spring:
       servlet:
         multipart:
           max-file-size: 1000MB
           max-request-size: 1000MB
     ```
  2. Ensure the reverse proxy (Nginx / Traefik) mirrors this limit with `client_max_body_size 1000M;`.

---

### Issue 2: External Database Connection Failure ("Connection Refused" or "Access Denied")

#### Error Symptoms
On the **Database Ingestion** screen (`/ingestion/database`), clicking **Test Connection** fails with:
> `BAD_REQUEST: Connection to external database failed: Connection refused: /192.168.1.50:5432` or `FATAL: password authentication failed for user "dhis2_reader"`

#### Root Cause in Plain English
The USHDRAT backend was unable to establish a TCP socket connection or authenticate with the target database server. Common causes include incorrect port numbers, network firewall blocks between container subnets, or database user accounts lacking `SELECT` privileges.

#### Step-by-Step Resolution
* **For the User:**
  1. Re-verify the **Port** field: standard PostgreSQL is `5432`, MySQL is `3306`, and Microsoft SQL Server is `1433`.
  2. Confirm that the password contains no accidental leading or trailing spaces.
* **For the Administrator:**
  1. Check network routing from within the backend container:
     ```bash
     docker exec -it ushdrat-backend-spring nc -zv 192.168.1.50 5432
     ```
  2. If the connection times out, verify that the target database's firewall (`ufw` or cloud security group) permits incoming connections from USHDRAT's host IP.
  3. In PostgreSQL target servers, confirm that `pg_hba.conf` allows connections from USHDRAT's subnet.

---

### Issue 3: Missing Parquet Artifact ("Parquet File Missing at Vault Path")

#### Error Symptoms
A dataset appears in the Dataset Catalog, but clicking **Preview Data** produces:
> `NOT_FOUND: Parquet storage artifact not found at /vaults/default/routine_immunization_2026.parquet`

#### Root Cause in Plain English
The system's PostgreSQL catalog contains a metadata record for the dataset, but the physical file is missing from the underlying storage volume. This occurs if Docker host volume mounts were misconfigured, or if an administrator moved the database container without copying the persistent vault volume.

#### Step-by-Step Resolution
* **For the Administrator:**
  1. Verify that the Docker volume mount for `/application/vaults` is present in `docker-compose.yml`:
     ```yaml
     volumes:
       - ./vaults:/application/vaults
     ```
  2. Check physical directory permissions on the host server:
     ```bash
     ls -la ./vaults/default/
     ```
     Ensure that files are owned by or readable by UID `10001` (the non-privileged container runtime user).
  3. If the file was inadvertently deleted, re-upload the original source spreadsheet through the File Ingest Wizard using the same slug to rebuild the Parquet artifact.

---

### Issue 4: DHIS2 Synchronization Failure ("401 Unauthorized" or "Read Timeout")

#### Error Symptoms
A scheduled or manual DHIS2 sync job terminates with status `FAILED`, and the execution history drawer reveals:
> `DHIS2 HTTP 401: Unauthorized access to https://dhis2.health.gov.ng/api/dataValueSets`

#### Root Cause in Plain English
Either the configured DHIS2 Personal Access Token has expired, the DHIS2 service account password was changed, or the remote national DHIS2 server was undergoing maintenance and dropped the HTTP connection.

#### Step-by-Step Resolution
* **For the Data Manager:**
  1. Navigate to **Ingestion $\rightarrow$ DHIS2 Sync** (`/ingestion/dhis2`).
  2. Re-enter the service account credentials or generate a fresh Personal Access Token on the national DHIS2 instance.
  3. Click **Test Connection** to confirm successful authentication before triggering a full sync.
* **For the Administrator:**
  1. If the job fails with `SocketTimeoutException` during large date range syncs (e.g., syncing 12 months at once), reduce the sync window to **1 month** per batch in the job configuration JSON:
     ```json
     {"period": "202610", "orgUnit": "s5DUqqTH2om"}
     ```

---

### Issue 5: Background Job Scheduler Overlap ("SKIPPED_OVERLAP")

#### Error Symptoms
In the **Background Job Scheduler** execution history (`/operations/scheduler`), an automated job shows a status of:
> `SKIPPED_OVERLAP (Duration: 0 ms)`

#### Root Cause in Plain English
This is a **deliberate protective safeguard**, not a defect. USHDRAT enforces single-instance execution (`max_instances = 1`) on all background jobs. If a heavy job (such as compiling the Master Facility Mart) takes 15 minutes to process, and its schedule triggers every 10 minutes, the second run is skipped to prevent database lockups and memory exhaustion.

#### Step-by-Step Resolution
* **For the Administrator:**
  1. Inspect the duration of previous successful runs of that job.
  2. If the task routinely requires 15 minutes, adjust the trigger schedule to run every 30 or 60 minutes instead of every 10 minutes.
  3. If a job became frozen due to an external network hang, restart the backend container to clear the in-memory execution lock:
     ```bash
     docker restart ushdrat-backend-spring
     ```

---

### Issue 6: Unmapped Facility Names During Harmonized Upload

#### Error Symptoms
During Step 2 of the **Harmonised Facility Upload** (`/ingestion/harmonized-upload`), the validation screen highlights several rows in amber and displays:
> `Validation Warning: 14 facility names could not be resolved to the Master Facility List`

#### Root Cause in Plain English
Peripheral health clinics often use informal spellings, local abbreviations, or historic clinic names on their monthly report sheets that do not match the official Master Facility List (MFL) registered in PostgreSQL.

#### Step-by-Step Resolution
* **For the User:**
  1. Navigate to **Ingestion $\rightarrow$ Facility Mapping** (`/ingestion/facility-mapping`).
  2. Search for the unmapped source facility string (e.g., *"Alkaleri Mat Clinic"*).
  3. Link the alias to its official canonical Master Facility record (e.g., *"Alkaleri Maternal & Child Health Clinic"*).
  4. Return to Harmonised Upload and click **Re-Validate**. The unmapped rows will instantly resolve and turn green.

---

## 3. Known System Boundaries & Architectural Limitations

To maintain system stability, architects and administrators must understand the operational boundaries of the current implementation:

### 1. Upload File Size Ceiling
* **Default Boundary:** 500 Megabytes per upload request.
* **Architectural Rationale:** Prevents temporary staging directory disk saturation and guarantees that FastCSV and FastExcel streaming parsers operate within safe memory limits.

### 2. In-Memory JVM vs. DuckDB Memory Allocation (The 60/40 Rule)
* **Default Boundary:** Container memory must be at least **2.0 GB RAM**; recommended production sizing is **4.0 GB to 8.0 GB RAM**.
* **Architectural Rationale:** The JVM heap is capped to 60% of container memory, reserving the remaining 40% for DuckDB native off-heap C++ buffers. Running on containers with less than 2 GB RAM risks kernel Out-Of-Memory termination during large analytical mart recompilations.

### 3. Single-Node Columnar Storage
* **Default Boundary:** Parquet vaults are stored on the local host filesystem (`/application/vaults/default/*.parquet`).
* **Architectural Rationale:** Provides sub-second query performance without cloud egress costs. For high-availability multi-node deployments, persistent shared network storage (such as NFS or high-speed Ceph volumes) must be mounted to the container vault path.

### 4. Maximum Database Import Row Limit
* **Default Boundary:** Direct external SQL database table extractions are capped at **2,000,000 rows** per single sync run.
* **Architectural Rationale:** Prevents memory exhaustion on external source partner databases. Larger extractions should be partitioned by reporting year or extracted incrementally.

### 5. Dropped Legacy Components & Non-Implemented Prototypes
During the modernization from the legacy prototype stack, several abandoned dependencies were formally retired:
* **Celery & Redis:** Replaced by Spring's built-in `ThreadPoolTaskScheduler` and persistent PostgreSQL job execution logs.
* **Elasticsearch:** Retired due to recurring uninstantiated crash paths (`D30`, `D31`); replaced by PostgreSQL `tsvector` full-text search.
* **MongoDB:** Ghost infrastructure from early mockups; completely removed.
* **Abandoned Billing Modules:** Legacy prototype screens referencing commercial billing and invoicing were discarded as they are irrelevant to public health epidemiological monitoring.

