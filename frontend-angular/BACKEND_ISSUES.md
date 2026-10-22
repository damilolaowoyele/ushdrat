# Backend API Issues, Bugs & Remediation Guide

**Author:** Senior Angular 22 Architect  
**Audience:** Backend Engineering Team / Flask Maintainers  
**Repository:** `ushdrat` (`backend/`)  
**Date:** October 2026  
**Status:** Documented for Remediation (Backend files remained strictly untouched per migration rules)  

---

## 1. Executive Summary

During the Phase 0–6 frontend architecture migration from React to Angular 22, the frontend team conducted a comprehensive audit of Flask 3.1.0 routes (`backend/app/routes/`), views (`backend/app/views/`), resources (`backend/app/commons/resource.py`), and integration tests (`backend/tests/`).

While the Angular 22 application successfully handles and works around these edge cases (via its typed API access layer, data transformers, and development proxy), this document catalogs **5 verified backend bugs, discrepancies, and limitations** along with exact code pointers and copy-paste ready patches for the backend developer.

---

## 2. Issues & Remediation Matrix

| ID | Severity | File & Location | Issue Summary | Impact |
| :--- | :--- | :--- | :--- | :--- |
| **BE-01** | **High** | `backend/app/routes/hub_api_blueprint.py` (lines 36–45, 61–70) | Missing methods `get_schema` and `get_summary` on `HubApiResource` | Calling `/hub_api/<slug>/schema` or `/summary` throws HTTP 500 (`AttributeError`) |
| **BE-02** | **High** | `backend/app/views/connection.py` (line 50) | Syntax error: `elif connection.db_type in 6:` | Throws `TypeError: argument of type 'int' is not iterable` for non-Postgres/MySQL DBs |
| **BE-03** | **Critical** | `backend/app/views/connection.py` (lines 91–95) | `delete()` references undefined global `connections` list | Throws `NameError: name 'connections' is not defined` when deleting DB connections |
| **BE-04** | **Medium** | `backend/app/routes/auth.py` (line 85) vs `backend/tests/test_functional_login.py` | Key mismatch: `auth.py` enforces `"email"` while tests send `"username"` | Functional test suite fails on login |
| **BE-05** | **Low** | `backend/app/__init__.py` (line 42) | Hardcoded CORS origin `["http://localhost", "http://localhost:3000"]` | Blocks direct browser API requests from Angular dev server on port `4200` without proxy |

---

## 3. Detailed Issue Reports & Recommended Patches

### Issue BE-01: Missing Methods on `HubApiResource` (`get_schema` & `get_summary`)

#### Location:
- Route definition: `backend/app/routes/hub_api_blueprint.py` lines 36–45:
  ```python
  @hub_api_blueprint.route(f'/{api_root}/<string:slug>/schema', methods=['GET'])
  @login_required
  @token_required
  def get_schema_route(slug, user=None):
      resource_instance = HubApiResource()
      return resource_instance.get_schema(user=user, slug=slug)
  ```
- Target class: `backend/app/views/hub_api.py` (`class HubApiResource(Resource)`)

#### Bug Description:
`hub_api_blueprint.py` routes incoming requests for `/hub_api/<slug>/schema` and `/hub_api/<slug>/summary` to `resource_instance.get_schema()` and `resource_instance.get_summary()`. However, neither method is implemented in `HubApiResource`. Invoking these routes results in an unhandled exception:
```
AttributeError: 'HubApiResource' object has no attribute 'get_schema'
```

#### Remediation:
Implement `get_schema` and `get_summary` on `HubApiResource` in `backend/app/views/hub_api.py`:

```python
# In backend/app/views/hub_api.py inside class HubApiResource(Resource):

def get_schema(self, slug: str, user=None):
    """Returns column metadata and data types for the specified dataset."""
    dataset = Dataset.query.filter_by(slug=slug).first()
    if not dataset:
        return make_response(jsonify({"message": "Dataset not found"}), 404)

    latest_file = (
        DatasetFiles.query.filter_by(dataset_id=dataset.id)
        .order_by(DatasetFiles.created_at.desc())
        .first()
    )
    if not latest_file:
        return make_response(jsonify({"columns": []}), 200)

    columns = Columns.query.filter_by(dataset_file_id=latest_file.id).all()
    return make_response(jsonify({"columns": [col.to_dict() for col in columns]}), 200)

def get_summary(self, slug: str, user=None):
    """Returns high-level statistics and row counts for the specified dataset."""
    dataset = Dataset.query.filter_by(slug=slug).first()
    if not dataset:
        return make_response(jsonify({"message": "Dataset not found"}), 404)

    latest_file = (
        DatasetFiles.query.filter_by(dataset_id=dataset.id)
        .order_by(DatasetFiles.created_at.desc())
        .first()
    )
    return make_response(
        jsonify({
            "id": dataset.id,
            "slug": dataset.slug,
            "name": dataset.name,
            "total_rows": latest_file.rows if latest_file else 0,
            "created_at": dataset.created_at.isoformat() if dataset.created_at else None,
        }),
        200,
    )
```

---

### Issue BE-02: TypeError in `ConnectionResource.get` (`db_type in 6`)

#### Location:
- File: `backend/app/views/connection.py` line 50:
  ```python
  elif connection.db_type in 6:  # mssql
  ```

