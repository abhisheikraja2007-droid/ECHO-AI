"""Image OCR pipeline using pytesseract."""

import io
from PIL import Image
import pytesseract

from app.models.schemas import RawContent, KnowledgeChunk, SourceReference
from app.services.document import chunk_text
from app.core.logging import get_logger

logger = get_logger(__name__)


def extract_text_from_image(
    file_bytes: bytes,
    source: SourceReference
) -> list[RawContent]:
    """Extract text from an image using Tesseract OCR, including confidence."""
    contents: list[RawContent] = []
    try:
        image = Image.open(io.BytesIO(file_bytes))

        # Get detailed OCR data for confidence scores
        ocr_data = pytesseract.image_to_data(image, output_type=pytesseract.Output.DICT)

        full_text_parts: list[str] = []
        confidences: list[float] = []

        for i, text in enumerate(ocr_data["text"]):
            conf = int(ocr_data["conf"][i])
            if conf > 0 and text.strip():
                full_text_parts.append(text.strip())
                confidences.append(conf)

        full_text = " ".join(full_text_parts)
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0

        if full_text:
            contents.append(RawContent(
                source=source,
                text=full_text,
                content_type="ocr",
                confidence=round(avg_confidence, 2)
            ))
            logger.info(
                f"OCR extracted {len(full_text)} chars from {source.source_name} "
                f"(avg confidence: {avg_confidence:.1f}%)"
            )
        else:
            logger.info(f"No text found via OCR in {source.source_name}")

    except Exception as e:
        logger.error(f"OCR failed for {source.source_name}: {e}", exc_info=True)
        raise

    return contents


def process_image(
    file_bytes: bytes,
    file_name: str,
    archive_id: str,
    file_id: str,
    consent_status: str = "pending"
) -> list[KnowledgeChunk]:
    """Full image processing pipeline: OCR -> chunk -> KnowledgeChunks."""
    source = SourceReference(
        archive_id=archive_id,
        source_file_id=file_id,
        source_name=file_name
    )

    raw_contents = extract_text_from_image(file_bytes, source)

    knowledge_chunks: list[KnowledgeChunk] = []
    chunk_index = 0
    for raw in raw_contents:
        text_chunks = chunk_text(raw.text)
        for text in text_chunks:
            knowledge_chunks.append(KnowledgeChunk(
                archive_id=archive_id,
                source_file_id=file_id,
                source_name=file_name,
                original_text=text,
                chunk_index=chunk_index,
                consent_status=consent_status,
            ))
            chunk_index += 1

    logger.info(f"Image pipeline complete: {file_name} -> {len(knowledge_chunks)} chunks")
    return knowledge_chunks
