"""Normalized content models for the Echo AI ingestion pipeline."""

from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class ProcessingStatusEnum(str, Enum):
    UPLOADED = "Uploaded"
    WAITING = "Waiting for Processing"
    EXTRACTING_TEXT = "Extracting Text"
    TRANSCRIBING_AUDIO = "Transcribing Audio"
    CREATING_CHUNKS = "Creating Knowledge Chunks"
    GENERATING_EMBEDDINGS = "Generating Embeddings"
    COMPLETE = "Complete"
    FAILED = "Failed"


class SourceReference(BaseModel):
    """Tracks the origin of every piece of extracted content."""
    archive_id: str
    source_file_id: str
    source_name: str
    page_number: Optional[int] = None
    timestamp_start: Optional[float] = None
    timestamp_end: Optional[float] = None


class RawContent(BaseModel):
    """Raw extracted text before chunking."""
    source: SourceReference
    text: str
    content_type: str  # "document", "ocr", "transcript"
    language: Optional[str] = None
    confidence: Optional[float] = None


class TranscriptSegment(BaseModel):
    """A single timestamped segment from audio transcription."""
    text: str
    start: float
    end: float
    language: Optional[str] = None
    confidence: Optional[float] = None


class KnowledgeChunk(BaseModel):
    """A processed, source-tracked chunk ready for embedding."""
    archive_id: str
    source_file_id: str
    source_name: str
    page_number: Optional[int] = None
    timestamp_start: Optional[float] = None
    timestamp_end: Optional[float] = None
    original_text: str
    chunk_index: int
    consent_status: str = "pending"
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ProcessingResult(BaseModel):
    """Wrapper for the result of a pipeline execution."""
    job_id: str
    file_id: str
    archive_id: str
    status: ProcessingStatusEnum
    chunks_generated: int = 0
    error_message: Optional[str] = None
    raw_contents: list[RawContent] = []
    knowledge_chunks: list[KnowledgeChunk] = []
    transcript_segments: list[TranscriptSegment] = []


# --- Request / Response schemas for the API ---

class IngestRequest(BaseModel):
    """Common request body for all /ingest endpoints."""
    job_id: str
    file_id: str
    archive_id: str
    storage_path: str
    file_name: str
    consent_status: str = "pending"


class IngestResponse(BaseModel):
    """Response from an /ingest endpoint."""
    job_id: str
    status: ProcessingStatusEnum
    chunks_generated: int = 0
    error_message: Optional[str] = None


class JobStatusResponse(BaseModel):
    """Response for GET /jobs/{job_id}."""
    job_id: str
    file_id: str
    archive_id: str
    status: ProcessingStatusEnum
    error_message: Optional[str] = None
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