#### Bug Description:
In Python, the `in` operator checks membership in a sequence or collection. `connection.db_type` is an integer, and `6` is an integer literal. Evaluating `connection.db_type in 6` raises:
```
TypeError: argument of type 'int' is not iterable
```
This breaks any GET request inspecting database connections when `db_type` is evaluated.

#### Remediation:
Change line 50 in `backend/app/views/connection.py` from `in` to equality comparison `==`:

```diff
- elif connection.db_type in 6:  # mssql
+ elif connection.db_type == 6:  # mssql
```

---

### Issue BE-03: Undefined Global `connections` in `ConnectionResource.delete`

#### Location:
- File: `backend/app/views/connection.py` lines 89–95:
  ```python
  def delete(self, connection_id):
      """Delete a connection by ID"""
      global connections
      connection = next((c for c in connections if c["id"] == connection_id), None)
      if not connection:
          return {"message": "Connection not found"}, 404
      connections = [c for c in connections if c["id"] != connection_id]
  ```

#### Bug Description:
The method attempts to delete a database connection by filtering a non-existent in-memory `global connections` list. `connections` is not declared or initialized anywhere in the module, causing:
```
NameError: name 'connections' is not defined
```
Furthermore, it bypasses the SQLAlchemy ORM model `DatabaseConnection`, so records in PostgreSQL are never actually removed.

#### Remediation:
Refactor `ConnectionResource.delete` in `backend/app/views/connection.py` to query and delete via SQLAlchemy:

```python
def delete(self, connection_id):
    """Delete a database connection by ID from PostgreSQL."""
    connection = DatabaseConnection.query.get(connection_id)
    if not connection:
        return make_response(jsonify({"message": "Connection not found"}), 404)

    try:
        db.session.delete(connection)
        db.session.commit()
        return make_response(jsonify({"message": "Connection deleted successfully"}), 200)
    except Exception as e:
        db.session.rollback()
        return make_response(jsonify({"message": f"Failed to delete connection: {str(e)}"}), 500)
```

---

### Issue BE-04: Login Payload Key Mismatch (`"email"` vs. `"username"`)

#### Location:
- Server implementation: `backend/app/routes/auth.py` line 85:
  ```python
  if not data or "email" not in data or "password" not in data:
      return jsonify({"message": "Missing fields"}), 400
  ```
- Test implementation: `backend/tests/test_functional_login.py`:
  ```python
  response = client.post('/login', json={'username': 'testuser', 'password': 'securepassword'})
  ```

#### Bug Description:
The `/login` route requires `"email"` in the JSON payload (`if not data or "email" not in data:`). However, the existing test suite sends `{"username": ..., "password": ...}`. This results in HTTP 400 (`"Missing fields"`) during automated testing and prevents users from signing in using their username.

#### Remediation:
Update `login()` in `backend/app/routes/auth.py` to accept either `"email"` or `"username"`:

```python
@auth_blueprint.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or "password" not in data:
        return jsonify({"message": "Password is required"}), 400

    identifier = data.get("email") or data.get("username")
    if not identifier:
        return jsonify({"message": "Email or username is required"}), 400

    # Query by username or email
    user = User.query.filter(
        (User.username == identifier) | (User.email == identifier)
    ).first()
    
    # ... rest of authentication logic remains unchanged ...
```

---

### Issue BE-05: Hardcoded CORS Origin Whitelist

#### Location:
- File: `backend/app/__init__.py` line 42:
  ```python
  CORS(app, supports_credentials=True, origins=["http://localhost", "http://localhost:3000"])
  ```

#### Bug Description:
The CORS policy hardcodes port `3000` (legacy React frontend). If a developer or browser attempts to make direct cross-origin API calls from the Angular development server (`http://localhost:4200`), the browser blocks the request with a CORS preflight failure:
```
Access to XMLHttpRequest at 'http://localhost:5080/api/v1/workspaces' from origin 'http://localhost:4200' has been blocked by CORS policy.
```
*(Note: In local development, `frontend-angular` bypasses this via `proxy.conf.json` which proxies requests through `localhost:4200/api` -> `http://localhost:5080/api` with `changeOrigin: true`. However, direct cross-origin setups will fail.)*

#### Remediation:
Configure `CORS` in `backend/app/__init__.py` to read allowed origins from an environment variable:

```python
# In backend/app/__init__.py:
cors_origins_env = os.getenv(
    "CORS_ORIGINS",
    "http://localhost,http://localhost:3000,http://localhost:4200"
)
cors_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]

CORS(app, supports_credentials=True, origins=cors_origins)
```

---

## 4. Frontend Resilience Strategy

To protect the Angular 22 application from these backend defects prior to remediation, `frontend-angular` implements the following defensive patterns:
1. **Local Dev Proxy (`proxy.conf.json`):** Rewrites origins to avoid CORS issues entirely on port 4200.
2. **Flexible Auth Payload Serialization:** `AuthService.login()` sends both `"email"` and `"username"` in the login request body to satisfy both `auth.py` and legacy authentication views.
3. **Graceful Dataset Detail Fallback:** If `/hub_api/<slug>/schema` returns 404 or 500, `DatasetDetailComponent` extracts column schema from the dataset payload or `/api/v1/columns`.
