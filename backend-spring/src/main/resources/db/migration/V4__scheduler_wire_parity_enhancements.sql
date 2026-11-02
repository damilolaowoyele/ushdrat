-- V3: Scheduler Wire-Parity Enhancements for Angular 22
ALTER TABLE scheduled_jobs ADD COLUMN IF NOT EXISTS name VARCHAR(255);
ALTER TABLE scheduled_jobs ADD COLUMN IF NOT EXISTS timezone VARCHAR(100) DEFAULT 'UTC';
ALTER TABLE scheduled_jobs ADD COLUMN IF NOT EXISTS arguments JSONB;
UPDATE scheduled_jobs SET name = task_name WHERE name IS NULL;

