-- ==============================================================================
-- USHDRAT Flyway Migration: V1__baseline_schema.sql
-- Direct 1:1 Mapping of the 20 Alembic Migrations (PostgreSQL 16+)
-- ==============================================================================

-- 1. Identity & RBAC
CREATE TABLE IF NOT EXISTS "user" (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(80) UNIQUE,
    password VARCHAR(500),
    email VARCHAR(120) UNIQUE,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    oauth_provider VARCHAR(50),
    oauth_id VARCHAR(255),
    locked BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) UNIQUE NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_roles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES "user"(id) ON DELETE CASCADE,
    role_id BIGINT REFERENCES roles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    name VARCHAR(100),
    expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS login_attempts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    ip_address VARCHAR(45),
    success BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 2. Multi-Tenancy & Teams
CREATE TABLE IF NOT EXISTS app_organisation (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_organisation_user (
    id BIGSERIAL PRIMARY KEY,
    organisation_id BIGINT REFERENCES app_organisation(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES "user"(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_team (
    id BIGSERIAL PRIMARY KEY,
    organisation_id BIGINT REFERENCES app_organisation(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_team_user (
    id BIGSERIAL PRIMARY KEY,
    team_id BIGINT REFERENCES app_team(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES "user"(id) ON DELETE CASCADE,
    user_role INT DEFAULT 2, -- 1=Admin, 2=Member
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_team_user_invite (
    id BIGSERIAL PRIMARY KEY,
    team_id BIGINT REFERENCES app_team(id) ON DELETE CASCADE,
    email VARCHAR(120) NOT NULL,
    user_role INT DEFAULT 2,
    invite_code VARCHAR(100) UNIQUE,
    status VARCHAR(20) DEFAULT 'PENDING',
    expires_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_custom_roles (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    description VARCHAR(255),
    permissions JSONB,
    organisation_id BIGINT REFERENCES app_organisation(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 3. Workspace Folders & Sharing
CREATE TABLE IF NOT EXISTS folder_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    user_id BIGINT REFERENCES "user"(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS folder_items (
    id BIGSERIAL PRIMARY KEY,
    folder_id BIGINT REFERENCES folder_categories(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES "user"(id) ON DELETE CASCADE,
    item_id BIGINT NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_shares (
    id BIGSERIAL PRIMARY KEY,
    item_id BIGINT NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    user_id BIGINT REFERENCES "user"(id) ON DELETE CASCADE,
    role INT DEFAULT 1, -- 1=View, 2=Edit, 3=Admin
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_shares (
    id BIGSERIAL PRIMARY KEY,
    item_id BIGINT NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    team_id BIGINT REFERENCES app_team(id) ON DELETE CASCADE,
    role INT DEFAULT 1, -- 1=View, 2=Edit, 3=Admin
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 4. Dataset Catalog, Metadata & Columns
CREATE TABLE IF NOT EXISTS category (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dataset (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    extras JSONB,
    category_id BIGINT REFERENCES category(id) ON DELETE SET NULL,
    file_path VARCHAR(500),
    rows BIGINT DEFAULT 0,
    columns JSONB,
    slug VARCHAR(255) UNIQUE,
    version_code VARCHAR(50),
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dataset_files (
    id BIGSERIAL PRIMARY KEY,
    dataset_id BIGINT REFERENCES dataset(id) ON DELETE CASCADE,
    file_path VARCHAR(500) NOT NULL,
    version_code VARCHAR(50),
    rows BIGINT DEFAULT 0,
    meta_data JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS data_type (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS columns (
    id BIGSERIAL PRIMARY KEY,
    dataset_file_id BIGINT REFERENCES dataset_files(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    data_type VARCHAR(50),
    expression TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tags (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dataset_tags (
    id BIGSERIAL PRIMARY KEY,
    dataset_id BIGINT REFERENCES dataset(id) ON DELETE CASCADE,
    tag_id BIGINT REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dataset_stats (
    id BIGSERIAL PRIMARY KEY,
    dataset_id BIGINT REFERENCES dataset(id) ON DELETE CASCADE,
    downloads BIGINT DEFAULT 0,
    views BIGINT DEFAULT 0,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_lookup (
    id BIGSERIAL PRIMARY KEY,
    category VARCHAR(100) NOT NULL,
    value VARCHAR(255) NOT NULL,
    active BOOLEAN DEFAULT true
);

-- 5. External Connectors & Logs
CREATE TABLE IF NOT EXISTS database_connections (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    db_type INT NOT NULL, -- 3=Postgres, 4=MySQL, 5=SQLite, 6=MSSQL
    host VARCHAR(255),
    port INT,
    database VARCHAR(150),
    username VARCHAR(150),
    password VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    user_id BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    organisation_id BIGINT REFERENCES app_organisation(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS connections (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    db_type INT NOT NULL,
    host VARCHAR(255),
    port INT,
    database VARCHAR(150),
    username VARCHAR(150),
    password VARCHAR(500),
    extras JSONB,
    is_active BOOLEAN DEFAULT true,
    user_id BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    organisation_id BIGINT REFERENCES app_organisation(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS connection_logs (
    id BIGSERIAL PRIMARY KEY,
    connection_id BIGINT REFERENCES connections(id) ON DELETE CASCADE,
    message_type VARCHAR(50),
    message TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS connection_logs_failed (
    id BIGSERIAL PRIMARY KEY,
    connection_id BIGINT REFERENCES connections(id) ON DELETE CASCADE,
    failed_reason TEXT,
    failed_data JSONB,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 6. Visualizations, Dashboards & Favorites
CREATE TABLE IF NOT EXISTS chart (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    chart_type VARCHAR(50) DEFAULT 'bar',
    dimensions JSONB,
    metrics JSONB,
    filters JSONB,
    options JSONB,
    dataset_id BIGINT REFERENCES dataset(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dashboards (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    charts JSONB,
    extra JSONB,
    filter JSONB,
    user_id BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fav_stars (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES "user"(id) ON DELETE CASCADE,
    obj_id BIGINT NOT NULL,
    obj_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 7. Public Health Facility Mart, Indicators & Hierarchies
CREATE TABLE IF NOT EXISTS period_type (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS data_element (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100),
    description TEXT,
    period_type_id BIGINT REFERENCES period_type(id) ON DELETE SET NULL,
    data_source_id BIGINT,
    is_active BOOLEAN DEFAULT true,
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organisation_unit_level (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    level_number INT NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organisation_unit (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    organisation_unit_code VARCHAR(100),
    description TEXT,
    parent_id BIGINT REFERENCES organisation_unit(id) ON DELETE CASCADE,
    level BIGINT, -- 1=State, 2=LGA, 3=Ward, 4=Facility
    ownership VARCHAR(100),
    level_of_care VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organisation_unit_attribute (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organisation_unit_property (
    id BIGSERIAL PRIMARY KEY,
    organisation_unit_id BIGINT REFERENCES organisation_unit(id) ON DELETE CASCADE,
    attribute_id BIGINT REFERENCES organisation_unit_attribute(id) ON DELETE CASCADE,
    value VARCHAR(255),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS data_value (
    id BIGSERIAL PRIMARY KEY,
    data_element_id BIGINT NOT NULL REFERENCES data_element(id) ON DELETE CASCADE,
    organisation_unit_id BIGINT NOT NULL REFERENCES organisation_unit(id) ON DELETE CASCADE,
    report_date DATE NOT NULL,
    value VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organisation_mapping (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    file_name VARCHAR(500),
    column_definitions JSONB,
    is_active BOOLEAN DEFAULT true,
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS indicator (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    numerator JSONB,
    denominator JSONB,
    factor DOUBLE PRECISION DEFAULT 100.0,
    thresholds JSONB,
    category_id BIGINT REFERENCES category(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 8. Persistent Background Task Scheduler
CREATE TABLE IF NOT EXISTS scheduled_jobs (
    id BIGSERIAL PRIMARY KEY,
    task_name VARCHAR(150) NOT NULL,
    trigger_type VARCHAR(50) NOT NULL, -- 'cron', 'interval', 'date'
    cron_expression VARCHAR(100),
    interval_seconds INT,
    run_at_date TIMESTAMP WITHOUT TIME ZONE,
    schedule_config JSONB,
    is_active BOOLEAN DEFAULT true,
    created_by BIGINT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS job_executions (
    id BIGSERIAL PRIMARY KEY,
    scheduled_job_id BIGINT REFERENCES scheduled_jobs(id) ON DELETE CASCADE,
    started_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    finished_at TIMESTAMP WITHOUT TIME ZONE,
    status VARCHAR(50) NOT NULL, -- 'SUCCESS', 'FAILED', 'SKIPPED_OVERLAP'
    duration_ms BIGINT,
    result JSONB,
    stack_trace TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

