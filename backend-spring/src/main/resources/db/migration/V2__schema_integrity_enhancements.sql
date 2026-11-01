-- ==============================================================================
-- USHDRAT Flyway Migration: V2__schema_integrity_enhancements.sql
-- Non-Breaking Target Architecture Enhancements
-- ==============================================================================

-- 1. Add missing dashboards.file_path for preview thumbnail storage (Retiring D14)
ALTER TABLE dashboards ADD COLUMN IF NOT EXISTS file_path VARCHAR(500);

-- 2. Ensure dataset.is_public defaults cleanly to false
ALTER TABLE dataset ALTER COLUMN is_public SET DEFAULT false;

-- 3. Composite unique index on data_value for high-throughput atomic upserts (REQ-MRT-03, REQ-ETL-02)
CREATE UNIQUE INDEX IF NOT EXISTS idx_data_value_upsert 
ON data_value (data_element_id, organisation_unit_id, report_date);

-- 4. Compound indexes for multi-tenant share evaluation (REQ-SHR-03)
CREATE INDEX IF NOT EXISTS idx_user_shares_lookup 
ON user_shares (item_id, item_type, user_id, role);

CREATE INDEX IF NOT EXISTS idx_team_shares_lookup 
ON team_shares (item_id, item_type, team_id, role);

-- 5. Stored tsvector GIN index for full-text search across dataset catalog (REQ-CAT-07)
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS search_vector tsvector 
GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, ''))
) STORED;

CREATE INDEX IF NOT EXISTS idx_dataset_search_vector ON dataset USING gin(search_vector);

