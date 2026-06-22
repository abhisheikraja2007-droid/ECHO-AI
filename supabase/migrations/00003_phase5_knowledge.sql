-- Project Echo: Phase 5 Schema Updates (Review Queue & Wisdom Summaries)

CREATE TYPE extraction_status AS ENUM ('pending', 'approved', 'rejected');

-- Extracted Entities Queue
CREATE TABLE public.extracted_entities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    source_chunk_id TEXT NOT NULL, -- Logical reference to KnowledgeChunk index/source
    source_file_id UUID REFERENCES public.file_assets(id) ON DELETE CASCADE,
    entity_type TEXT NOT NULL, -- e.g. 'Person', 'Event', 'Lesson'
    name TEXT NOT NULL,
    properties JSONB DEFAULT '{}'::jsonb NOT NULL,
    confidence FLOAT NOT NULL,
    status extraction_status DEFAULT 'pending'::extraction_status NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Extracted Relationships Queue
CREATE TABLE public.extracted_relationships (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    source_chunk_id TEXT NOT NULL,
    source_entity_name TEXT NOT NULL,
    target_entity_name TEXT NOT NULL,
    relation_type TEXT NOT NULL, -- e.g. 'FAMILY_OF', 'HAPPENED_AT'
    properties JSONB DEFAULT '{}'::jsonb NOT NULL,
    confidence FLOAT NOT NULL,
    status extraction_status DEFAULT 'pending'::extraction_status NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Wisdom Summaries Cache
CREATE TABLE public.wisdom_summaries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    summary_type TEXT NOT NULL, -- e.g. 'Key Life Lessons', 'Timeline'
    content JSONB NOT NULL,
    confidence FLOAT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.extracted_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extracted_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wisdom_summaries ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view accessible extracted entities" 
ON public.extracted_entities FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = extracted_entities.archive_id AND archive_members.user_id = auth.uid() AND can_view = true));

CREATE POLICY "Users can manage extracted entities if allowed" 
ON public.extracted_entities FOR ALL 
USING (EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = extracted_entities.archive_id AND archive_members.user_id = auth.uid() AND can_manage = true));

CREATE POLICY "Users can view accessible extracted relationships" 
ON public.extracted_relationships FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = extracted_relationships.archive_id AND archive_members.user_id = auth.uid() AND can_view = true));

CREATE POLICY "Users can manage extracted relationships if allowed" 
ON public.extracted_relationships FOR ALL 
USING (EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = extracted_relationships.archive_id AND archive_members.user_id = auth.uid() AND can_manage = true));

CREATE POLICY "Users can view accessible wisdom summaries" 
ON public.wisdom_summaries FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = wisdom_summaries.archive_id AND archive_members.user_id = auth.uid() AND can_view = true));

CREATE POLICY "Users can manage wisdom summaries if allowed" 
ON public.wisdom_summaries FOR ALL 
USING (EXISTS (SELECT 1 FROM public.archives WHERE id = archive_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM public.archive_members WHERE archive_members.archive_id = wisdom_summaries.archive_id AND archive_members.user_id = auth.uid() AND can_manage = true));
