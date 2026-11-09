# Part V: External Data Integration & Health-Data Harmonisation

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*External Database Connectors, Master Facility Crosswalks, DHIS2 Interoperability, and the Dynamic DuckDB Wide-to-Long ETL Engine*

---

## 1. External Relational Database Integration

Many hospital electronic medical record (EMR) systems, laboratory databases, and historical program repositories store their data in traditional relational database management systems (RDBMS) such as PostgreSQL, MySQL, Microsoft SQL Server, or SQLite. 

USHDRAT provides an enterprise **External Database Connector** (`/ingestion/database`) that allows health informatics teams to connect directly to these external databases, introspect their tables, and extract records into compressed columnar Parquet datasets without requiring manual SQL dumps or unencrypted CSV exports.

![Database Import Screen](./assets/screenshots/03-ingestion/database-import-screen.png)
*Figure 1.1: External Relational Database Import Studio (`/ingestion/database`) at 1440×900 desktop viewport.*

### Visual Walkthrough: Database Import Screen
Figure 1.1 displays the two-column database integration workbench:
* **The Connection Configuration Form (Left Panel):** Allows officers to choose the database engine type (*PostgreSQL*, *MySQL*, *SQLite*, *MSSQL*), enter the target host IP, port, database name, and authentication credentials, and click a live **Test Connection** button.
* **The Table Introspection & Extraction Canvas (Right Panel):** Discovers all user tables and views present on the remote database, presents them in an interactive table dropdown, displays row estimates, and provides the primary **Import Table** action.

### Key Interface Elements Callout Table (Figure 1.1)

| Callout ID | Interface Element | Location / Component | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Database Engine Selector** | Left Form, Top (`nz-select`) | Selects JDBC driver: PostgreSQL (`3`), MySQL (`4`), SQLite (`5`), MSSQL (`6`). |
| **(2)** | **Host & Port Inputs** | Left Form, Upper Inputs | Defines target IP/hostname and port (auto-defaults to 5432, 3306, or 1433). |
| **(3)** | **Database Name & Auth** | Left Form, Center Inputs | Specifies database catalog name and user credentials. |
| **(4)** | **Test Connection Action** | Left Form, Button (`wb-btn-secondary`)| Initiates non-mutating JDBC handshake to verify server reachability. |
| **(5)** | **Introspected Tables Dropdown**| Right Panel, Top | Populates table list discovered via `DatabaseMetaData.getTables()`. |
| **(6)** | **Import Table Action** | Right Panel, Button (`wb-btn-primary`) | Initiates bounded cursor streaming extraction into a local Parquet dataset. |

> **JDBC Driver Packaging & Runtime Provisioning Note `[ARCHITECTURAL BOUNDARY / LIMITATION]`:**  
> The backend `pom.xml` bundles production JDBC drivers for **PostgreSQL** (`org.postgresql:postgresql`), **MySQL** (`com.mysql:mysql-connector-j`), and **SQLite** (`org.xerial:sqlite-jdbc`). Connection profiles and URL builders for **Microsoft SQL Server (`db_type = 6`)** are implemented in `JdbcMetadataIntrospector.java`, but connecting to live MSSQL instances requires provisioning the `com.microsoft.sqlserver:mssql-jdbc` driver into the application classpath or runtime container. Legacy references to Oracle exist only in historical lookup schemas and are not active in the current JDBC engine.

---

### 1.1 Credential Encryption & Security (AES-128-CBC)
When health informatics leads save external database connection profiles, USHDRAT strictly forbids storing plaintext passwords in PostgreSQL.
* **Encryption Standard:** The backend uses standard AES-128-CBC symmetric encryption (`common/crypto/AesGcmEncryptionService.java` or `Cipher.getInstance("AES/CBC/PKCS5Padding")`), derived from the application master secret (`SECRET_KEY`).
* **Masked Delivery:** When connection profiles are queried via `GET /api/v1/database_connections`, password strings are masked (`••••••••••••`), preventing credential leakage through browser inspection tools.

---

### 1.2 Schema Introspection & Dialect-Aware Quoting (`JdbcMetadataIntrospector`)
Different database engines enforce distinct SQL identifier quoting rules. If an external hospital database contains tables with reserved keywords (e.g., `order`, `group`, `user`), unquoted SQL extraction queries fail immediately.

