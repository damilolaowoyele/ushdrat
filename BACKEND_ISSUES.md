# Backend Defect Catalog & Remediation Architecture

**Author:** Senior Full-Stack Engineering (Pair Programming Team)  
**Audience:** Backend Engineering Team / Flask Maintainers  
**Target Repository:** `ushdrat` (`backend/`)  
**Document Status:** Actionable Technical Handoff (**Backend source code remains strictly untouched; all findings validated against active runtime implementation and codebase**)  
**Last Updated:** October 2026  

---

## 1. Executive Summary

During the storage persistence implementation, live incident remediation, and end-to-end testing of the `ushdrat` system, multiple defects were confirmed across the backend application (`Flask 3.1.0` / `SQLAlchemy` / `DuckDB`).

The root cause of the recent dataset viewing outage was the lack of persistent Docker volume mounts for backend storage paths (`/app/app/vaults` and `/app/app/uploads`), resulting in missing Parquet artifacts when the backend container was recreated. While the infrastructure fix has now been implemented in `docker-compose.yaml` (mounting persistent named volumes `parquet_vaults` and `backend_uploads`), the backend codebase contains unsafe assumptions regarding artifact presence, authorization types, metadata extraction, and error formatting that require direct remediation by the backend maintainer.

This document catalogs these verified defects, categorizes their severity, details supporting runtime evidence, and provides actionable code patches.

---

## 2. Issue Priority & Remediation Matrix

| ID | Priority | Affected File & Component | Defect Summary | Blocker Status |
| :--- | :--- | :--- | :--- | :--- |
| **ISSUE-01** | **P1 (Critical)** | `backend/app/views/hub_api.py`<br>`HubApiResource.get_dataset()` | `NoneType.to_dict()` crash on missing or unreadable Parquet file | Critical runtime stability defect |
| **ISSUE-02** | **P1 (Critical)** | `backend/app/commons/route.py`<br>`backend/app/models/dataset.py` | Private dataset auth type mismatch (`user` integer vs `user.id` attribute) | Blocks private dataset access |
| **ISSUE-03** | **P2 (High)** | `backend/app/utils/dataset_utils.py`<br>Schema extraction & sampling | Total row-count metadata truncated to `20` due to `nrows=20` sample limit | Data integrity & pagination defect |
| **ISSUE-04** | **P2 (High)** | `backend/app/views/hub_api.py`<br>Application-wide error handling | Uncaught exceptions leaking Werkzeug HTML 500 error pages | Observability & security defect |
| **ISSUE-05** | **P2 (High)** | `backend/app/routes/hub_api_blueprint.py`<br>`get_data_single(slug)` | Missing `@token_required` decorator on `GET /hub_api/<slug>` | Blocks Bearer token access |
| **ISSUE-06** | **P2 (High)** | `backend/app/routes/hub_api_blueprint.py`<br>`backend/app/views/hub_api.py` | Missing methods `get_schema` and `get_summary` on `HubApiResource` | Endpoint crash on schema/summary |
| **ISSUE-07** | **P2 (High)** | `backend/app/views/connection.py`<br>`ConnectionResource.get()` | Syntax error: `elif connection.db_type in 6:` | Endpoint crash on MSSQL connection |
| **ISSUE-08** | **P1 (Critical)** | `backend/app/views/connection.py`<br>`ConnectionResource.delete()` | References non-existent `global connections` list | Endpoint crash on connection delete |

---

## 3. Comprehensive Defect Analysis & Recommended Fixes

### Issue 1: Unsafe Handling of Missing or Unreadable Parquet Artifacts

- **Priority:** P1 (Critical)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/views/hub_api.py`, lines 88–100 (`HubApiResource.get_dataset()`)
- **Blocker Status:** Critical follow-up for backend resilience

#### Demonstrated Symptom & Evidence:
In `HubApiResource.get_dataset()`:
```python
if file:
    query = f"SELECT * FROM read_parquet('{Config.PARQUET_PATH}{file.file_path}') LIMIT 10"
    df = query_data(query)
    if hasattr(df, "to_dicts"):
        result['preview'] = df.to_dicts()
    else:
        result['preview'] = df.to_dict(orient="records")
