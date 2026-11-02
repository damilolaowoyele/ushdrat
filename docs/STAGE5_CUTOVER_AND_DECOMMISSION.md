# USHDRAT Re-Architecture: Stage 5 Operational Cutover Runbook & Legacy Decommission Governance

> **Document Status:** Authoritative Operational Specification (Phase 5 / Task 5.1 Sign-Off)  
> **System:** Universal State Health Data Repository & Analytics Tool (USHDRAT)  
> **Target Platform:** Spring Boot 3.4.2 & Angular 22.2.3  
> **Cutover Window:** Maintenance Window / Zero-Downtime Blue-Green Deployment  
> **Recovery Time Objective (RTO):** $< 2$ minutes (via Reverse Proxy / Traefik Toggle)  
> **Recovery Point Objective (RPO):** $0$ seconds (Synchronous PostgreSQL & Shared Vaults)

---

## 1. Pre-Cutover Readiness Checklist

Before initiating the production cutover from the legacy Flask + React stack to the modernized Spring Boot 3.4.2 + Angular 22 stack, the operational team must verify each pre-flight condition:

| ID | Operational Gate | Verification Command / Target | Pass Criteria | Status |
| :---: | :--- | :--- | :--- | :---: |
| **G-01** | Database Schema Readiness | `V1`–`V4` Flyway migrations tested on staging | Clean application with zero manual intervention | **READY** |
| **G-02** | Master Cryptographic Keys | Environment variables `SECURITY_AES_KEY`, `SECURITY_FERNET_KEY`, `SECURITY_JWT_SECRET` | 32-byte hex and 32-byte base64 strings injected | **READY** |
| **G-03** | Parquet & Upload Vaults | `/application/vaults` and `/application/uploads` | Persistent volume mounts with `rw` access for UID `10001` | **READY** |
| **G-04** | Container Image Builds | `docker build -t ushdrat-backend-spring:1.0.0 backend-spring/` | Multi-stage image builds with zero CVEs | **READY** |
| **G-05** | Backend Health Probes | `GET http://localhost:8080/actuator/health/readiness` | HTTP 200 `{"status":"UP"}` | **READY** |
| **G-06** | Frontend Assets Build | `npm run build` in `frontend-angular/` | Production bundle output in `dist/frontend-angular/browser/` | **READY** |
| **G-07** | Backup State Verified | `pg_dump -Fc ushdrat_db > backup_pre_cutover.dump` | Dump file created, verified, and checksummed | **READY** |
| **G-08** | Automated Test Verification| `mvn clean test` (40/40) & `ng test` (216/216) | 100% test pass rate across both tiers | **READY** |

---

## 2. Step-by-Step Production Cutover Runbook

The cutover follows a 5-phase zero-downtime execution topology utilizing reverse proxy traffic routing.

```
+---------------------------------------------------------------------------------------------------+
|                                 Zero-Downtime Cutover Topology                                    |
+---------------------------------------------------------------------------------------------------+
                                     [ Incoming Client Traffic ]
                                                 |
                                                 v
                                   [ Reverse Proxy / Traefik / Nginx ]
                                        |                   |
                         (Weight: 0%)   |                   | (Weight: 100%)
                                        v                   v
                            [ Legacy Flask (5000) ]     [ Target Spring Boot (8080) ]
                            [ Legacy React (3000) ]     [ Target Angular (80)       ]
                                        \                   /
                                         \                 /
                                          v               v
                                      +-----------------------+
                                      | PostgreSQL 16 Cluster |
                                      | Shared Parquet Vaults |
                                      +-----------------------+
```

### Phase A: Maintenance Announcement & Pre-Migration State Capture ($T - 60$ min)
1. Post system maintenance banner to user community indicating scheduled re-architecture deployment.
2. Freeze non-essential background schedulers in legacy system (`celery` workers).
3. Execute consistent snapshot of database and analytical storage volumes:
   ```bash
   # Create PostgreSQL physical dump
   pg_dump -U postgres -Fc ushdrat_production > /backups/ushdrat_pre_cutover_$(date +%Y%m%d_%H%M%S).dump

   # Snapshot Parquet vaults and user upload directories
   tar -czf /backups/vaults_pre_cutover_$(date +%Y%m%d_%H%M%S).tar.gz /application/vaults /application/uploads
   ```

### Phase B: Parallel Coexistence Deployment ($T - 30$ min)
1. Deploy the Spring Boot container alongside the legacy backend using the parallel Docker topology:
   ```bash
   docker compose -f docker-compose.prod.yml up -d backend-spring frontend-angular
   ```
2. Verify container startup, Flyway schema migration execution, and application readiness:
   ```bash
   # Check container status
   docker ps | grep -E "backend-spring|frontend-angular"

   # Verify Spring Boot Actuator readiness probe
   curl -s -f http://localhost:8080/actuator/health/readiness | jq .
   ```
3. Inspect Flyway migration logs to confirm clean validation of migrations `V1` through `V4`.
4. Validate physical seed data loading via bootstrap log verification:
   ```bash
   docker logs backend-spring | grep "PlatformBootstrapRunner"
   # Output should confirm: "Successfully seeded 844 organisation unit records into PostgreSQL."
   ```

