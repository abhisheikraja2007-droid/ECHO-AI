"""Document extraction pipeline: PDF, DOCX, TXT, Markdown."""

import io
import fitz  # PyMuPDF
from docx import Document as DocxDocument
import markdown
from typing import Optional

from app.models.schemas import (
    RawContent, KnowledgeChunk, SourceReference, ProcessingStatusEnum
)
from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)


def extract_text_from_pdf(file_bytes: bytes, source: SourceReference) -> list[RawContent]:
    """Extract text from a PDF, preserving page numbers."""
    contents: list[RawContent] = []
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text("text").strip()
            if text:
                page_source = source.model_copy(update={"page_number": page_num + 1})
                contents.append(RawContent(
                    source=page_source,
                    text=text,
                    content_type="document"
                ))
        doc.close()
        logger.info(f"Extracted text from {len(contents)} pages of PDF: {source.source_name}")
    except Exception as e:
        logger.error(f"PDF extraction failed for {source.source_name}: {e}", exc_info=True)
        raise
    return contents


def extract_text_from_docx(file_bytes: bytes, source: SourceReference) -> list[RawContent]:
    """Extract text from a DOCX document."""
    contents: list[RawContent] = []
    try:
        doc = DocxDocument(io.BytesIO(file_bytes))
        full_text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
        if full_text:
            contents.append(RawContent(
                source=source,
                text=full_text,
                content_type="document"
            ))
        logger.info(f"Extracted text from DOCX: {source.source_name}")
    except Exception as e:
        logger.error(f"DOCX extraction failed for {source.source_name}: {e}", exc_info=True)
        raise
    return contents


def extract_text_from_txt(file_bytes: bytes, source: SourceReference) -> list[RawContent]:
    """Extract text from plain text or Markdown files."""
    try:
        text = file_bytes.decode("utf-8", errors="replace").strip()
        if not text:
            return []
        # If markdown, convert to plain text by stripping HTML
        if source.source_name.lower().endswith(".md"):
            html = markdown.markdown(text)
            # Simple HTML tag stripping
            import re
            text = re.sub(r'<[^>]+>', '', html).strip()

        logger.info(f"Extracted text from TXT/MD: {source.source_name}")
        return [RawContent(source=source, text=text, content_type="document")]
    except Exception as e:
        logger.error(f"TXT extraction failed for {source.source_name}: {e}", exc_info=True)
        raise


def chunk_text(text: str, chunk_size: Optional[int] = None, chunk_overlap: Optional[int] = None) -> list[str]:
    """Split text into overlapping chunks using a recursive character splitter."""
    size = chunk_size or settings.CHUNK_SIZE
    overlap = chunk_overlap or settings.CHUNK_OVERLAP

    if len(text) <= size:
        return [text]

    chunks: list[str] = []
    start = 0
    while start < len(text):
        end = start + size
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start += size - overlap

    return chunks


def process_document(
    file_bytes: bytes,
    file_name: str,
    archive_id: str,
    file_id: str,
    consent_status: str = "pending"
) -> list[KnowledgeChunk]:
    """Full document processing pipeline: extract -> chunk -> return KnowledgeChunks."""
    source = SourceReference(
        archive_id=archive_id,
        source_file_id=file_id,
        source_name=file_name
    )

    # Extract based on file extension
    ext = file_name.lower().rsplit(".", 1)[-1] if "." in file_name else ""
    if ext == "pdf":
        raw_contents = extract_text_from_pdf(file_bytes, source)
    elif ext == "docx":
        raw_contents = extract_text_from_docx(file_bytes, source)
    elif ext in ("txt", "md"):
        raw_contents = extract_text_from_txt(file_bytes, source)
    else:
        logger.warning(f"Unsupported document type: {ext}")
        return []

    # Chunk each raw content block
    knowledge_chunks: list[KnowledgeChunk] = []
    chunk_index = 0
    for raw in raw_contents:
        text_chunks = chunk_text(raw.text)
        for text in text_chunks:
            knowledge_chunks.append(KnowledgeChunk(
                archive_id=archive_id,
                source_file_id=file_id,
                source_name=file_name,
                page_number=raw.source.page_number,
                original_text=text,
                chunk_index=chunk_index,
                consent_status=consent_status,
            ))
            chunk_index += 1

    logger.info(f"Document pipeline complete: {file_name} -> {len(knowledge_chunks)} chunks")
    return knowledge_chunks
