"""Embedding Service using OpenAI."""

import os
from openai import OpenAI
from app.core.logging import get_logger

logger = get_logger(__name__)

def generate_embedding(text: str) -> list[float]:
    """Generates a 1536-dimensional vector using OpenAI text-embedding-3-small."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        logger.warning("OPENAI_API_KEY missing. Returning mock embedding.")
        return [0.0] * 1536

    client = OpenAI(api_key=api_key)
    try:
        response = client.embeddings.create(
            input=text,
            model="text-embedding-3-small"
        )
        return response.data[0].embedding
    except Exception as e:
        logger.error(f"Failed to generate embedding: {e}")
        return [0.0] * 1536