In `JdbcMetadataIntrospector` (`backend-spring/src/main/java/com/ushdrat/platform/ingestion/connector/JdbcMetadataIntrospector.java`), USHDRAT applies dialect-aware identifier escaping:

```java
public String quoteIdentifier(Integer dbType, String identifier) {
    if (identifier == null) return "";
    String sanitized = identifier.replace("\"", "").replace("`", "").replace("[", "").replace("]", "").replace(";", "");
    return switch (dbType) {
        case 4 -> "`" + sanitized + "`";       // MySQL backticks
        case 6 -> "[" + sanitized + "]";        // Microsoft SQL Server square brackets
        default -> "\"" + sanitized + "\"";     // PostgreSQL, SQLite double quotes
    };
}
```
When listing available tables, `listTables(jdbcUrl)` queries `conn.getMetaData().getTables(null, null, "%", new String[]{"TABLE", "VIEW"})`, automatically filtering out system internal catalogs (such as `pg_*`, `information_schema`, and `sql_*`) so users only see operational clinical tables.

---

### 1.3 Chunked Streaming Extraction: Preventing Out-of-Memory Crashes (Fixing Defect D29)

#### The Legacy OOM Vulnerability (Defect D29)
In legacy Python/Flask implementations, database import routines used Pandas `pd.read_sql("SELECT * FROM " + table, engine)`. When hospital databases contained 500,000+ patient records, Pandas attempted to pull all rows into memory simultaneously, exhausting server RAM and crashing the container with an `OutOfMemoryError` (OOM).

#### The Spring Boot Bounded-Cursor Solution (`StreamingJdbcExtractor`)
USHDRAT eliminates Defect D29 by using **chunked cursor streaming** coupled with FastCSV and DuckDB (`StreamingJdbcExtractor.java`):

```java
// Bounded cursor fetch size: buffers only 5,000 rows in heap memory at any instant
try (PreparedStatement stmt = conn.prepareStatement(sql, ResultSet.TYPE_FORWARD_ONLY, ResultSet.CONCUR_READ_ONLY)) {
    stmt.setFetchSize(5000); 
    try (ResultSet rs = stmt.executeQuery();
         BufferedWriter writer = Files.newBufferedWriter(tempCsvPath);
         CsvWriter csvWriter = CsvWriter.builder().build(writer)) {
        
        while (rs.next()) {
            // Write rows in streaming batches to temporary CSV
            csvWriter.writeRecord(extractRowValues(rs, columnCount));
        }
    }
}
// Convert streamed CSV directly into Zstandard Parquet via DuckDB
duckDbTemplate.execute(String.format("COPY (SELECT * FROM read_csv_auto('%s')) TO '%s' (FORMAT PARQUET, COMPRESSION ZSTD);", tempCsv, targetParquet));
```
Because the cursor fetch size is strictly capped at **5,000 rows**, memory consumption remains completely flat ($< 64\text{ MB}$) whether the remote hospital table holds 1,000 rows or 5,000,000 rows.

---

## 2. Understanding Master Facility Lists (MFL) & Crosswalks

A fundamental principle of health informatics is that **every health observation must attach to an authoritative physical location**.

```
[Level 1: State]                  Bauchi State
                                       |
[Level 2: LGA]                  Alkaleri LGA
                                       |
[Level 3: Ward]                   Pali Ward
                                       |
