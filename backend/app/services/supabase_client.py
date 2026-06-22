"""Supabase client for the AI worker to update job statuses and store chunks."""

from supabase import create_client, Client
from app.core.config import settings
from app.core.logging import get_logger
from app.models.schemas import ProcessingStatusEnum, KnowledgeChunk
from datetime import datetime, timezone
from typing import Optional

logger = get_logger(__name__)

_client: Optional[Client] = None


def get_supabase() -> Client:
    """Returns a singleton Supabase client using the service role key."""
    global _client
    if _client is None:
        if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_ROLE_KEY:
            logger.warning("Supabase credentials not configured. Running in offline mode.")
            raise ConnectionError("Supabase credentials not set.")
        _client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
    return _client


def update_job_status(
    job_id: str,
    status: ProcessingStatusEnum,
    error_message: Optional[str] = None
):
    """Update the status of an ingestion job in Supabase."""
    try:
        client = get_supabase()
        update_data: dict = {"status": status.value}

        if status == ProcessingStatusEnum.EXTRACTING_TEXT or status == ProcessingStatusEnum.TRANSCRIBING_AUDIO:
            update_data["started_at"] = datetime.now(timezone.utc).isoformat()
        if status == ProcessingStatusEnum.COMPLETE or status == ProcessingStatusEnum.FAILED:
            update_data["completed_at"] = datetime.now(timezone.utc).isoformat()
        if error_message:
            update_data["error_message"] = error_message

        client.table("ingestion_jobs").update(update_data).eq("id", job_id).execute()
        logger.info(f"Job {job_id} status updated to {status.value}")
    except ConnectionError:
        logger.warning(f"Offline mode: would update job {job_id} to {status.value}")
    except Exception as e:
        logger.error(f"Failed to update job status for {job_id}: {e}", exc_info=True)


def update_file_status(file_id: str, status: ProcessingStatusEnum):
    """Update the processing status on the file_assets row."""
    try:
        client = get_supabase()
        client.table("file_assets").update({"status": status.value}).eq("id", file_id).execute()
    except ConnectionError:
        logger.warning(f"Offline mode: would update file {file_id} to {status.value}")
    except Exception as e:
        logger.error(f"Failed to update file status for {file_id}: {e}", exc_info=True)


def save_knowledge_chunks(chunks: list[KnowledgeChunk]):
    """Batch insert knowledge chunks into a `knowledge_chunks` table (future migration)."""
    if not chunks:
        return
    try:
        client = get_supabase()
        rows = [
            {
                "archive_id": c.archive_id,
                "source_file_id": c.source_file_id,
                "source_name": c.source_name,
                "page_number": c.page_number,
                "timestamp_start": c.timestamp_start,
                "timestamp_end": c.timestamp_end,
                "original_text": c.original_text,
                "chunk_index": c.chunk_index,
                "consent_status": c.consent_status,
            }
            for c in chunks
        ]
        # Note: knowledge_chunks table will be created in a future phase (embeddings).
        # For now, we log the count. Uncomment below when table exists.
        # client.table("knowledge_chunks").insert(rows).execute()
        logger.info(f"Prepared {len(rows)} knowledge chunks for storage (table pending).")
    except ConnectionError:
        logger.warning(f"Offline mode: would save {len(chunks)} chunks.")
    except Exception as e:
        logger.error(f"Failed to save knowledge chunks: {e}", exc_info=True)


def download_file(storage_path: str) -> bytes:
    """Download a file from the private_archives Supabase bucket."""
    try:
        client = get_supabase()
        data = client.storage.from_("private_archives").download(storage_path)
        return data
    except ConnectionError:
        logger.warning(f"Offline mode: cannot download {storage_path}")
        raise
    except Exception as e:
        logger.error(f"Failed to download file {storage_path}: {e}", exc_info=True)
        raise
