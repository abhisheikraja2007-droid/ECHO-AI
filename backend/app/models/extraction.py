"""Pydantic models for strict LLM Knowledge Extraction."""

from pydantic import BaseModel, Field
from typing import List, Literal, Optional, Any

EntityType = Literal[
    "Person", "Family Member", "Friend", "Mentor", "Organization", 
    "Profession", "Skill", "Event", "Memory", "Lesson", 
    "Achievement", "Location", "Cultural Tradition", 
    "Date or Time Period", "Emotion", "Quote", "Decision", "Challenge"
]

RelationshipType = Literal[
    "RELATED_TO", "FAMILY_OF", "FRIEND_OF", "MENTORED", "WORKED_AT", 
    "EXPERIENCED", "LEARNED", "ACHIEVED", "LIVED_IN", "HAPPENED_AT", 
    "HAPPENED_ON", "INSPIRED", "OVERCAME", "CONNECTED_TO", "SOURCE_FROM"
]

class ExtractedEntity(BaseModel):
    name: str = Field(description="The primary name or label of the entity.")
    entity_type: EntityType = Field(description="The category of the entity.")
    properties: dict[str, Any] = Field(description="Key-value pairs of attributes (e.g. description, date).", default_factory=dict)
    confidence: float = Field(ge=0.0, le=1.0, description="Confidence score between 0.0 and 1.0 that this entity exists in the text.")

class ExtractedRelationship(BaseModel):
    source_entity_name: str = Field(description="Must match exactly an entity name extracted.")
    target_entity_name: str = Field(description="Must match exactly another entity name extracted.")
    relation_type: RelationshipType = Field(description="The type of relationship.")
    properties: dict[str, Any] = Field(description="Additional context (e.g. description, date).", default_factory=dict)
    confidence: float = Field(ge=0.0, le=1.0, description="Confidence score between 0.0 and 1.0.")

class KnowledgeExtractionPayload(BaseModel):
    entities: List[ExtractedEntity]
    relationships: List[ExtractedRelationship]