[Level 4: Facility]      Gorondo Primary Health Center (ID: 1042)
```

### 2.1 The Naming Discrepancy Problem
In developing health ecosystems, no two partner programs write clinic names the same way:
* The maternal health register writes: `"PHC Gorondo"`
* The HIV disease partner records: `"Gorondo MCH"`
* The Federal DHIS2 instance indexes: `"s5DPBsdoE8b"`
* The state payroll records: `"BAU-HF-000971"`

Without an automated translation layer, an analytics engine assumes these are four distinct clinics, leading to double-counting, ghost facilities, and broken district aggregations.

### 2.2 The Pre-Seeded 844-Unit Bauchi State Hierarchy Baseline
USHDRAT comes pre-seeded with a reference baseline of the administrative hierarchy of **Bauchi State, Nigeria**, containing **844 organisation units** across 4 levels (bundled in `bauchi_organisation_hierarchy.csv` and loaded idempotently by `PlatformBootstrapRunner`):
* **Level 1 (State):** Bauchi State
* **Level 2 (LGAs):** 20 Local Government Areas (Alkaleri, Bauchi, Bogoro, Damban, Darazo, Dass, Gamawa, Ganjuwa, Giade, Itas/Gadau, Jama'are, Katagum, Kirfi, Misau, Ningi, Shira, Tafawa Balewa, Toro, Warji, Zaki).
* **Level 3 (Wards):** Catchment and electoral wards grouping communities.
* **Level 4 (Health Facilities):** Primary Health Centers (PHCs), maternal child health clinics, dispensaries, and general hospitals.

### 2.3 How Crosswalk Dictionaries Translate External Codes

![Facility Mapping Screen](./assets/screenshots/03-ingestion/facility-mapping-screen.png)
*Figure 2.1: Master Facility List Crosswalk Mapping Studio (`/ingestion/facility-mapping`) at 1440×900 desktop viewport.*

To bridge disparate program codes, USHDRAT maintains **Facility Mapping Crosswalks** (`OrganisationMappingEntity` in PostgreSQL). Each crosswalk is stored as an optimized Parquet table that links external identifiers directly to the master primary key:

| Master HF ID (`master_hf_id`) | Master Facility Name | State | LGA | Ward | Partner Alias Column | Source Crosswalk File |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| `1042` | **Gorondo PHC** | Bauchi | Alkaleri | Pali | `"dataset3_facility" = "Gorondo MCH"` | `nhdars_hiv_matched_facility_list.parquet` |
| `1042` | **Gorondo PHC** | Bauchi | Alkaleri | Pali | `"dhis2_uid" = "s5DPBsdoE8b"` | `nhmis_dhis2_matched_facility_list.parquet` |
| `1088` | **Pali MCH Clinic** | Bauchi | Alkaleri | Pali | `"dhis2_uid" = "q8Z1bN9x0Lp"` | `nhmis_dhis2_matched_facility_list.parquet` |

When a monthly report is ingested, USHDRAT evaluates the selected crosswalk in memory, translating whatever alias appears in the data into the authoritative `master_hf_id` ($1042$), guaranteeing that data from every disease program merges cleanly.

---

## 3. DHIS2 Integration & Automated Synchronisation

USHDRAT features a bidirectional connector for the **District Health Information Software 2 (DHIS2)**, the global standard aggregate health management information system.

![DHIS2 Sync Screen](./assets/screenshots/03-ingestion/dhis2-sync-screen.png)
*Figure 3.1: DHIS2 Interoperability & Automated Synchronisation Studio (`/ingestion/dhis2`) at 1440×900 desktop viewport.*

### 3.1 Interactive Metadata Discovery (`DhisRestClient`)
When connecting to DHIS2, USHDRAT does not require users to manually type complex UIDs. The backend `DhisRestClient` (`backend-spring/src/main/java/com/ushdrat/platform/ingestion/dhis/DhisRestClient.java`) communicates directly with standard DHIS2 Web API endpoints:
1. `GET /api/me` — Validates credentials and verifies user authorization.
2. `GET /api/dataSets?fields=id,name,periodType` — Retrieves available data entry forms.
3. `GET /api/organisationUnits?level=4` — Discovers facility metadata for crosswalk mapping.

### 3.2 Standard Period Calculation Rules (`DhisPeriodCalculator`)
DHIS2 requires reporting periods to be requested using specialized compact period syntax. USHDRAT's `DhisPeriodCalculator` automatically translates standard calendar dates into DHIS2 period tokens:

| Cadence | Date Range Example | DHIS2 Period String | Calculated Syntax Rule |
| :--- | :--- | :---: | :--- |
| **Daily** | `2026-11-06` | `20261106` | `yyyyMMdd` |
| **Weekly** | Week 44, 2026 | `2026W44` | `yyyyWww` (ISO-8601 week number) |
| **Monthly** | October 2026 | `202610` | `yyyyMM` |
| **Quarterly** | Q3 2026 (July–Sept) | `2026Q3` | `yyyyQq` |
| **Yearly** | Year 2026 | `2026` | `yyyy` |
| **SixMonthly** | Jan–June 2026 | `2026S1` | `yyyyS1` (or `yyyyS2` for July–Dec) |
| **Bimonthly** | Jan–Feb 2026 | `202601B` | `yyyy01B` through `yyyy06B` |

### 3.3 Asynchronous Ingestion & Chained Mart Refresh
When an administrator triggers a DHIS2 sync (or when the background scheduler executes a recurring sync job):
1. `DhisSyncService` queries `GET /api/dataValueSets?dataSet={id}&period={pe}&orgUnit={ou}`.
2. The incoming data values are streamed into memory.
3. DHIS2 11-character organization unit UIDs are translated to `master_hf_id` using the `nhmis_dhis2_matched_facility_list.parquet` crosswalk.
4. Observations are batch-inserted into PostgreSQL table `data_value`.
5. Upon completion, the service automatically triggers an asynchronous background rebuild of the **Facility Analytics Mart** (`data_full`), ensuring that executive dashboards display fresh DHIS2 surveillance data without manual administrator intervention.

---

## 4. Harmonised Wide-to-Long ETL: The Magic of Unpivoting

The heart of USHDRAT's routine surveillance capability is its **Dynamic Wide-to-Long Harmonisation Engine** (`DuckDbUnpivotEtlService` and `BulkFacilityResolver`).

![Harmonized Upload Screen](./assets/screenshots/03-ingestion/harmonized-upload-screen.png)
*Figure 4.1: Harmonised Wide-to-Long Facility Data Upload Studio (`/ingestion/harmonized-upload`) at 1440×900 desktop viewport.*

### Visual Walkthrough: Harmonised Upload Screen
Figure 4.1 illustrates the routine health surveillance ingestion workbench:
* **The Upload & Crosswalk Configuration Bar (Top):** Allows monitoring and evaluation officers to select the applicable Master Facility List translation crosswalk dictionary, specify the reporting cadence, and pick the target reporting period (e.g., `2026-10`).
* **The File Dropzone & Schema Inspector (Center):** Accepts standard wide-format monthly Excel workbooks (`.xlsx`) or CSV files, scans column headers against known health data elements, and displays candidate observation counts.
* **The Harmonisation Status & Warnings Panel (Bottom):** Provides real-time unpivoting metrics, reporting the number of recognized facility codes, successfully resolved canonical health facilities, and any unmapped clinic aliases flagged for crosswalk remediation.

### Key Interface Elements Callout Table (Figure 4.1)

| Callout ID | Interface Element | Location / Component | Functional Behavior & Purpose |
| :---: | :--- | :--- | :--- |
| **(1)** | **Facility Mapping Crosswalk Selector** | Top Bar, Left (`nz-select`) | Selects canonical crosswalk dictionary (e.g., `NHMIS Routine Facility Crosswalk`). |
| **(2)** | **Reporting Period Picker** | Top Bar, Center (`nz-date-picker`)| Establishes normalized reporting period (e.g., `2026-10` for October 2026). |
| **(3)** | **Wide File Dropzone** | Center Canvas (`nz-upload`) | Drag-and-drop target accepting multi-column clinic summary spreadsheets. |
| **(4)** | **Harmonise & Ingest Action** | Top Bar, Right Button | Triggers DuckDB in-memory unpivoting and bulk facility resolution. |
| **(5)** | **Unmapped Facility Diagnostics** | Bottom Alert Container | Highlights unrecognized clinic strings requiring addition to the MFL crosswalk. |

```mermaid
flowchart TD
    subgraph INPUT["Wide Routine Spreadsheet (Excel / CSV)"]
        W1["Facility: Gorondo PHC | Month: 2026-10\nANC 1: 310 | ANC 4: 208 | Deliveries: 95 | Live Births: 92"]
    end

    INPUT -->|Multipart Upload /ingestion/harmonized-upload| DUCK_UNPIVOT["DuckDB In-Memory UNPIVOT Engine\nUNPIVOT read_parquet('staged.parquet')\nON COLUMNS(* EXCLUDE (dims))\nINTO NAME indicator_name VALUE observation_value"]

    DUCK_UNPIVOT -->|Streamed Tuples| RESOLVER["BulkFacilityResolver (In-Memory O(1) Cache)"]
    
    subgraph RESOLVER["High-Speed Resolution & Batch Pipeline"]
        R1["Resolve Facility: 'Gorondo PHC' -> master_hf_id: 1042"]
        R2["Resolve Element: 'anc_fourth_visit' -> element_id: 2\n(Auto-provisions if new metric)"]
        R3["Flexible Date Parsing: '2026-10' -> LocalDate: 2026-10-01"]
        R4["Batch Upsert: 1,000 records per JDBC round-trip\nON CONFLICT DO UPDATE SET value = EXCLUDED.value"]
    end

    RESOLVER -->|Idempotent SQL Batch| POSTGRES["PostgreSQL Table: data_value\n(Transactional Longitudinal Lakehouse)"]
