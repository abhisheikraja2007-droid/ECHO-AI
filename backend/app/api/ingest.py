"""Ingestion API endpoints for the echo-ai-worker."""

from fastapi import APIRouter, BackgroundTasks, HTTPException
from app.models.schemas import (
    IngestRequest, IngestResponse, JobStatusResponse, ProcessingStatusEnum
)
from app.services.supabase_client import (
    update_job_status, update_file_status, save_knowledge_chunks, download_file
)
from app.services.document import process_document
from app.services.image import process_image
from app.services.audio import process_audio
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/ingest", tags=["Ingestion"])


# --- Background task runners ---

def _run_document_pipeline(req: IngestRequest):
    """Background task: download file, extract text, chunk, update status."""
    try:
        update_job_status(req.job_id, ProcessingStatusEnum.EXTRACTING_TEXT)
        update_file_status(req.file_id, ProcessingStatusEnum.EXTRACTING_TEXT)

        file_bytes = download_file(req.storage_path)

        update_job_status(req.job_id, ProcessingStatusEnum.CREATING_CHUNKS)
        update_file_status(req.file_id, ProcessingStatusEnum.CREATING_CHUNKS)

        chunks = process_document(
            file_bytes=file_bytes,
            file_name=req.file_name,
            archive_id=req.archive_id,
            file_id=req.file_id,
            consent_status=req.consent_status,
        )

        save_knowledge_chunks(chunks)

        update_job_status(req.job_id, ProcessingStatusEnum.COMPLETE)
        update_file_status(req.file_id, ProcessingStatusEnum.COMPLETE)
        logger.info(f"Document pipeline finished for job {req.job_id}: {len(chunks)} chunks")

    except Exception as e:
        logger.error(f"Document pipeline failed for job {req.job_id}: {e}", exc_info=True)
        update_job_status(req.job_id, ProcessingStatusEnum.FAILED, error_message=str(e))
        update_file_status(req.file_id, ProcessingStatusEnum.FAILED)


def _run_image_pipeline(req: IngestRequest):
    """Background task: download image, OCR, chunk, update status."""
    try:
        update_job_status(req.job_id, ProcessingStatusEnum.EXTRACTING_TEXT)
        update_file_status(req.file_id, ProcessingStatusEnum.EXTRACTING_TEXT)

        file_bytes = download_file(req.storage_path)

        update_job_status(req.job_id, ProcessingStatusEnum.CREATING_CHUNKS)
        update_file_status(req.file_id, ProcessingStatusEnum.CREATING_CHUNKS)

        chunks = process_image(
            file_bytes=file_bytes,
            file_name=req.file_name,
            archive_id=req.archive_id,
            file_id=req.file_id,
            consent_status=req.consent_status,
        )

        save_knowledge_chunks(chunks)

        update_job_status(req.job_id, ProcessingStatusEnum.COMPLETE)
        update_file_status(req.file_id, ProcessingStatusEnum.COMPLETE)
        logger.info(f"Image pipeline finished for job {req.job_id}: {len(chunks)} chunks")

    except Exception as e:
        logger.error(f"Image pipeline failed for job {req.job_id}: {e}", exc_info=True)
        update_job_status(req.job_id, ProcessingStatusEnum.FAILED, error_message=str(e))
        update_file_status(req.file_id, ProcessingStatusEnum.FAILED)


def _run_audio_pipeline(req: IngestRequest):
    """Background task: download audio, transcribe, chunk, update status."""
    try:
        update_job_status(req.job_id, ProcessingStatusEnum.TRANSCRIBING_AUDIO)
        update_file_status(req.file_id, ProcessingStatusEnum.TRANSCRIBING_AUDIO)

        file_bytes = download_file(req.storage_path)

        update_job_status(req.job_id, ProcessingStatusEnum.CREATING_CHUNKS)
        update_file_status(req.file_id, ProcessingStatusEnum.CREATING_CHUNKS)

        chunks, segments = process_audio(
            file_bytes=file_bytes,
            file_name=req.file_name,
            archive_id=req.archive_id,
            file_id=req.file_id,
            consent_status=req.consent_status,
        )

        save_knowledge_chunks(chunks)

        update_job_status(req.job_id, ProcessingStatusEnum.COMPLETE)
        update_file_status(req.file_id, ProcessingStatusEnum.COMPLETE)
        logger.info(
            f"Audio pipeline finished for job {req.job_id}: "
            f"{len(chunks)} chunks, {len(segments)} segments"
        )

    except Exception as e:
        logger.error(f"Audio pipeline failed for job {req.job_id}: {e}", exc_info=True)
        update_job_status(req.job_id, ProcessingStatusEnum.FAILED, error_message=str(e))
        update_file_status(req.file_id, ProcessingStatusEnum.FAILED)


# --- API Endpoints ---

@router.post("/document", response_model=IngestResponse)
async def ingest_document(req: IngestRequest, background_tasks: BackgroundTasks):
    """Queue a document for text extraction and chunking."""
    logger.info(f"Received document ingestion request: job={req.job_id}, file={req.file_name}")
    background_tasks.add_task(_run_document_pipeline, req)
    return IngestResponse(
        job_id=req.job_id,
        status=ProcessingStatusEnum.WAITING,
        chunks_generated=0
    )


@router.post("/audio", response_model=IngestResponse)
async def ingest_audio(req: IngestRequest, background_tasks: BackgroundTasks):
    """Queue an audio file for transcription and chunking."""
    logger.info(f"Received audio ingestion request: job={req.job_id}, file={req.file_name}")
    background_tasks.add_task(_run_audio_pipeline, req)
    return IngestResponse(
        job_id=req.job_id,
        status=ProcessingStatusEnum.WAITING,
        chunks_generated=0
    )


@router.post("/image", response_model=IngestResponse)
async def ingest_image(req: IngestRequest, background_tasks: BackgroundTasks):
    """Queue an image for OCR extraction and chunking."""
    logger.info(f"Received image ingestion request: job={req.job_id}, file={req.file_name}")
    background_tasks.add_task(_run_image_pipeline, req)
    return IngestResponse(
        job_id=req.job_id,
        status=ProcessingStatusEnum.WAITING,
        chunks_generated=0
    )