### Phase C: Synthetic Validation & Smoke Testing ($T - 15$ min)
1. Execute synthetic smoke tests directly against the new Spring Boot port `8080` using an isolated administration test account:
   - **Authentication:** `POST /api/v1/auth/login` (Verify JWT token acquisition).
   - **User Token:** `GET /api/v1/user-tokens` (Verify personal access tokens retrieval).
   - **Catalog:** `GET /hub_api/datasets` (Verify dataset pagination and faceted metadata).
   - **DuckDB Parquet Query:** `GET /hub_api/{slug}/query?page=1&page_size=20` (Verify sub-50ms columnar query execution).
   - **Chart Studio:** `POST /api/v1/charts/query` (Verify columnar ECharts JSON payload `labels` and `data`).
   - **Facility Mart:** `GET /api/v1/facility-mart/data?page=1&page_size=50` (Verify multi-dimensional facility aggregates and pagination envelope).
2. Validate Angular frontend assets serving:
   ```bash
   curl -I http://localhost:80/
   # Confirm HTTP 200 with text/html and cache-control headers
   ```

### Phase D: Reverse Proxy Traffic Switchover ($T = 0$)
1. Update reverse proxy routing configuration (Nginx or Traefik) to switch upstream definitions from legacy ports (`5000`, `3000`) to target ports (`8080`, `80`):
   ```nginx
   # /etc/nginx/conf.d/ushdrat.conf
   upstream backend_service {
       # Blue (Legacy Flask):
       # server 127.0.0.1:5000 max_fails=3 fail_timeout=10s;
       
       # Green (Target Spring Boot):
       server 127.0.0.1:8080 max_fails=3 fail_timeout=10s;
       keepalive 32;
   }

   upstream frontend_service {
       # Blue (Legacy React):
       # server 127.0.0.1:3000;
       
       # Green (Target Angular 22):
       server 127.0.0.1:80;
       keepalive 32;
   }
   ```
2. Reload reverse proxy configuration with zero dropped connections:
   ```bash
   nginx -t && nginx -s reload
   ```
3. Traffic is now 100% routed to Spring Boot 3.4.2 and Angular 22.2.3.

### Phase E: Post-Cutover Verification & Monitoring ($T + 15$ min)
1. Monitor live request throughput, HTTP response codes, and p95 latency:
   - Verify HTTP 2xx rate $> 99.9\%$.
   - Verify zero unhandled HTTP 500 exceptions (RFC 7807 problem details capture any business errors).
2. Verify continuous background scheduling execution:
   ```bash
   docker logs backend-spring | grep "Scheduler"
   ```
3. Remove system maintenance banner and declare operational cutover complete.

---

## 3. Instant Rollback Protocol ($< 2$ Minute RTO)

In the event of an unforeseen catastrophic defect during the cutover window (e.g., severe database connection saturation or unforeseen hardware fault), the following deterministic rollback protocol restores the legacy Flask + React system in under 2 minutes:

```
+---------------------------------------------------------------------------------------------------+
|                                  Instant Rollback Protocol                                        |
+---------------------------------------------------------------------------------------------------+
  Step 1: Revert Reverse Proxy Upstream Configuration (30 seconds)
          sed -i 's/8080/5000/g' /etc/nginx/conf.d/ushdrat.conf
          sed -i 's/80;/3000;/g' /etc/nginx/conf.d/ushdrat.conf
          nginx -s reload
            |
            v
  Step 2: Resume Legacy Celery Workers & Services (30 seconds)
          docker compose start legacy-backend legacy-celery
            |
            v
  Step 3: Pause Spring Boot Container (15 seconds)
          docker compose stop backend-spring frontend-angular
            |
            v
  Step 4: Verify Legacy Traffic Resumption (15 seconds)
          curl -I http://localhost:5000/api/v1/auth/login
```

*Note on Data Continuity during Rollback:*  
Because Spring Boot maintains strict byte-level cryptographic and relational schema continuity (Flyway migrations `V1`–`V4` only add non-destructive columns and constraints, and user password hashes remain compatible with Werkzeug Scrypt), user accounts, passwords, and tokens created during the temporary cutover window remain valid if rolled back to the legacy Flask stack.

---

## 4. Legacy Flask & React Decommission Governance

To ensure operational stability and prevent premature data loss, legacy components will be decommissioned following a structured **14-day observation window**:

```
[ Cutover Day 0 ] ----------------> [ Day 7 ] ----------------> [ Day 14 ] ----------------> [ Day 30 ]
  Parallel Standby                  Read-Only Mode                Service Shutdown               Archive
  (Containers paused)               (Volumes archived)            (Containers deleted)           (Cold Storage)
```

### 4.1 Stage 1: Parallel Standby Mode (Days 1 to 7)
- The legacy Flask container (`legacy-backend`) and React container (`legacy-frontend`) remain paused but fully intact on the host infrastructure.
- Zero traffic is routed to legacy services.
- Database backups continue twice daily.

### 4.2 Stage 2: Read-Only Cold Standby (Days 8 to 14)
- Stop legacy background queues and worker processes completely.
- Perform a complete checksummed archive of legacy codebases:
  ```bash
  tar -czf /archives/legacy_ushdrat_flask_react_$(date +%Y%m%d).tar.gz backend/ frontend/
  ```

### 4.3 Stage 3: Service Shutdown & Resource Deallocation (Day 15)
- Stop and remove legacy container definitions:
  ```bash
  docker rm -f legacy-backend legacy-frontend legacy-celery legacy-redis
  ```
- Remove legacy Docker network bridges and release allocated RAM/CPU quotas to the host machine.
- Retain persistent volumes (`/application/vaults`, `/application/uploads`) attached exclusively to `backend-spring`.

### 4.4 Stage 4: Code Repository & Artifact Archival (Day 30)
- Create a permanent, signed Git release tag: `git tag -a v1.0.0-legacy-final -m "Final legacy Flask and React release before modernization cutover"`.
- Archive the legacy `backend/` and `frontend/` folders in cold storage per institutional retention policies.