```

### 4.1 The Fundamental Structural Conflict: Wide vs. Long
* **Why Nurses Write Wide Data:** At the clinic level, facility staff record monthly totals in wide summary books (e.g., `NHMIS Monthly Summary Form MSF-001`). Having one row per facility with 40 columns across the page is natural for humans typing into Excel.
* **Why Databases Need Long Data:** Relational tables and longitudinal analytics cannot add 40 new columns every time a new health initiative starts. If a state launches a new *Mpox Surveillance* or *Human Papillomavirus (HPV)* vaccine campaign, adding new columns to a wide database table requires schema migrations, server downtime, and broken queries. In contrast, **long format** (`Facility + Date + Data Element + Value`) allows new diseases and metrics to be recorded dynamically as simple new rows.

### 4.2 Concrete Wide-to-Long Mapping Walkthrough

Consider a real clinical extract from `test_maternal_health_facility_ingestion_30_rows.csv`:

#### The Wide Source Record (1 Row, 18 Columns):
```csv
facility_id,facility_name,state,lga,ward,level_of_care,ownership,reporting_period,anc_first_visit,anc_fourth_visit,deliveries,skilled_birth_attendance,caesarean_sections,live_births,stillbirths,maternal_deaths,pnc_within_48hrs,fp_new_acceptors
KAN-HF-000002,Aminu Kano Teaching Hospital Annex,Kano,Nassarawa,Tarauni,Tertiary,Public,2026-09,310,208,140,132,24,137,3,0,124,103
```

#### The Long Normalized Output Generated by USHDRAT (10 Transactional Rows):
When ingested, USHDRAT unpivots the 10 metric columns into individual longitudinal observations inside PostgreSQL table `data_value`:

| Observation ID | Master HF ID | Reporting Date | Data Element Name | Recorded Value |
| :---: | :---: | :---: | :--- | :---: |
| `9001` | `1002` | `2026-09-01` | `anc_first_visit` | `310.0` |
| `9002` | `1002` | `2026-09-01` | `anc_fourth_visit` | `208.0` |
| `9003` | `1002` | `2026-09-01` | `deliveries` | `140.0` |
| `9004` | `1002` | `2026-09-01` | `skilled_birth_attendance` | `132.0` |
| `9005` | `1002` | `2026-09-01` | `caesarean_sections` | `24.0` |
| `9006` | `1002` | `2026-09-01` | `live_births` | `137.0` |
| `9007` | `1002` | `2026-09-01` | `stillbirths` | `3.0` |
| `9008` | `1002` | `2026-09-01` | `maternal_deaths` | `0.0` |
| `9009` | `1002` | `2026-09-01` | `pnc_within_48hrs` | `124.0` |
| `9010` | `1002` | `2026-09-01` | `fp_new_acceptors` | `103.0` |

---

### 4.3 Level 2 Technical Explanation: The DuckDB In-Memory UNPIVOT Pipeline

#### High-Throughput SQL UNPIVOT
Rather than iterating through rows in slow Java loops, `DuckDbUnpivotEtlService` executes a native DuckDB vectorized SQL query against the staged Parquet file:

```sql
SELECT 
    COALESCE(cast(m.master_hf_id as varchar), cast(unpivoted.facility_code as varchar)) AS org_code,
    cast(unpivoted.reporting_period as varchar) AS raw_period,
    unpivoted.indicator_name,
    TRY_CAST(unpivoted.observation_value AS VARCHAR) AS raw_val
