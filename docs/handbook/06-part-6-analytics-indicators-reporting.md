# Part VI: Analytics, Indicators and Reporting

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Health Indicator Formulas, The Facility Analytics Mart, AST Chart Compilation, and Composable Dashboards*

---

## 1. Understanding the Analytical Stack

In health informatics, raw numbers rarely tell the whole story. A rural health facility reporting "450 antenatal care visits" may represent an outstanding clinical outreach success in a small community—or an alarming drop in coverage in a densely populated urban district. To transform disconnected monthly tallies into actionable health intelligence, USHDRAT provides a unified, end-to-end analytical pipeline.

```mermaid
flowchart TD
    subgraph INGESTION["1. Tabular & Routine Ingestion"]
        DS_PARQUET["Ingested Datasets\n(/vaults/default/{slug}.parquet)"]
        ROUTINE_OBS["Routine Facility Observations\n(PostgreSQL data_value table)"]
    end

    subgraph COMPUTATION["2. Health Indicators & Mart Compilation"]
        IND_COMPILER["Indicator Formula Compiler\n(Tokenized AST -> SQL / KaTeX)"]
        MART_ENGINE["Facility Analytics Mart Engine\n(6-Stage DuckDB PIVOT Pipeline)"]
        DATA_FULL["Consolidated Facility Mart\n(/vaults/default/data_full.parquet)"]
    end

    subgraph QUERY["3. Dynamic AST Query Layer"]
        AST_BUILDER["jOOQ Chart AST Query Builder\n(Dynamic SQL on Parquet via DuckDB)"]
        DUCK_EXEC["Embedded DuckDB Engine\n(Vectorized Columnar Execution)"]
    end

    subgraph PRESENTATION["4. Visual Analytics & Reporting"]
        CHART_STUDIO["Interactive Chart Studio\n(Apache ECharts Visualization)"]
        DASHBOARDS["Composable Dashboards\n(12-Column Responsive Grid + Global Filters)"]
    end

    ROUTINE_OBS --> MART_ENGINE
    IND_COMPILER --> MART_ENGINE
    MART_ENGINE --> DATA_FULL
    
    DS_PARQUET --> AST_BUILDER
    DATA_FULL --> AST_BUILDER
    AST_BUILDER --> DUCK_EXEC
    DUCK_EXEC --> CHART_STUDIO
    CHART_STUDIO --> DASHBOARDS
```

### The Separation of Storage, Compute, and Presentation
USHDRAT's analytics architecture enforces a strict decoupling across three essential layers:
1. **Columnar Vault Storage:** Master health data files are stored as immutable, Zstandard-compressed **Apache Parquet** files on disk (`/vaults/default/*.parquet`). This format eliminates the need for expensive multi-terabyte transactional database instances, providing extreme compression ratios and microsecond partition scanning.
2. **In-Memory Vectorized Compute:** When a user interacts with a chart, filters a dashboard, or refreshes an indicator, USHDRAT does not burden the PostgreSQL transactional database. Instead, it dispatches compiled SQL queries to an embedded **DuckDB OLAP engine**. DuckDB executes columnar vector calculations directly against the Parquet files in memory, delivering sub-second aggregations across millions of facility records.
3. **Reactive Presentation:** The frontend layer, built on **Angular 22** and **Apache ECharts**, translates tabular query result sets into interactive visualizations with responsive tooltips, dynamic drill-downs, and customizable styling.

---

## 2. Health Indicators & Arithmetic Formulas

### Level 1: Functional Explanation (The User's Perspective)

#### What Is a Health Indicator?
A **Health Indicator** is a standardized mathematical formula that converts raw observation counts into comparable rates, ratios, or percentages. Public health managers cannot compare raw numbers between facilities because facility catchment populations differ dramatically. 

Standard health indicators include:
* **Antenatal Care 4th Visit (ANC4) Coverage Rate (%):**
  $$\text{ANC4 Coverage} = \frac{\text{Total 4th Antenatal Care Visits}}{\text{Estimated Pregnant Women in Catchment}} \times 100$$
* **Penta-3 Immunization Coverage Rate (%):**
  $$\text{Penta-3 Coverage} = \frac{\text{Children Receiving 3rd Pentavalent Dose}}{\text{Target Surviving Infants}} \times 100$$