```
When `query_data(query)` fails (e.g., the Parquet file does not exist on disk, is corrupt, or has unreadable row groups), `query_data()` logs an error and returns `None`.
Subsequently, `hasattr(None, "to_dicts")` returns `False`.
Execution then reaches `df.to_dict(orient="records")`, which raises:
```
AttributeError: 'NoneType' object has no attribute 'to_dict'
```
Because this call is not wrapped in a `try...except` block, Flask propagates the unhandled exception and Werkzeug renders an HTTP 500 HTML response. The frontend receives HTML rather than structured JSON, causing the UI to display a failure message.

#### Impact:
Any missing or corrupt Parquet artifact crashes the dataset detail endpoint completely, preventing users from seeing dataset metadata, ownership, tags, categories, and version history—even when the database metadata is fully intact.

#### Recommended Remediation:
1. Validate that `df is not None` before attempting conversion.
2. Distinguish between a **genuinely empty dataset** (`len(df) == 0`) and a **missing/unreadable artifact** (`df is None`).
3. Return an informative warning flag or empty preview while preserving the dataset metadata response, or return a structured JSON error response:

```python
# Recommended fix in backend/app/views/hub_api.py:
if file:
    query = f"SELECT * FROM read_parquet('{Config.PARQUET_PATH}{file.file_path}') LIMIT 10"
    try:
        df = query_data(query)
    except Exception as e:
        logger.error(f"Error querying parquet artifact {file.file_path}: {e}")
        df = None

    if df is not None:
        if hasattr(df, "to_dicts"):
            result['preview'] = df.to_dicts()
        else:
            result['preview'] = df.to_dict(orient="records")
        result['artifact_status'] = 'available'
    else:
        result['preview'] = []
        result['artifact_status'] = 'missing_or_unreadable'
else:
    result['preview'] = []
    result['artifact_status'] = 'no_files'
```

#### Testing Recommendation:
Add a test in `backend/tests/` that creates a mock `DatasetFiles` database record pointing to a non-existent file (`/vaults/default/non_existent.parquet`) and asserts that `GET /hub_api/<slug>` returns HTTP 200 with `preview: []` and `artifact_status: 'missing_or_unreadable'`, without throwing an unhandled `AttributeError`.

---

### Issue 2: Private-Dataset Authorization Type Mismatch

- **Priority:** P1 (Critical)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/commons/route.py` line 22 and `backend/app/models/dataset.py` line 75
- **Blocker Status:** Critical defect preventing private dataset access

#### Demonstrated Symptom & Evidence:
1. `backend/app/commons/route.py` defines the `@token_required` decorator:
   ```python
   def token_required(f):
       @wraps(f)
       def decorated(*args, **kwargs):
           # ... token validation ...
           user = UserTokens.query.filter_by(token=token).first()
           kwargs['user'] = user.user_id   # <-- INJECTS INTEGER user_id
           return f(*args, **kwargs)
   ```
2. In `backend/app/views/hub_api.py` (`get_data()`), the handler checks access:
   ```python
   if not dataset.has_access(user):
       return make_response(jsonify({"message": "Access denied"}), 403)
   ```
3. In `backend/app/models/dataset.py`:
   ```python
   def has_access(self, user):
       if self.is_public:
           return True
       return self.user_id == user.id     # <-- EXPECTS user OBJECT WITH .id ATTRIBUTE
   ```
When a user accesses any private dataset (`is_public = False`), `@token_required` injects `kwargs['user'] = 1` (integer). `has_access(1)` attempts to evaluate `1.id`, causing:
```
AttributeError: 'int' object has no attribute 'id'
```
This triggers an HTTP 500 error for every private dataset request made by an authenticated user.

#### Impact:
No private dataset can currently be viewed or queried, even by its rightful creator/owner.

#### Recommended Remediation:
Normalize `user` in `has_access` so it safely handles both integer user IDs and `User` model instances:

```python
# Recommended fix in backend/app/models/dataset.py:
def has_access(self, user):
    if self.is_public:
        return True
    if user is None:
        return False
    user_id = user.id if hasattr(user, 'id') else user
    return self.user_id == user_id
```