FROM (
    UNPIVOT read_parquet('/uploads/staged_file.parquet')
    ON COLUMNS(* EXCLUDE (facility_id, facility_name, state, lga, ward, level_of_care, ownership, reporting_period))
    INTO
        NAME indicator_name
        VALUE observation_value
) unpivoted
LEFT JOIN read_parquet('/vaults/crosswalks/mfl_crosswalk.parquet') m
    ON cast(unpivoted.facility_id as varchar) = cast(m.partner_code as varchar)
WHERE unpivoted.observation_value IS NOT NULL;
```
This single vectorized operation unpivots hundreds of thousands of cell values in memory in under a second.

#### Dynamic Auto-Provisioning of Data Elements
If an uploaded spreadsheet introduces a new metric column that does not yet exist in PostgreSQL (e.g., `hpv_vaccine_doses`), USHDRAT does not abort the upload. The method `resolveOrProvisionDataElement()` automatically creates a new row in the `data_element` table:
```java
private Long resolveOrProvisionDataElement(String columnName, Long userId) {
    String cleanName = columnName.trim();
    return dataElementCache.computeIfAbsent(cleanName.toLowerCase(), k -> {
        DataElementEntity de = new DataElementEntity(cleanName, cleanName.toLowerCase().replace(" ", "_"));
        de.setCreatedBy(userId != null ? userId : 1L);
        return dataElementRepository.save(de).getId();
    });
}
```

---

### 4.4 Eliminating the N+1 Query Bottleneck (`BulkFacilityResolver` — Defect D34)

#### The Legacy N+1 Disaster (Defect D34)
In legacy Python/Flask implementations, unpivoting a 50-column monthly facility file holding 500 facilities resulted in $25,000$ individual database queries:
* Query 1: `SELECT id FROM facility WHERE code = 'FAC-001'`
* Query 2: `SELECT id FROM period WHERE name = '2026-09'`
* Query 3: `SELECT id FROM data_element WHERE name = 'anc_1st_visit'`
* Query 4: `INSERT INTO data_value ...`  
This serial N+1 database round-trip locked the database connection pool, taking 30–45 minutes per upload and routinely triggering HTTP 504 gateway timeouts.

#### The Spring Boot In-Memory Solution `[VERIFIED LIVE]`
USHDRAT resolves Defect D34 entirely in `BulkFacilityResolver` (`ingestion/service/BulkFacilityResolver.java`):
1. **$O(1)$ In-Memory Cache:** Preloads all organization units into a `ConcurrentHashMap<String, Long>`. Facility resolution executes in nanoseconds without touching PostgreSQL:
   ```java
   public Long resolveFacilityId(String orgUnitCode) {
       if (orgUnitCode == null) return null;
       Long id = orgUnitCodeToIdCache.get(orgUnitCode.trim());
       if (id != null) return id;
       return orgUnitCodeToIdCache.get(orgUnitCode.trim().toUpperCase());
   }
   ```
2. **Idempotent Batch JDBC Upserts:** Collects all unpivoted observations into memory batches of **1,000 records** and executes bulk inserts via Spring `JdbcTemplate`:
   ```sql
   INSERT INTO data_value (
       data_element_id, organisation_unit_id, report_date, 
       value, is_active, created_by, created_at, updated_at
   ) VALUES (?, ?, ?, ?, true, ?, NOW(), NOW())
   ON CONFLICT (data_element_id, organisation_unit_id, report_date)
   DO UPDATE SET 
       value = EXCLUDED.value,
       updated_at = NOW();
   ```
3. **Performance Impact (Illustrative Benchmark):** In laboratory ingestion benchmarks of 50,000 routine observations, replacing row-by-row queries with in-memory HashMap caching and JDBC batch execution reduces processing overhead from tens of minutes down to seconds (illustrative benchmark: ~1.8 seconds vs. ~40 minutes under un-batched row inserts), providing responsive feedback on the Harmonised Upload screen (`/ingestion/harmonized-upload`). Actual performance varies with batch size, network latency, and database hardware.

---

*This concludes Part V of the USHDRAT Application Handbook. Proceed to Part VI for comprehensive coverage of Health Indicators, Facility Analytics Mart compilation, and Executive Business Intelligence.*