* **Facility Delivery Rate (%):**
  $$\text{Institutional Delivery Rate} = \frac{\text{Deliveries Conducted in Health Facility}}{\text{Total Expected Deliveries}} \times 100$$

#### The Arithmetic Formula Builder
The **Health Indicator Builder** (`/analytics/indicators`) allows monitoring and evaluation (M&E) officers to construct and validate indicator formulas without writing SQL code or programming scripts.

Users construct formulas visually by dragging or clicking tokens from three categories:
1. **Data Elements:** The numerator and denominator counts collected from routine monthly tally sheets (e.g., `elem_101: ANC 1st Visit`, `elem_102: ANC 4th Visit`).
2. **Arithmetic Operators:** Standard mathematical symbols (`+`, `-`, `*`, `/`, `(`, `)`).
3. **Numeric Multipliers / Constants:** Multiplier factors used to scale the result (e.g., `100` for percentages, `1,000` or `100,000` for epidemiological incidence rates).

![Indicator Builder Screen](assets/screenshots/04-analytics/indicators-builder-screen.png)  
*Figure 6.1: The Health Indicator Builder screen showing the formula composition canvas, token selection drawer, and live KaTeX preview.*

#### Visual Walkthrough & Key Controls
| Area / Control | Visual Location | Functional Purpose |
| :--- | :--- | :--- |
| **Active Indicators Directory** | Left Data Table | Lists all registered health indicators, their operational categories (Maternal Health, Child Health, Malaria), and status toggles. |
| **New Indicator Button** | Top Right Header | Opens the formula definition drawer to create a new clinical or epidemiological indicator. |
| **Numerator Token Canvas** | Editor Pane (Top) | Interactive token canvas where users sequence data elements and arithmetic operators for the formula numerator. |
| **Denominator Token Canvas** | Editor Pane (Middle) | Interactive token canvas for the formula denominator, establishing the target population or baseline cohort. |
| **Scaling Multiplier Factor** | Numeric Field | Dropdown / input specifying the scaling multiplier (default is `100.0` for percentage coverage). |
| **Mathematical Preview** | Lower Box | Live rendered KaTeX mathematical expression showing the exact formula before saving. |

---

### Level 2: Behind-the-Scenes Technical Explainer

#### Formula Tokenization & Storage Architecture
In the database, indicator formulas are stored as structured JSON arrays rather than fragile raw SQL strings. This ensures that column renames, schema updates, and dialect changes never break existing indicators.

```json
{
  "name": "ANC 4th Visit Coverage",
  "factor": 100.0,
  "numerator": [
    {"type": "element", "value": "104"},
    {"type": "operator", "value": "+"},
    {"type": "element", "value": "105"}
  ],
  "denominator": [
    {"type": "element", "value": "201"}
  ]
}
```

#### Compilation Engine: `IndicatorFormulaCompiler.java`
The backend service `IndicatorFormulaCompiler` converts these structured JSON tokens into safe, executable SQL expressions for DuckDB:

```
[Tokenized JSON AST] ---> [IndicatorFormulaCompiler] ---> [Safe DuckDB SQL Expression]
                                                     ---> [KaTeX Formula Representation]
```

Key technical responsibilities of the compiler:
1. **Safe SQL Identifiers & Quoting:** Data element IDs are mapped to prefixed columns (e.g., `elem_104`). The compiler automatically encloses element identifiers in escaped double quotes (`"elem_104"`), completely resolving syntax parse errors and SQL injection vulnerabilities (**retiring Defect D41**).
2. **Zero-Division Safeguard (`NULLIF`):** In public health surveillance, health facilities often report zero target population or missing denominator counts during a given reporting period. The compiler wraps denominators in `NULLIF(..., 0.0)` to eliminate `DivisionByZero` runtime exceptions:
   ```sql
   ROUND(CAST(( COALESCE("elem_104", 0.0) + COALESCE("elem_105", 0.0) ) / NULLIF(( COALESCE("elem_201", 0.0) ), 0.0) * 100.0 AS NUMERIC), 2)
   ```
3. **Null Value Coalescing:** Any unpopulated observation column is automatically coerced to `0.0` using `COALESCE("elem_xxx", 0.0)`, guaranteeing that missing data elements do not cause the entire formula expression to evaluate to `NULL`.

---

## 3. The Facility Analytics Mart (`data_full.parquet`)

### Level 1: Functional Explanation (The User's Perspective)

