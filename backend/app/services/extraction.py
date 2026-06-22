"""LLM extraction service for turning raw text into Knowledge Graph entities."""

import os
from openai import OpenAI
from app.models.extraction import KnowledgeExtractionPayload
from app.core.logging import get_logger

logger = get_logger(__name__)

# System prompt forcing strict behavior
EXTRACTION_PROMPT = """
You are a master digital archivist for Project Echo. Your goal is to extract structured knowledge from a given memory or document.
You must extract entities and their relationships. 
Do not invent information. If you are uncertain, assign a lower confidence score.
NEVER state uncertain interpretations as facts.
Every extracted entity MUST have a confidence score between 0.0 and 1.0.

Allowed Entity Types: Person, Family Member, Friend, Mentor, Organization, Profession, Skill, Event, Memory, Lesson, Achievement, Location, Cultural Tradition, Date or Time Period, Emotion, Quote, Decision, Challenge.
Allowed Relationship Types: RELATED_TO, FAMILY_OF, FRIEND_OF, MENTORED, WORKED_AT, EXPERIENCED, LEARNED, ACHIEVED, LIVED_IN, HAPPENED_AT, HAPPENED_ON, INSPIRED, OVERCAME, CONNECTED_TO, SOURCE_FROM.
"""

def extract_knowledge(text: str) -> KnowledgeExtractionPayload:
    """Passes text to OpenAI and requests a strict JSON matching our Pydantic schema."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        logger.warning("OPENAI_API_KEY not found. Using mock extraction for testing.")
        return KnowledgeExtractionPayload(entities=[], relationships=[])

    client = OpenAI(api_key=api_key)

    try:
        completion = client.beta.chat.completions.parse(
            model="gpt-4o-2024-08-06",
            messages=[
                {"role": "system", "content": EXTRACTION_PROMPT},
                {"role": "user", "content": text}
            ],
            response_format=KnowledgeExtractionPayload,
            temperature=0.0
        )
        payload = completion.choices[0].message.parsed
        logger.info(f"Successfully extracted {len(payload.entities)} entities and {len(payload.relationships)} relationships.")
        return payload
    except Exception as e:
        logger.error(f"LLM extraction failed: {e}", exc_info=True)
        # Return empty payload on failure to prevent pipeline crash
        return KnowledgeExtractionPayload(entities=[], relationships=[])
