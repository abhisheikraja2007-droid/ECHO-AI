-- Migration: Phase 9 Controlled Sharing and Collaboration
-- Description: Adds tables for invitations, family contributions, export requests, and updates archive_members with explicit permission flags.

-- 1. Update archive_members with granular permissions and expiration
ALTER TABLE archive_members
  ADD COLUMN IF NOT EXISTS can_view BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS can_ask BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS can_download BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS can_contribute BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS can_manage BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_researcher BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP WITH TIME ZONE;

-- 2. Invitations Table
CREATE TABLE IF NOT EXISTS archive_invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    archive_id UUID REFERENCES archives(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    invited_by UUID REFERENCES profiles(id),
    role_flags JSONB DEFAULT '{"can_view": true, "can_ask": true, "can_download": false, "can_contribute": false, "can_manage": false, "is_researcher": false}'::jsonb,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'revoked')),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for Invitations
ALTER TABLE archive_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Archive managers can manage invitations"
    ON archive_invitations
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM archive_members am 
            WHERE am.archive_id = archive_invitations.archive_id 
            AND am.user_id = auth.uid() 
            AND (am.role = 'Owner' OR am.can_manage = true)
        )
    );

-- 3. Family Contributions Table
CREATE TABLE IF NOT EXISTS family_contributions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    archive_id UUID REFERENCES archives(id) ON DELETE CASCADE,
    contributor_id UUID REFERENCES profiles(id),
    memory_text TEXT NOT NULL,
    associated_date TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for Contributions
ALTER TABLE family_contributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Contributors can create contributions"
    ON family_contributions
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM archive_members am 
            WHERE am.archive_id = archive_id 
            AND am.user_id = auth.uid() 
            AND (am.role = 'Owner' OR am.can_contribute = true)
        )
    );

CREATE POLICY "Anyone with view access can read approved contributions"
    ON family_contributions
    FOR SELECT
    USING (
        status = 'approved' AND
        EXISTS (
            SELECT 1 FROM archive_members am 
            WHERE am.archive_id = family_contributions.archive_id 
            AND am.user_id = auth.uid() 
            AND am.can_view = true
        )
    );

CREATE POLICY "Managers can read all contributions"
    ON family_contributions
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM archive_members am 
            WHERE am.archive_id = family_contributions.archive_id 
            AND am.user_id = auth.uid() 
            AND (am.role = 'Owner' OR am.can_manage = true)
        )
    );

-- 4. Export Requests Table
CREATE TABLE IF NOT EXISTS export_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    archive_id UUID REFERENCES archives(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    download_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for Export Requests
ALTER TABLE export_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users with download access can request exports"
    ON export_requests
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM archive_members am 
            WHERE am.archive_id = export_requests.archive_id 
            AND am.user_id = auth.uid() 
            AND (am.role = 'Owner' OR am.can_download = true)
        )
    );