Alternatively, modify `backend/app/commons/route.py` to inject the actual `User` instance (`User.query.get(user.user_id)`) rather than the raw integer `user.user_id`.

#### Testing Recommendation:
Add unit tests for `dataset.has_access(user)` passing both `user = 1` (int) and `user = User(id=1)`. Verify that private datasets return `True` for the owning user ID and `False` for differing IDs without raising `AttributeError`.

---

### Issue 3: Inaccurate Dataset Row-Count Metadata

- **Priority:** P2 (High)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/utils/dataset_utils.py`, line 119
- **Blocker Status:** Data accuracy & pagination discrepancy

#### Demonstrated Symptom & Evidence:
During file staging in `backend/app/utils/dataset_utils.py`, schema inference reads a sample using `nrows=20`:
```python
sample_df = pd.read_csv(filepath, nrows=20)
# ...
rows = len(sample_df)
```
The variable `rows` (which is capped at 20) is then saved into `dataset_files.rows` in the database.
When the frontend queries `POST /hub_api/<slug>/data`, the backend calculates `total_records = file.rows` (or returns 20).
For any dataset with 30, 1,000, or 100,000 records, the API reports `total_records: 20`.

#### Impact:
- Dataset catalog cards and detail headers report an incorrect row count (20).
- Frontend pagination controls calculate total pages based on 20 instead of the actual record count, truncating visible pages in the UI.

#### Recommended Remediation:
Separate schema inference sampling from total record counting:

```python
# In backend/app/utils/dataset_utils.py during file conversion / staging:
# Sample for schema inference:
sample_df = pd.read_csv(filepath, nrows=20)

# Calculate actual row count efficiently without loading the entire CSV into memory:
with open(filepath, 'rb') as f:
    total_rows = sum(1 for _ in f) - 1  # Subtract header row

# Or if converted to Parquet:
import pyarrow.parquet as pq
total_rows = pq.read_metadata(parquet_path).num_rows
```

#### Testing Recommendation:
Test file staging with a CSV containing 50+ rows. Verify that `dataset_files.rows` accurately reflects 50+ rather than 20.

---

### Issue 4: API Error Handling and Observability for Storage Artifacts

- **Priority:** P2 (High)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/views/hub_api.py` and global Flask error handlers
- **Blocker Status:** Follow-up for production monitoring and resilience

#### Demonstrated Symptom & Evidence:
When an unexpected exception occurs (e.g. Parquet file I/O error, missing column, DuckDB syntax error, or type mismatch), the Flask app allows the exception to bubble up to Werkzeug's default handler. This returns an HTML response (`<!doctype html>...`) with status 500.
REST API clients and Angular interceptors expecting `application/json` receive an HTML body, leading to parsing errors or generic fallback messages.

#### Impact:
- Leakage of internal server implementation details in debug mode.
- Inability of API clients to inspect machine-readable error codes.
- Absence of structured logging with correlation IDs makes distributed tracing difficult.

#### Recommended Remediation:
1. Register custom application-level error handlers for `400`, `401`, `403`, `404`, and `500` returning structured JSON:
   ```python
   @app.errorhandler(500)
   def internal_server_error(e):
       logger.error(f"Internal server error: {e}", exc_info=True)
       return jsonify({
           "error": "InternalServerError",
           "message": "An unexpected error occurred while processing your request. Please try again later.",
           "status": 500
       }), 500
   ```
2. In `HubApiResource`, wrap file operations in structured error handling returning meaningful JSON errors when an artifact is unreadable or corrupt.

---

### Issue 5: Missing `@token_required` and Session-Only Auth on `GET /hub_api/<slug>`

- **Priority:** P2 (High)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/routes/hub_api_blueprint.py`, lines 14–22
- **Blocker Status:** Blocks token-authenticated access to private datasets

#### Demonstrated Symptom & Evidence:
In `backend/app/routes/hub_api_blueprint.py`:
```python
@hub_api_blueprint.route('/hub_api/<string:slug>', methods=['GET'])
# @login_required  <-- Commented out
def get_data_single(slug):
    resource_instance = HubApiResource()
    return resource_instance.get_dataset(slug)
