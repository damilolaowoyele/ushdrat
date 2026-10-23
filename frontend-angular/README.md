# USHDRAT — Angular 22 Modern Analytics & Data Platform

Modern, enterprise-grade Angular 22 architecture for the USHDRAT Health Data Harmonization, Analytics, Chart Studio, and Scheduler Platform. Replaces the legacy React frontend with a high-performance, signal-driven client built on Tailwind CSS 4, NG-ZORRO, and Apache ECharts.

---

## 1. Architecture Overview

This application adheres strictly to modern Angular 22 architecture standards (documented in `ARCHITECTURE_CONVENTIONS.md`):

- **Modern Angular Defaults:**
  - Components, directives, and pipes are standalone by default (omits redundant `standalone: true`).
  - Native control flow syntax (`@if`, `@for`, `@switch`) is used universally across all templates (no legacy `*ngIf`, `*ngFor`, or `CommonModule`).
  - Clean Functional Dependency Injection using `inject()` exclusively (zero constructor injection).
  - Explicit reactive forms with typed `FormControl` / `FormGroup` (zero `FormsModule` or `[(ngModel)]`).
- **Reactive State with Signals & Resources:**
  - UI state and derived computation managed with `signal()`, `computed()`, and `effect()`.
  - HTTP resource streaming via `httpResource()` and `rxResource()`.
- **Design System & Visual Aesthetics (Obsidian & Alabaster Daylight Workbench):**
  - **Tailwind CSS 4.3.3 & CSS Cascade Architecture:** Built on deterministic CSS `@layer` ordering (`@layer theme, base, ng-zorro, components, utilities`) to ensure predictable specificity and eliminate specificity conflicts.
  - **Indigo-Slate Design Token System:** Clean, high-density, accessible light workbench palette featuring crisp Alabaster surfaces (`#ffffff`, `#f8fafc`, `#f1f5f9`), Obsidian borders and typography (`#0f172a`, `#334155`), and refined Indigo accents (`#4f46e5`, `#4338ca`).
  - **NG-ZORRO (`ng-zorro-antd` 22.1.2):** Enterprise tables, modals, drawers, trees, and inputs harmonized with workbench tokens (`.wb-page`, `.wb-page-header`, `.wb-panel`, `.wb-toolbar`, `.wb-table`, `.wb-btn-primary`, `.wb-btn-secondary`, `.wb-input`, `.wb-label`).
  - **Apache ECharts (`echarts` + `ngx-echarts`):** High-density canvas rendering with coordinated Indigo-Slate categorical palettes for multi-series bar, line, area gradient, stacked, pie, and scatter analytics.
- **Dedicated Folder Architecture (1 Artifact = 1 Folder):**
  Every component, service, guard, and utility lives in its own dedicated directory containing:
  - `<artifact-name>.component.ts` (TypeScript class logic & DI)
  - `<artifact-name>.component.html` (External template with native control flow)
  - `<artifact-name>.component.css` (External style rules)
  - `<artifact-name>.component.spec.ts` (Vitest unit and integration specs)

### Directory Structure
```
frontend-angular/
├── docs/                               # Architecture audits & verification reports
│   └── BASELINE_AUDIT.md               # Phase 0 Baseline Technical Audit
├── dist/                               # Production build output
├── src/
│   ├── app/
│   │   ├── core/                       # Core singletons, auth, and API layer
│   │   │   ├── api/                    # Typed domain models & formData utils
│   │   │   ├── auth/                   # AuthService, authGuard, authInterceptor
│   │   │   └── services/               # Strongly-typed API services (Analytics, DHIS, Dataset, etc.)
│   │   ├── shared/                     # Reusable utilities & shared UI components
│   │   │   ├── echarts-mapper/         # Apache ECharts pure data transformation utility
│   │   │   └── echarts-card/           # Reusable ECharts card with fullscreen & PNG export
│   │   ├── layout/                     # Application & authentication shell wrappers
│   │   │   ├── app-shell/              # Authenticated layout (Header, Sidebar, Navigation)
│   │   │   └── auth-shell/             # Public layout for login/register/recovery
│   │   ├── features/                   # Lazy-loaded feature domains
│   │   │   ├── workspace/              # Real-time workspace stats & summaries
│   │   │   ├── datasets/               # Dataset catalog & Parquet explorer
│   │   │   ├── ingestion/              # Ingestion studio (Files, DB, DHIS2, Mapping)
│   │   │   ├── analytics/              # Chart Studio, Dashboards, Indicators, Facility Mart
│   │   │   ├── operations/             # APScheduler monitor, Teams, Profile & Tokens
│   │   │   └── auth/                   # Login, Register, Forgot & Reset Password
│   │   ├── app.routes.ts               # Lazy-loaded route table
│   │   └── app.config.ts               # App providers, HTTP interceptor, ECharts & Icons
│   ├── index.html
│   ├── main.ts
│   └── styles.css                      # Tailwind CSS 4, @layer cascade & Daylight Workbench design tokens
├── proxy.conf.json                     # Local dev proxy configuration to Flask port 5080
├── package.json
└── README.md
```

---