#### What Is the Facility Analytics Mart?
In routine public health reporting, hundreds of primary healthcare centers (PHCs) submit monthly tallies containing dozens of individual health program metrics (maternal health, immunization, family planning, tuberculosis). Querying raw observation rows on demand across years of surveillance data would be sluggish and resource-intensive.

The **Facility Analytics Mart** is a high-performance, consolidated, denormalized columnar table materialised as `data_full.parquet`. It unites:
* **The Complete Administrative Hierarchy:** State $\rightarrow$ Local Government Area (LGA) $\rightarrow$ Ward $\rightarrow$ Health Facility.
* **Facility Metadata:** Facility code, ownership type (Public, Private, Faith-Based), and operational level of care (Primary, Secondary, Tertiary).
* **Reporting Periods:** Standardised temporal periods (Monthly `202610`, Quarterly `2026Q3`, Yearly `2026`).
* **All Pre-Computed Health Indicators:** Computed coverage rates (ANC4 coverage, Penta-3 coverage, Institutional delivery rate) directly available as queryable columns.

The **Facility Mart Explorer** (`/analytics/facility-mart`) enables health directors and analysts to browse the geographic hierarchy and inspect pre-computed facility metrics without running complex database queries.

![Facility Mart Table and Tree](assets/screenshots/04-analytics/facility-mart-table-and-tree.png)  
*Figure 6.2: The Facility Analytics Mart screen displaying the administrative hierarchy tree, LGA summaries, and the consolidated facility table.*

#### Visual Walkthrough & Key Controls
| Area / Control | Visual Location | Functional Purpose |
| :--- | :--- | :--- |
| **Administrative Tree Navigator** | Left Sidebar Pane | Hierarchical tree view showing State $\rightarrow$ LGAs $\rightarrow$ Wards for rapid territorial filtering. |
| **Mart Regeneration Trigger** | Action Bar | Button allowing administrators to trigger the automated 6-stage DuckDB mart compilation on demand. |
| **Consolidated Data Table** | Center Main Grid | High-performance grid rendering pre-aggregated facility rows, reporting months, and calculated indicator values. |
| **Export Parquet / CSV** | Top Action Group | Downloads the currently displayed slice of the facility mart for external epidemiological modeling in R or Python. |

---

### Level 2: Behind-the-Scenes Technical Explainer

#### The 6-Stage DuckDB Compilation Pipeline
The compilation of `data_full.parquet` is orchestrated by `FacilityAnalyticsMartEngine.java`. The engine executes a multi-stage vectorized transformation inside a single DuckDB session to ensure zero data leaks and optimal memory efficiency.

```mermaid
sequenceDiagram
    autonumber
    participant Engine as FacilityAnalyticsMartEngine
    participant PG as PostgreSQL (data_value, org_unit)
    participant Duck as Embedded DuckDB Engine
    participant Disk as Physical Vault (/vaults/default/)

    Engine->>PG: 1. Stream observations & org units to temporary CSV buffers
    Engine->>Duck: 2. Load temporary CSVs via read_csv_auto()
    Engine->>Duck: 3. Dynamic PIVOT observations by reporting period
    Engine->>Duck: 4. Compile & evaluate arithmetic health indicators (Retires D42)
    Engine->>Duck: 5. Inner join with org hierarchy & COPY TO temporary Parquet (ZSTD)
    Engine->>Disk: 6. Atomic move to /vaults/default/data_full.parquet & update catalog
```

#### Pipeline Stages Detailed
1. **Stage 1 & 2: Relational Extraction & Temporary Buffering:**
   Observations from `data_value` (joined with `data_element`) and facility organizational hierarchies from `organisation_unit` are streamed into fast temporary CSV files using `FastCSV`. This isolates the transactional PostgreSQL database from heavy analytical transformations.
