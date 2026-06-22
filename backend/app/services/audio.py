"""Audio transcription pipeline using faster-whisper."""

import io
import os
import tempfile
from typing import Optional

from app.models.schemas import (
    RawContent, TranscriptSegment, KnowledgeChunk, SourceReference
)
from app.services.document import chunk_text
from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

# Lazy-loaded whisper model singleton
_whisper_model = None


def get_whisper_model():
    """Lazy-load the faster-whisper model."""
    global _whisper_model
    if _whisper_model is None:
        try:
            from faster_whisper import WhisperModel
            model_size = settings.WHISPER_MODEL_SIZE
            logger.info(f"Loading faster-whisper model: {model_size}")
            _whisper_model = WhisperModel(model_size, device="cpu", compute_type="int8")
            logger.info(f"Whisper model '{model_size}' loaded successfully.")
        except ImportError:
            logger.error("faster-whisper is not installed. Audio transcription unavailable.")
            raise
        except Exception as e:
            logger.error(f"Failed to load Whisper model: {e}", exc_info=True)
            raise
    return _whisper_model


def transcribe_audio(
    file_bytes: bytes,
    source: SourceReference
) -> tuple[list[RawContent], list[TranscriptSegment]]:
    """Transcribe audio using faster-whisper, preserving segment timestamps."""
    raw_contents: list[RawContent] = []
    segments_out: list[TranscriptSegment] = []

    # Write bytes to a temp file because faster-whisper needs a file path
    tmp_file = None
    try:
        tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".wav")
        tmp_file.write(file_bytes)
        tmp_file.flush()
        tmp_file.close()

        model = get_whisper_model()
        segments, info = model.transcribe(tmp_file.name, beam_size=5)

        detected_language = info.language
        logger.info(f"Detected language: {detected_language} (probability: {info.language_probability:.2f})")

        full_text_parts: list[str] = []

        for segment in segments:
            text = segment.text.strip()
            if text:
                full_text_parts.append(text)
                segments_out.append(TranscriptSegment(
                    text=text,
                    start=round(segment.start, 2),
                    end=round(segment.end, 2),
                    language=detected_language,
                    confidence=round(info.language_probability, 4) if info.language_probability else None
                ))

        full_text = " ".join(full_text_parts)
        if full_text:
            raw_contents.append(RawContent(
                source=source,
                text=full_text,
                content_type="transcript",
                language=detected_language
            ))

        logger.info(
            f"Transcribed {source.source_name}: {len(segments_out)} segments, "
            f"{len(full_text)} chars, language={detected_language}"
        )
    except Exception as e:
        logger.error(f"Audio transcription failed for {source.source_name}: {e}", exc_info=True)
        raise
    finally:
        if tmp_file and os.path.exists(tmp_file.name):
            os.unlink(tmp_file.name)

    return raw_contents, segments_out


def process_audio(
    file_bytes: bytes,
    file_name: str,
    archive_id: str,
    file_id: str,
    consent_status: str = "pending"
) -> tuple[list[KnowledgeChunk], list[TranscriptSegment]]:
    """Full audio pipeline: transcribe -> chunk -> KnowledgeChunks."""
    source = SourceReference(
        archive_id=archive_id,
        source_file_id=file_id,
        source_name=file_name
    )

    raw_contents, transcript_segments = transcribe_audio(file_bytes, source)

    # Create knowledge chunks from each segment
    knowledge_chunks: list[KnowledgeChunk] = []
    chunk_index = 0
    for segment in transcript_segments:
        knowledge_chunks.append(KnowledgeChunk(
            archive_id=archive_id,
            source_file_id=file_id,
            source_name=file_name,
            timestamp_start=segment.start,
            timestamp_end=segment.end,
            original_text=segment.text,
            chunk_index=chunk_index,
            consent_status=consent_status,
        ))
        chunk_index += 1

    logger.info(f"Audio pipeline complete: {file_name} -> {len(knowledge_chunks)} chunks")
    return knowledge_chunks, transcript_segments
