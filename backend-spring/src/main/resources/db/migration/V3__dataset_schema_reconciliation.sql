-- ==============================================================================
-- USHDRAT Flyway Migration: V3__dataset_schema_reconciliation.sql
-- Dataset Schema Alignment with Legacy Alembic & Angular Contracts
-- ==============================================================================

ALTER TABLE dataset ADD COLUMN IF NOT EXISTS user_id BIGINT REFERENCES "user"(id) ON DELETE SET NULL;
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS uid VARCHAR(100);
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS source TEXT;
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS license TEXT;
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS deleted BOOLEAN DEFAULT false;
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS connection_id BIGINT;
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS table_name VARCHAR(200);
ALTER TABLE dataset ADD COLUMN IF NOT EXISTS data_source_type_id BIGINT;

-- Synchronize created_by and user_id for deterministic multi-tenancy evaluation
UPDATE dataset SET user_id = created_by WHERE user_id IS NULL AND created_by IS NOT NULL;
UPDATE dataset SET created_by = user_id WHERE created_by IS NULL AND user_id IS NOT NULL;