2. **Stage 3: Vectorized Dynamic In-Memory PIVOT:**
   DuckDB pivots the long-format observation rows into wide columns dynamically based on `element_col`:
   ```sql
   CREATE OR REPLACE TEMP TABLE mart_data_pivot AS
   PIVOT (
       SELECT 
           organisation_unit_id,
           report_date,
           CASE 
               WHEN period_type_id = 3 THEN strftime(TRY_CAST(report_date AS DATE), '%Y%m')
               WHEN period_type_id = 4 THEN strftime(TRY_CAST(report_date AS DATE), '%Y') || 'Q' || cast(((extract(month from TRY_CAST(report_date AS DATE)) - 1) // 3 + 1) as varchar)
               WHEN period_type_id = 5 THEN strftime(TRY_CAST(report_date AS DATE), '%Y')
               ELSE strftime(TRY_CAST(report_date AS DATE), '%Y-%m-%d')
           END AS period,
           date_trunc('month', TRY_CAST(report_date AS DATE))::DATE AS period_start,
           (date_trunc('month', TRY_CAST(report_date AS DATE)) + INTERVAL 1 MONTH - INTERVAL 1 DAY)::DATE AS period_end,
           element_col,
           TRY_CAST(val AS DOUBLE) AS val
       FROM raw_observations
       WHERE val IS NOT NULL
   )
   ON element_col USING SUM(val)
   GROUP BY organisation_unit_id, report_date, period, period_start, period_end;
   ```
3. **Stage 4: Arithmetic Indicator Evaluation (Retiring Defect D42):**
   In legacy iterations, indicator formulas were flattened into crude SQL aliases that failed whenever nested arithmetic operators were evaluated. In the current engine, active indicators from `IndicatorEntity` are compiled into proper mathematical projections via `IndicatorFormulaCompiler` and joined into `mart_with_indicators`.
4. **Stage 5 & 6: Denormalization and Atomic Vault Materialization:**
   The pivoted indicators are merged with administrative hierarchy metadata (State, LGA, Ward, Facility, Ownership, Level of Care) and exported directly to Parquet with **Zstandard (ZSTD)** compression:
   ```sql
   COPY (
       SELECT 
           ou.state_name,
           ou.lga_name,
           ou.ward_name,
           ou.facility_name,
           ou.facility_code,
           ou.ownership,
           ou.level_of_care,
           ind.period,
           ind.period_start,
           ind.period_end,
           ind.* EXCLUDE (organisation_unit_id, report_date, period, period_start, period_end)
       FROM mart_with_indicators ind
       INNER JOIN raw_org_units ou ON ind.organisation_unit_id = ou.facility_id
   ) TO '/vaults/default/data_full.tmp.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);
   ```
5. **Atomic Promotion & Catalog Synchronization:**
   The temporary file is atomically moved to `/vaults/default/data_full.parquet` via `Files.move(..., ATOMIC_MOVE)`. The exact row count is calculated instantly using Parquet metadata (`parquet_file_metadata`), and the dataset catalog entry for `data_full` is updated in PostgreSQL.

---

## 4. Interactive Chart Studio & Dynamic Querying

### Level 1: Functional Explanation (The User's Perspective)

#### Visual Analysis Without SQL
The **Interactive Chart Studio** (`/analytics/charts/new` and `/analytics/charts/:id`) enables health analysts, epidemiologists, and administrative staff to build professional visual analytics from any catalog dataset or from the consolidated Facility Mart without writing code.

Users configure charts through a visual four-part workflow:
1. **Source Selection:** Choose any published dataset (e.g., `routine_immunization_2026` or the Master `Facility Analytics Mart`).
2. **Chart Type Selection:** Select from 12 specialized chart visualizations:
   * **Bar / Column Chart:** Comparing indicator totals across LGAs or facilities.
   * **Line Chart:** Tracking monthly epidemiological trends and seasonal malaria surges.
   * **Area / Stacked Area:** Monitoring cumulative immunization doses across disease antigens.
   * **Pie / Donut Chart:** Analyzing facility ownership distributions (Public vs. Private).
   * **Scatter Plot:** Identifying correlation between health worker staffing levels and institutional deliveries.
   * **Radar Chart:** Evaluating multi-dimensional facility quality benchmark scores.
   * **Gauge / Metric Card:** Executive KPI dials showing overall state coverage against national targets.
   * **Funnel Chart:** Visualizing patient retention from ANC 1 through delivery and postnatal care.
   * **Treemap & Sunburst:** Exploring geographic drill-downs from State to LGA to Ward.
   * **Heatmap & Boxplot:** Examining spatial and temporal variance in disease outbreaks.
