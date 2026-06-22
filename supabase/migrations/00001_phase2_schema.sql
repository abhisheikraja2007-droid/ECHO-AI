-- Project Echo: Phase 2 Schema & RLS

-- 1. Create Enums
CREATE TYPE global_role AS ENUM ('User', 'Administrator');
CREATE TYPE archive_role AS ENUM ('Owner', 'Family Member', 'Researcher');
CREATE TYPE consent_type AS ENUM ('document_storage', 'voice_transcription', 'ai_summarization', 'archive_sharing', 'future_research');
CREATE TYPE audit_action AS ENUM ('login', 'upload', 'consent_approval', 'archive_sharing', 'ai_chat_access');

-- 2. Create Tables

-- Profiles table (extends auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    first_name TEXT,
    last_name TEXT,
    global_role global_role DEFAULT 'User'::global_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Archives table
CREATE TABLE public.archives (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Archive Members table (Junction table for roles/permissions)
CREATE TABLE public.archive_members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    role archive_role NOT NULL,
    can_view BOOLEAN DEFAULT true NOT NULL,
    can_ask_ai BOOLEAN DEFAULT false NOT NULL,
    can_upload BOOLEAN DEFAULT false NOT NULL,
    can_manage BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(archive_id, user_id)
);

-- Consent Records
CREATE TABLE public.consent_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    type consent_type NOT NULL,
    granted BOOLEAN NOT NULL,
    version INTEGER DEFAULT 1 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Audit Logs
CREATE TABLE public.audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action audit_action NOT NULL,
    resource_id UUID, -- optional, e.g., archive_id or file_id
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies

-- Profiles Policies
CREATE POLICY "Users can view their own profile" 
ON public.profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Archives Policies
-- Users can view archives if they are the owner OR they are a member
CREATE POLICY "Users can view accessible archives" 
ON public.archives FOR SELECT 
USING (
    owner_id = auth.uid() OR 
    EXISTS (
        SELECT 1 FROM public.archive_members 
        WHERE archive_members.archive_id = archives.id AND archive_members.user_id = auth.uid()
    )
);

CREATE POLICY "Owners can insert archives" 
ON public.archives FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners can update their archives" 
ON public.archives FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Owners can delete their archives" 
ON public.archives FOR DELETE USING (owner_id = auth.uid());

-- Archive Members Policies
CREATE POLICY "Users can view members of accessible archives"
ON public.archive_members FOR SELECT
USING (
    user_id = auth.uid() OR
    EXISTS (
        SELECT 1 FROM public.archives 
        WHERE archives.id = archive_members.archive_id AND archives.owner_id = auth.uid()
    )
);

-- Only archive owners or users with 'can_manage' can add/remove members
CREATE POLICY "Managers can insert members"
ON public.archive_members FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM public.archive_members AS am WHERE am.archive_id = archive_members.archive_id AND am.user_id = auth.uid() AND am.can_manage = true
    )
);

CREATE POLICY "Managers can update members"
ON public.archive_members FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM public.archive_members AS am WHERE am.archive_id = archive_members.archive_id AND am.user_id = auth.uid() AND am.can_manage = true
    )
);

CREATE POLICY "Managers can delete members"
ON public.archive_members FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM public.archive_members AS am WHERE am.archive_id = archive_members.archive_id AND am.user_id = auth.uid() AND am.can_manage = true
    )
);

-- Consent Records Policies
CREATE POLICY "Users can view their own consent records"
ON public.consent_records FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own consent records"
ON public.consent_records FOR INSERT WITH CHECK (user_id = auth.uid());

-- Audit Logs Policies (Append Only by users, Read by admins/users)
CREATE POLICY "Users can view their own audit logs"
ON public.audit_logs FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert audit logs for themselves"
ON public.audit_logs FOR INSERT WITH CHECK (user_id = auth.uid());

-- 5. Triggers and Functions

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, global_role)
  VALUES (new.id, new.raw_user_meta_data->>'first_name', new.raw_user_meta_data->>'last_name', 'User');

  -- Also create a default archive for the user
  INSERT INTO public.archives (owner_id, name, description)
  VALUES (new.id, 'My Personal Archive', 'Default digital legacy vault for ' || coalesce(new.raw_user_meta_data->>'first_name', 'User'));

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 6. Storage Buckets & Policies
-- Note: Requires standard Supabase Storage extension enabled.
INSERT INTO storage.buckets (id, name, public) VALUES ('private_archives', 'private_archives', false) ON CONFLICT DO NOTHING;

-- Storage Policy: Users can only upload if they own the archive or have 'can_upload' permission.
-- Requires matching path, e.g. `private_archives/{archive_id}/filename.pdf`
CREATE POLICY "Users can upload to permitted archives" 
ON storage.objects FOR INSERT 
WITH CHECK (
    bucket_id = 'private_archives' AND 
    (
        EXISTS (
            SELECT 1 FROM public.archives WHERE id::text = (string_to_array(name, '/'))[1] AND owner_id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM public.archive_members WHERE archive_id::text = (string_to_array(name, '/'))[1] AND user_id = auth.uid() AND can_upload = true
        )
    )
);

CREATE POLICY "Users can view objects in permitted archives" 
ON storage.objects FOR SELECT 
USING (
    bucket_id = 'private_archives' AND 
    (
        EXISTS (
            SELECT 1 FROM public.archives WHERE id::text = (string_to_array(name, '/'))[1] AND owner_id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM public.archive_members WHERE archive_id::text = (string_to_array(name, '/'))[1] AND user_id = auth.uid() AND can_view = true
        )
    )
);
