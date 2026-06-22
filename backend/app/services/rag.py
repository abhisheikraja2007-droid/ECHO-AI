"""Hybrid RAG Retrieval Service."""

from app.services.supabase_client import get_supabase
from app.services.embeddings import generate_embedding
from app.core.logging import get_logger
import re

logger = get_logger(__name__)

def retrieve_context(archive_id: str, question: str, top_k: int = 5, is_researcher: bool = False) -> str:
    """Performs Hybrid search using Supabase pgvector RPC."""
    supabase = get_supabase()
    if not supabase:
        logger.error("Supabase is offline. Cannot retrieve context.")
        return ""

    question_vector = generate_embedding(question)

    try:
        # We call the RPC function created in the migration
        response = supabase.rpc("search_archive_knowledge", {
            "query_embedding": question_vector,
            "match_threshold": 0.5, # Adjust based on embedding model sensitivity
            "match_count": top_k,
            "filter_archive_id": archive_id
        }).execute()
        
        results = response.data
        if not results:
            return ""

        contexts = []
        for record in results:
            text = record.get("content", "")
            source = record.get("source_file_id", "Unknown")
            score = record.get("similarity", 0.0)
            
            if is_researcher:
                # MVP Anonymization: Very crude regex redaction for MVP text
                # Replace words starting with capital letters that aren't at the start of a sentence
                text = re.sub(r'(?<!^)(?<!\.\s)[A-Z][a-z]+', '[REDACTED]', text)
            
            contexts.append(f"[Source: {source} | Vector Score: {score:.2f}]\nText: {text}\n")
            
        return "\n\n".join(contexts)
            
    except Exception as e:
        logger.error(f"Supabase Retrieval failed: {e}")
        return ""