```
In `backend/app/views/hub_api.py`:
```python
if dataset.is_public is False:
    if not current_user.is_authenticated:
        return make_response(jsonify({"message": "Access denied"}), 403)
    elif dataset.user_id != current_user.id:
        return make_response(jsonify({"message": "Access denied"}), 403)
```
Because `get_data_single` is not decorated with `@token_required`, it never validates the `Authorization: Bearer <token>` header. If a user accesses a private dataset via the API or frontend client without a Flask session cookie, `current_user.is_authenticated` is `False`. The server immediately returns `403 Access denied`, even if a valid bearer token is sent.

#### Impact:
Token-based API clients and single-page applications cannot load private dataset details via `GET /hub_api/<slug>`.

#### Recommended Remediation:
Add `@token_required` to `GET /hub_api/<slug>` and pass the authenticated `user` to `HubApiResource.get_dataset(slug, user=user)`. Update the access check to verify token-authenticated users as well as session users:

```python
# In backend/app/routes/hub_api_blueprint.py:
@hub_api_blueprint.route('/hub_api/<string:slug>', methods=['GET'])
@token_required
def get_data_single(slug, user=None):
    resource_instance = HubApiResource()
    return resource_instance.get_dataset(slug, user=user)
```

---

### Issue 6: Missing Methods `get_schema` and `get_summary` on `HubApiResource`

- **Priority:** P2 (High)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/routes/hub_api_blueprint.py` lines 36–45, 61–70 and `backend/app/views/hub_api.py`

#### Demonstrated Symptom & Evidence:
Routes `/hub_api/<slug>/schema` and `/hub_api/<slug>/summary` call `resource_instance.get_schema()` and `resource_instance.get_summary()`. Neither method exists on `HubApiResource`, throwing `AttributeError`.

#### Recommended Remediation:
Implement both methods on `HubApiResource` to return column schema and high-level dataset summary metrics.

---

### Issue 7: TypeError in `ConnectionResource.get` (`db_type in 6`)

- **Priority:** P2 (High)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/views/connection.py`, line 50

#### Demonstrated Symptom & Evidence:
```python
elif connection.db_type in 6:  # mssql
```
Evaluating `connection.db_type in 6` raises `TypeError: argument of type 'int' is not iterable`.

#### Recommended Remediation:
Change line 50 to equality comparison: `elif connection.db_type == 6:`.

---

### Issue 8: Undefined Global `connections` in `ConnectionResource.delete`

- **Priority:** P1 (Critical)
- **Status:** Documented recommendation (No backend code modified)
- **Location:** `backend/app/views/connection.py`, lines 89–95

#### Demonstrated Symptom & Evidence:
`ConnectionResource.delete` attempts to filter a non-existent `global connections` list:
```python
global connections
connection = next((c for c in connections if c["id"] == connection_id), None)
```
Raises `NameError: name 'connections' is not defined` and fails to delete from the database.

#### Recommended Remediation:
Query and delete the `DatabaseConnection` model instance via `db.session.delete(connection)` and commit.

---

## 4. Frontend Resilience and Workarounds in `frontend-angular/`

To prevent frontend crashes before these backend fixes are merged, the Angular frontend implements the following defensive behaviors:
1. **Sanitized Error Messaging:** `formatHttpError()` intercepts HTTP 401, 403, 404, 5xx, and network errors (status 0), ensuring that raw server HTML tracebacks are never shown to users.
2. **Dynamic Pagination Derivation:** The Parquet grid computes row counts as `Math.max(res.total_records, res.rows, rows.length)` to prevent UI pagination truncation when the backend incorrectly reports 20 rows.
3. **Session + Bearer Token Dual Auth:** Angular's `AuthInterceptor` attaches `Authorization: Bearer <token>` while sending credentials (`withCredentials: true`), accommodating both session-only routes and token-only routes.
4. **Development Proxy:** Angular CLI's `proxy.conf.json` forwards requests to `http://localhost:5080`, bypassing CORS origin restrictions during development.
