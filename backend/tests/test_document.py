"""Unit tests for the document pipeline (runs without Supabase)."""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.services.document import process_document, chunk_text


def test_chunk_text():
    """Test that text is split into overlapping chunks correctly."""
    text = "A" * 1200
    chunks = chunk_text(text, chunk_size=500, chunk_overlap=50)
    assert len(chunks) >= 3, f"Expected at least 3 chunks, got {len(chunks)}"
    print(f"OK: chunk_text produced {len(chunks)} chunks from {len(text)} chars")


def test_process_txt():
    """Test processing a .txt file into knowledge chunks."""
    sample_path = os.path.join(os.path.dirname(__file__), "sample_legacy.txt")
    with open(sample_path, "rb") as f:
        file_bytes = f.read()

    chunks = process_document(
        file_bytes=file_bytes,
        file_name="sample_legacy.txt",
        archive_id="test-archive-001",
        file_id="test-file-001",
        consent_status="granted",
    )

    assert len(chunks) > 0, "Expected at least one chunk"
    for chunk in chunks:
        assert chunk.archive_id == "test-archive-001"
        assert chunk.source_file_id == "test-file-001"
        assert chunk.source_name == "sample_legacy.txt"
        assert len(chunk.original_text) > 0

    print(f"OK: process_document produced {len(chunks)} KnowledgeChunks from sample_legacy.txt")
    print(f"  First chunk preview: {chunks[0].original_text[:80]}...")


if __name__ == "__main__":
    test_chunk_text()
    test_process_txt()
    print("\n[OK] All document pipeline tests passed!")
