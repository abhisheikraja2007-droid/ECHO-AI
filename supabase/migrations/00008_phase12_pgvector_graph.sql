-- Migration: Phase 12 - Neo4j Replacement with pgvector and Relational Graph
-- Description: Creates tables for entities, relationships, timeline events, and pgvector embeddings.

-- 1. Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA public;

-- 2. Create Tables

-- Knowledge Chunks (with vector embeddings)
CREATE TABLE public.knowledge_chunks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    archive_item_id UUID, -- Optional reference to the source file asset in your system
    source_file_id TEXT,  -- ID or Name from storage
    content TEXT NOT NULL,
    chunk_index INTEGER DEFAULT 0,
    page_number INTEGER,
    audio_start_time NUMERIC,
    audio_end_time NUMERIC,
    metadata JSONB,
    embedding vector(1536), -- Assuming OpenAI text-embedding-3-small
    approval_status TEXT DEFAULT 'approved',
    consent_status TEXT DEFAULT 'granted',
    privacy_level TEXT DEFAULT 'standard',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Entities
CREATE TABLE public.entities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    source_chunk_id UUID REFERENCES public.knowledge_chunks(id) ON DELETE SET NULL,
    entity_type TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    normalized_name TEXT,
    confidence_score NUMERIC,
    approval_status TEXT DEFAULT 'pending',
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Entity Relationships
CREATE TABLE public.entity_relationships (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    source_chunk_id UUID REFERENCES public.knowledge_chunks(id) ON DELETE SET NULL,
    source_entity_id UUID REFERENCES public.entities(id) ON DELETE CASCADE NOT NULL,
    target_entity_id UUID REFERENCES public.entities(id) ON DELETE CASCADE NOT NULL,
    relationship_type TEXT NOT NULL,
    description TEXT,
    confidence_score NUMERIC,
    approval_status TEXT DEFAULT 'pending',
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Timeline Events
CREATE TABLE public.timeline_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    source_chunk_id UUID REFERENCES public.knowledge_chunks(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    event_date DATE,
    event_year INTEGER,
    life_stage TEXT,
    confidence_score NUMERIC,
    approval_status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Wisdom Lessons
CREATE TABLE public.wisdom_lessons (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    source_chunk_id UUID REFERENCES public.knowledge_chunks(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    lesson_text TEXT NOT NULL,
    category TEXT,
    confidence_score NUMERIC,
    approval_status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Source References
CREATE TABLE public.source_references (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    source_chunk_id UUID REFERENCES public.knowledge_chunks(id) ON DELETE SET NULL,
    archive_item_id UUID,
    source_name TEXT NOT NULL,
    page_number INTEGER,
    audio_start_time NUMERIC,
    audio_end_time NUMERIC,
    excerpt TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Extraction Review Queue
CREATE TABLE public.extraction_review_queue (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    archive_id UUID REFERENCES public.archives(id) ON DELETE CASCADE NOT NULL,
    extraction_type TEXT NOT NULL,
    extracted_data JSONB NOT NULL,
    confidence_score NUMERIC,
    review_status TEXT DEFAULT 'pending',
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- 3. Indexes
CREATE INDEX idx_knowledge_chunks_archive ON public.knowledge_chunks(archive_id);
CREATE INDEX idx_entities_archive ON public.entities(archive_id);
CREATE INDEX idx_relationships_archive ON public.entity_relationships(archive_id);
CREATE INDEX idx_timeline_archive ON public.timeline_events(archive_id);
CREATE INDEX idx_wisdom_archive ON public.wisdom_lessons(archive_id);
CREATE INDEX idx_source_refs_archive ON public.source_references(archive_id);
CREATE INDEX idx_review_queue_archive ON public.extraction_review_queue(archive_id);

-- PGVector similarity search index (using HNSW for performance)
-- Note: M and ef_construction are configurable but these are good defaults for 1536 dim
CREATE INDEX idx_knowledge_chunks_embedding ON public.knowledge_chunks USING hnsw (embedding vector_cosine_ops);


-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.knowledge_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entity_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wisdom_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extraction_review_queue ENABLE ROW LEVEL SECURITY;

-- Generic RLS Policy approach for the new tables
-- (Users can see records if they own the archive or are a member with can_view=true)

DO $$ 
DECLARE
    table_name TEXT;
BEGIN
    FOR table_name IN SELECT unnest(ARRAY['knowledge_chunks', 'entities', 'entity_relationships', 'timeline_events', 'wisdom_lessons', 'source_references', 'extraction_review_queue'])
    LOOP
        EXECUTE format('
            CREATE POLICY "Users can view accessible %I"
            ON public.%I FOR SELECT
            USING (
                EXISTS (
                    SELECT 1 FROM public.archives a WHERE a.id = %I.archive_id AND a.owner_id = auth.uid()
                ) OR 
                EXISTS (
                    SELECT 1 FROM public.archive_members am WHERE am.archive_id = %I.archive_id AND am.user_id = auth.uid() AND am.can_view = true
                )
            );

            CREATE POLICY "Owners can manage %I"
            ON public.%I FOR ALL
            USING (
                EXISTS (
                    SELECT 1 FROM public.archives a WHERE a.id = %I.archive_id AND a.owner_id = auth.uid()
                )
            );
        ', table_name, table_name, table_name, table_name, table_name, table_name, table_name);
    END LOOP;
END $$;


-- 5. RPC Functions for Database Operations

-- A. match_knowledge_chunks: Performs similarity search
CREATE OR REPLACE FUNCTION match_knowledge_chunks (
    query_embedding vector(1536),
    match_threshold float,
    match_count int,
    filter_archive_id uuid,
    require_approved boolean DEFAULT true
)
RETURNS TABLE (
    id uuid,
    archive_id uuid,
    content text,
    similarity float,
    source_file_id text,
    page_number int,
    audio_start_time numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        kc.id,
        kc.archive_id,
        kc.content,
        1 - (kc.embedding <=> query_embedding) AS similarity,
        kc.source_file_id,
        kc.page_number,
        kc.audio_start_time
    FROM public.knowledge_chunks kc
    WHERE kc.archive_id = filter_archive_id
      AND (require_approved = false OR kc.approval_status = 'approved')
      AND 1 - (kc.embedding <=> query_embedding) > match_threshold
    ORDER BY kc.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- B. get_archive_graph: Returns React Flow compatible JSON structure
CREATE OR REPLACE FUNCTION get_archive_graph (
    query_archive_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    nodes jsonb;
    edges jsonb;
BEGIN
    -- Aggregate approved nodes
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', e.id,
            'type', e.entity_type,
            'data', jsonb_build_object(
                'label', e.name,
                'description', e.description,
                'confidence', e.confidence_score
            )
        )
    ) INTO nodes
    FROM public.entities e
    WHERE e.archive_id = query_archive_id AND e.approval_status = 'approved';

    -- Aggregate approved edges
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', er.id,
            'source', er.source_entity_id,
            'target', er.target_entity_id,
            'label', er.relationship_type
        )
    ) INTO edges
    FROM public.entity_relationships er
    WHERE er.archive_id = query_archive_id AND er.approval_status = 'approved';

    -- Return full payload
    RETURN jsonb_build_object(
        'nodes', COALESCE(nodes, '[]'::jsonb),
        'edges', COALESCE(edges, '[]'::jsonb)
    );
END;
$$;

-- C. search_archive_knowledge: Hybrid Retrieval (Mock placeholder for comprehensive hybrid search)
-- Combines vector search on chunks and text search on entities
CREATE OR REPLACE FUNCTION search_archive_knowledge (
    query_embedding vector(1536),
    match_threshold float,
    match_count int,
    filter_archive_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    chunks jsonb;
BEGIN
    SELECT jsonb_agg(
        jsonb_build_object(
            'content', content,
            'source_file_id', source_file_id,
            'page_number', page_number,
            'similarity', similarity
        )
    ) INTO chunks
    FROM match_knowledge_chunks(query_embedding, match_threshold, match_count, filter_archive_id);

    RETURN COALESCE(chunks, '[]'::jsonb);
END;
$$;