## 2. Prerequisites

Ensure your development environment meets the following minimum requirements:

- **Node.js:** `v20.x` or `v24.x` (Verified with Node.js `v24.21.0`)
- **npm:** `v10.x` or `v12.x` (Verified with npm `12.2.0`)
- **Docker Desktop:** Required for running the PostgreSQL, Redis, and Flask backend containers.

---

## 3. Starting the Backend Services

The backend infrastructure is containerized via Docker and runs independently on host port `5080`.

### 3.1 Start Backend & Database Containers
From the root of the repository:

```bash
# Start PostgreSQL, Redis, and the Flask Backend API in the background
docker compose up -d db redis repository_backend
```

*(Note: If you also wish to spin up the legacy React frontend container on port `3000`, run `docker compose up --build`).*

### 3.2 Default Demo Credentials
When prompted to sign in on the Angular frontend:
- **Email / Username:** `admin@repository.com` (or `admin@health.gov.ng`)
- **Password:** `securepassword`

---

## 4. Running the Angular 22 Frontend Locally

### 4.1 Installation
Navigate into the `frontend-angular` directory and install project dependencies:

```bash
cd frontend-angular
npm install
```

### 4.2 Start Development Server with Proxy
Run the local development server:

```bash
npm start
```
*(This executes `ng serve --proxy-config proxy.conf.json`).*

Open your browser and navigate to:
**`http://localhost:4200`**

---

## 5. How the Local Dev Proxy Works & Troubleshooting

### 5.1 Proxy Configuration (`proxy.conf.json`)
The Angular CLI dev server proxies all backend communication directly to Flask (`http://localhost:5080`):

```json
{
  "/api": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  },
  "/hub_api": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/login": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/signUp": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/logout": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/update-profile": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/change-password": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/reset-password": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/charts": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  },
  "/dashboards": {
    "target": "http://localhost:5080",
    "secure": false,
    "changeOrigin": true
  }
}
```

### Why `changeOrigin: true` Matters
Flask's CORS policy in `backend/app/__init__.py` hardcodes `["http://localhost", "http://localhost:3000"]`. Setting `changeOrigin: true` rewrites the request origin header so that Flask perceives the call as local to host port `5080`, preserving session cookies (`withCredentials: true`) and passing bearer token checks transparently without CORS preflight rejections.

### 5.2 Troubleshooting Common Issues

| Symptom | Probable Cause | Resolution |
| :--- | :--- | :--- |
| **`ECONNREFUSED 127.0.0.1:5080` in console** | Flask backend container is not running | Run `docker compose up -d repository_backend` from repo root. |
| **HTTP 403 Forbidden on `/hub_api/`** | Missing Bearer token or invalid token | Sign out and sign back in to generate a fresh 30-day token. |
| **HTTP 401 Unauthorized on profile actions** | Flask session cookie expired | Re-authenticate at `/auth/login`. |
| **Styles not reloading** | Tailwind CSS 4 build cache | Stop dev server, run `npm start` again. |

---

## 6. Build & Test Commands

### 6.1 Run Unit & Integration Tests
Execute all unit tests using Vitest in non-interactive CI mode:

```bash
npm test
# or
npx ng test --watch=false
```
*Current test suite: **34 test files, 177 tests passing, 0 errors.***

### 6.2 Production Compilation
Compile the optimized production bundle:

```bash
npm run build
```
Artifacts are generated in `frontend-angular/dist/frontend-angular/browser/` with tree-shaking and route chunking.

---

## 7. Optional Production / Docker Integration Proposal

*(Note: In accordance with migration safety rules, the root `docker-compose.yaml` remains untouched. The following copy-ready configuration is provided for future deployment when authorized by the engineering team.)*

### 7.1 Production `Dockerfile` (Place in `frontend-angular/Dockerfile`)
```dockerfile
# Stage 1: Build Angular production bundle
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration=production

# Stage 2: Serve via Nginx
FROM nginx:alpine
COPY --from=builder /app/dist/frontend-angular/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 7.2 Production `nginx.conf` (Place in `frontend-angular/nginx.conf`)
```nginx
server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    # Single Page Application routing fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Reverse proxy API endpoints to backend
    location ~ ^/(api|hub_api|login|signUp|logout|update-profile|change-password|reset-password|charts|dashboards) {
        proxy_pass http://repository_backend:5080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 7.3 Integration into `docker-compose.yaml` (Future Reference)
```yaml
  # Replace or run alongside the legacy React 'frontend' service:
  frontend-angular:
    build:
      context: ./frontend-angular
      dockerfile: Dockerfile
    ports:
      - "4200:80"
    depends_on:
      - repository_backend
    networks:
      - my_network
```

---

## 8. Migration Audit & Issue Documentation
- **Feature Parity Matrix:** [`PARITY_VERIFICATION.md`](PARITY_VERIFICATION.md)
- **Backend Issue & Remediation Guide:** [`BACKEND_ISSUES.md`](BACKEND_ISSUES.md)
- **Phase 0 Baseline Discovery:** [`docs/BASELINE_AUDIT.md`](docs/BASELINE_AUDIT.md)