3. **Dimensions & Metrics Definition:**
   * **Dimensions:** Categorical or temporal columns to group data by (e.g., `lga_name`, `period`).
   * **Metrics:** Numeric values to calculate, paired with aggregation functions (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`).
4. **Data Filtering & Limits:** Add dynamic filter conditions (e.g., `state_name = 'Bauchi'`, `ownership = 'Public'`) and row display limits.

![Chart Studio Canvas](assets/screenshots/04-analytics/chart-studio-canvas.png)  
*Figure 6.3: The Interactive Chart Studio showing dataset selection, dimension and metric builders, filter controls, and the live Apache ECharts canvas.*

#### Visual Walkthrough & Key Controls
| Area / Control | Visual Location | Functional Purpose |
| :--- | :--- | :--- |
| **Dataset & Type Bar** | Top Toolbar | Dropdowns to select the data source and pick the visual representation (Bar, Line, Pie, etc.). |
| **Dimension Configuration** | Left Configuration Column | Dropdown to choose grouping columns (e.g., LGA, Ward, Facility, Month). |
| **Metric Builder** | Left Configuration Column | Interface to add numeric indicators, choose aggregation methods (`SUM`, `AVG`), and set series aliases. |
| **Filter Builder** | Left Configuration Column | Conditions pane to restrict data by date ranges, geographic boundaries, or ownership. |
| **Interactive Canvas** | Main Center Viewport | Live, reactive Apache ECharts canvas rendering the chart with instant hover tooltips. |
| **Save Chart Button** | Top Right Header | Persists the chart configuration, dimensions, filters, and thumbnail to the central catalog. |

---

### Level 2: Behind-the-Scenes Technical Explainer

#### Dynamic AST Query Compilation: `JooqChartAstQueryBuilder.java`
When a user updates a dimension, adds a metric, or changes a filter in Chart Studio, the Angular application transmits a declarative `ChartQueryRequest` payload to `/api/v1/chart-queries/execute`:

```json
{
  "parquetFilePath": "/vaults/default/data_full.parquet",
  "dimensions": ["lga_name"],
  "metrics": [
    {"column": "ANC 4th Visit Coverage", "aggregation": "AVG", "alias": "Average ANC4 Coverage"}
  ],
  "filters": [
    {"column": "state_name", "operator": "eq", "value": "Bauchi"}
  ],
  "limit": 50
}
```

The Spring Boot backend uses `JooqChartAstQueryBuilder.java` to construct a typesafe SQL Abstract Syntax Tree (AST) targeted at the DuckDB engine:

```mermaid
flowchart LR
    REQ["ChartQueryRequest\n(Dimensions, Metrics, Filters)"]
    --> AST["JooqChartAstQueryBuilder\n(jOOQ DSL AST Builder)"]
    
    AST -->|Project Dimensions| DIMS["GROUP BY lga_name"]
    AST -->|Project Metrics| METRICS["SELECT AVG(\"ANC 4th Visit Coverage\")"]
    AST -->|Compile Filters| WHERE["WHERE state_name = 'Bauchi'"]
    
    DIMS & METRICS & WHERE --> COMPILED["Compiled DuckDB SQL\nread_parquet('/vaults/default/data_full.parquet')"]
    COMPILED --> DUCK["DuckDbTemplate.query()\n(Sub-second Parquet Scan)"]
    DUCK --> RES["Tabular Result Set\n(Rows & Column Metadata)"]
```

#### Key Query Builder Defect Resolutions
1. **Fallback for Empty Metrics (Retiring Defect D39 & D40):**
   In legacy systems, opening a chart with no metrics selected produced invalid SQL syntax (`SELECT FROM table`), crashing the visualization. `JooqChartAstQueryBuilder` explicitly checks for empty metric arrays and automatically projects `COUNT(*)` as the default metric.
2. **Alias Disambiguation & Quoting (Retiring Defect D45 & D47):**
   When a metric column shared the exact name of a dimension or contained spaces and special characters, legacy SQL engines failed on duplicate column names or ambiguous references. The query builder now assigns explicit, safely quoted aliases (`safeAlias = aggName + "(" + column + ")"`) to guarantee valid SQL output.
3. **Optimized Parquet Path Escaping:**
   Vault paths are safely sanitized and escaped before being injected into `read_parquet(...)`, preventing path manipulation or SQL injection attacks.

#### Tabular-to-ECharts Transformation
The result rows returned by DuckDB are converted by the Angular frontend into reactive Apache ECharts configuration objects. Dimension columns are bound to the chart `xAxis.data` array, while aggregated metric columns populate the `series[].data` vectors.

---

## 5. Composing Dashboards & Executive Reporting

### Level 1: Functional Explanation (The User's Perspective)

#### The Executive Cockpit
Individual charts provide answers to specific questions, but public health leadership requires a consolidated operational overview. **Dashboards** (`/analytics/dashboards` and `/analytics/dashboards/:id`) unite multiple charts into responsive, interactive executive cockpits.

Key operational benefits:
* **Multi-Program Monitoring:** Place maternal health indicators, malaria incident curves, and immunization coverage rates on a single screen.
* **12-Column Responsive Layout:** Arrange charts side-by-side, stretch key trend lines across full rows, and position summary KPI cards at the top.
* **Global Filter Synchronization:** Apply a single date range or LGA filter at the top of the dashboard, and every chart on the screen instantly recalculates its data in unison.
* **Visual Thumbnails:** Dashboard preview cards in the catalog display live visual thumbnails, allowing directors to identify the report they need at a glance.

![Dashboard Grid and Global Filter](assets/screenshots/04-analytics/dashboard-grid-and-global-filter.png)  
*Figure 6.4: The Composable Dashboard screen displaying a multi-chart grid, KPI summary cards, and the global filter bar.*

#### Visual Walkthrough & Key Controls
| Area / Control | Visual Location | Functional Purpose |
| :--- | :--- | :--- |
| **Dashboard Title & Meta** | Top Left Header | Displays the dashboard name, description, and author attribution. |
| **Global Filter Bar** | Top Action Banner | Dynamic filter controls (Date Range, LGA, Facility Type) that cascade across all child charts. |
| **12-Column Grid Canvas** | Main Canvas Area | Responsive grid containing the placed chart widgets, KPI metric tiles, and tabular summaries. |
| **Widget Action Menu** | Chart Card Top-Right | Context menu allowing users to view chart details, edit chart configuration, or remove the widget. |
| **Add Chart Button** | Action Bar | Opens the chart drawer to select and position additional visual charts onto the dashboard grid. |
| **Save / Publish Button** | Top Right Header | Persists the layout coordinates, global filter defaults, and captured thumbnail image. |

---

### Level 2: Behind-the-Scenes Technical Explainer

#### Grid Layout Schema & Coordinate Persistence
Dashboards are stored in the PostgreSQL `dashboard` table via `DashboardEntity.java`. The spatial placement of charts is maintained as a JSON array defining 12-column grid coordinates:

```json
{
  "charts": [
    {
      "chart_id": 14,
      "layout": {"x": 0, "y": 0, "w": 6, "h": 4}
    },
    {
      "chart_id": 18,
      "layout": {"x": 6, "y": 0, "w": 6, "h": 4}
    },
    {
      "chart_id": 22,
      "layout": {"x": 0, "y": 4, "w": 12, "h": 5}
    }
  ]
}
```

#### Dynamic Global Filter Injection
When a user selects a value in the global filter bar (e.g., `lga_name = 'Alkaleri'`), the dashboard controller does not filter pre-rendered images. Instead, it dynamically injects the global filter condition into each child chart's `ChartQueryRequest` before executing queries against DuckDB:

```
[Dashboard Global Filter: lga_name = 'Alkaleri']
                     |
                     +---> [Child Chart 1 AST] ---> Injected WHERE condition ---> DuckDB Execution
                     |
                     +---> [Child Chart 2 AST] ---> Injected WHERE condition ---> DuckDB Execution
                     |
                     +---> [Child Chart 3 AST] ---> Injected WHERE condition ---> DuckDB Execution
```

This guarantees that data is always recalculated at the source with full accuracy, rather than performing superficial client-side table filtering.

#### Thumbnail Preview Architecture (Retiring Defect D14)
In earlier versions, dashboard catalog cards displayed broken image icons because thumbnail uploads failed to stage file paths safely. `DashboardController.java` now supports both pure JSON updates and `multipart/form-data` requests. When a dashboard is saved, the client captures a canvas snapshot and uploads it:
```java
if (file != null && !file.isEmpty()) {
    Path thumbnailPath = fileIngestionService.stageUploadedFile(file);
    entity.setFilePath(thumbnailPath.toString());
}
```
The thumbnail is staged safely in the upload vault, and its path is persisted in `dashboard.file_path`, ensuring reliable visual previews across the entire system.

