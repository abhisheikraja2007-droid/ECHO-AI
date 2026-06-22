-- Migration: Phase 10 Security, Privacy, and Durability
-- Description: Adds classification levels, sensitive flags, emergency trustees, and soft deletion.

-- 1. Update archives table
ALTER TABLE archives
  ADD COLUMN IF NOT EXISTS emergency_trustee_email TEXT,
  ADD COLUMN IF NOT EXISTS retention_months INTEGER DEFAULT 120, -- 10 years default
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- 2. Update file_assets
ALTER TABLE file_assets
  ADD COLUMN IF NOT EXISTS classification_level TEXT DEFAULT 'Family Private' CHECK (classification_level IN ('Public', 'Family Private', 'Restricted', 'Research Approved')),
  ADD COLUMN IF NOT EXISTS sensitive_flags TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- 3. Soft Delete Filters
-- We update existing policies or recommend app-level filtering for deleted_at IS NULL.
-- For safety, we can create a view for active archives:
CREATE OR REPLACE VIEW active_archives AS
SELECT * FROM archives WHERE deleted_at IS NULL;

-- 4. Update knowledge chunks (if stored in PG, though they are mostly in Neo4j)
-- We will apply these concepts in Neo4j properties as well during ingestion.

-- 5. Track Consent (Explicit Table)
CREATE TABLE IF NOT EXISTS consent_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id),
    policy_type TEXT NOT NULL CHECK (policy_type IN ('Voice Narration', 'Research Data Sharing', 'Document Storage')),
    consented BOOLEAN DEFAULT false,
    ip_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for Consent
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own consent" ON consent_records FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own consent" ON consent_records FOR INSERT WITH CHECK (user_id = auth.uid());
