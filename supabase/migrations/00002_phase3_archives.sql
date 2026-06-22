-- Project Echo: Phase 3 Schema Updates

-- 1. Create Enums
CREATE TYPE archive_visibility AS ENUM ('Private', 'Shared', 'Public');
CREATE TYPE processing_status AS ENUM (
    'Uploaded', 
    'Waiting for Processing', 
    'Extracting Text', 
    'Transcribing Audio', 
    'Creating Knowledge Chunks', 
    'Generating Embeddings', 
    'Complete', 
    'Failed'
);

-- 2. Update existing archives table with new fields
ALTER TABLE public.archives 
ADD COLUMN person_preserved TEXT,
ADD COLUMN relationship_to_owner TEXT,
ADD COLUMN birth_year INTEGER,
ADD COLUMN death_year INTEGER,
ADD COLUMN biography_summary TEXT,
ADD COLUMN cultural_background TEXT,
ADD COLUMN languages_spoken TEXT[],
ADD COLUMN visibility archive_visibility DEFAULT 'Private'::archive_visibility NOT NULL;

-- 3. Create new tables

-- Archive Items (Logical grouping, e.g., "Grandpa's Journal")
CREATE TABLE public.archive_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- File Assets (Physical files linked to an item or archive)
CREATE TABLE public.file_assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    item_id UUID REFERENCES public.archive_items(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    status processing_status DEFAULT 'Uploaded'::processing_status NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ingestion Jobs (Background worker tracking)
CREATE TABLE public.ingestion_jobs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    file_id UUID REFERENCES public.file_assets(id) ON DELETE CASCADE NOT NULL,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    status processing_status DEFAULT 'Waiting for Processing'::processing_status NOT NULL,
    error_message TEXT,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.archive_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.file_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingestion_jobs ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies

-- Archive Items
CREATE POLICY "Users can view accessible archive items" 
ON public.archive_items FOR SELECT 
USING (
    EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = archive_items.archive_id AND archive_members.user_id = auth.uid() AND can_view = true)
);

CREATE POLICY "Users can manage archive items if allowed" 
ON public.archive_items FOR ALL 
USING (
    EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = archive_items.archive_id AND archive_members.user_id = auth.uid() AND can_upload = true)
);

-- File Assets
CREATE POLICY "Users can view accessible file assets" 
ON public.file_assets FOR SELECT 
USING (
    EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = file_assets.archive_id AND archive_members.user_id = auth.uid() AND can_view = true)
);

CREATE POLICY "Users can manage file assets if allowed" 
ON public.file_assets FOR ALL 
USING (
    EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = file_assets.archive_id AND archive_members.user_id = auth.uid() AND can_upload = true)
);

-- Ingestion Jobs
CREATE POLICY "Users can view accessible ingestion jobs" 
ON public.ingestion_jobs FOR SELECT 
USING (
    EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = ingestion_jobs.archive_id AND archive_members.user_id = auth.uid() AND can_view = true)
);

CREATE POLICY "Users can manage ingestion jobs if allowed" 
ON public.ingestion_jobs FOR ALL 
USING (
    EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = ingestion_jobs.archive_id AND archive_members.user_id = auth.uid() AND can_upload = true)
);
