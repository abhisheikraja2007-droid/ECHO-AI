"""Demo Seeding API for Dr. Meera Raman."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.supabase_client import get_supabase
from app.services.embeddings import generate_embedding
from app.core.logging import get_logger
from datetime import datetime, timezone
import uuid

logger = get_logger(__name__)
router = APIRouter(prefix="/demo", tags=["Demo"])

class SeedRequest(BaseModel):
    owner_id: str

@router.post("/seed")
async def seed_demo_archive(req: SeedRequest):
    """Clean seeds a rich, fully populated demo archive for Dr. Meera Raman in Postgres."""
    supabase = get_supabase()
    owner_id = req.owner_id
    
    # 1. Clean up existing demo archives for this owner
    try:
        existing = supabase.table("archives").select("id").eq("owner_id", owner_id).eq("name", "Dr. Meera Raman's Archive").execute()
        if existing.data:
            for item in existing.data:
                archive_id = item["id"]
                # Deleting the archive cascades down to chunks, entities, files, etc.
                supabase.table("archives").delete().eq("id", archive_id).execute()
    except Exception as e:
        logger.error(f"Cleanup failed during demo seed: {e}")

    # 2. Insert new Archive
    archive_id = str(uuid.uuid4())
    try:
        supabase.table("archives").insert({
            "id": archive_id,
            "owner_id": owner_id,
            "name": "Dr. Meera Raman's Archive",
            "person_preserved": "Dr. Meera Raman",
            "relationship_to_owner": "Grandmother / Mentor",
            "birth_year": 1960,
            "death_year": 2026,
            "biography_summary": "Distinguished physicist, professor emerita at the Indian Institute of Science (IISc), and founder of the Bangalore Science Collective.",
            "cultural_background": "South Indian, academic tradition",
            "languages_spoken": ["English", "Tamil", "Hindi"],
            "visibility": "Private"
        }).execute()
    except Exception as e:
        logger.error(f"Failed to insert archive: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to insert archive: {e}")

    # 3. Create mock Archive Item
    item_id = str(uuid.uuid4())
    try:
        supabase.table("archive_items").insert({
            "id": item_id,
            "archive_id": archive_id,
            "title": "Dr. Raman Core Credentials",
            "description": "Essential documents."
        }).execute()
    except Exception as e:
        pass

    # 4. Insert Entities (Mocking Node Creation)
    entities = {
        "meera": {"id": str(uuid.uuid4()), "type": "Person", "name": "Dr. Meera Raman", "desc": "Physicist & Professor"},
        "anand": {"id": str(uuid.uuid4()), "type": "Person", "name": "Dr. Anand Raman", "desc": "Spouse"},
        "tara": {"id": str(uuid.uuid4()), "type": "Person", "name": "Tara Raman", "desc": "Daughter"},
        "mit": {"id": str(uuid.uuid4()), "type": "Organization", "name": "MIT", "desc": "Cambridge, MA"},
        "iisc": {"id": str(uuid.uuid4()), "type": "Organization", "name": "Indian Institute of Science (IISc)", "desc": "Bangalore"},
        "collective": {"id": str(uuid.uuid4()), "type": "Organization", "name": "Bangalore Science Collective", "desc": "Research NGO"}
    }
    
    entity_inserts = []
    for key, e in entities.items():
        entity_inserts.append({
            "id": e["id"],
            "archive_id": archive_id,
            "entity_type": e["type"],
            "name": e["name"],
            "description": e["desc"],
            "approval_status": "approved"
        })
    try:
        if entity_inserts:
            supabase.table("entities").insert(entity_inserts).execute()
    except Exception as e:
        logger.error(f"Failed to insert entities: {e}")

    # 5. Insert Entity Relationships
    relations = [
        ("meera", "mit", "GRADUATED_FROM"),
        ("meera", "iisc", "EMPLOYED_BY"),
        ("meera", "anand", "MARRIED_TO"),
        ("meera", "tara", "PARENT_OF"),
        ("meera", "collective", "FOUNDER_OF"),
        ("collective", "iisc", "COLLABORATES_WITH"),
        ("tara", "mit", "STUDENT_AT")
    ]
    rel_inserts = []
    for src, tgt, rtype in relations:
        rel_inserts.append({
            "archive_id": archive_id,
            "source_entity_id": entities[src]["id"],
            "target_entity_id": entities[tgt]["id"],
            "relationship_type": rtype,
            "approval_status": "approved"
        })
    try:
        if rel_inserts:
            supabase.table("entity_relationships").insert(rel_inserts).execute()
    except Exception as e:
        logger.error(f"Failed to insert entity relationships: {e}")

    # 6. Insert Timeline Events
    timeline = [
        {"title": "PhD Graduation from MIT", "year": 1988},
        {"title": "Joined IISc Department of Physics", "year": 1990},
        {"title": "Married Dr. Anand Raman", "year": 1992},
        {"title": "Birth of Daughter Tara", "year": 1995},
        {"title": "Breakthrough Nanotech Paper Publication", "year": 2001},
        {"title": "Awarded Padma Shri", "year": 2012},
        {"title": "Founded Bangalore Science Collective", "year": 2018},
        {"title": "Retired as Professor Emerita", "year": 2024}
    ]
    event_inserts = []
    for ev in timeline:
        event_inserts.append({
            "archive_id": archive_id,
            "title": ev["title"],
            "event_year": ev["year"],
            "approval_status": "approved"
        })
    try:
        if event_inserts:
            supabase.table("timeline_events").insert(event_inserts).execute()
    except Exception as e:
        logger.error(f"Failed to insert timeline events: {e}")

    # 7. Insert Wisdom Lessons
    lessons = [
        {"title": "Never compromise on experiment integrity", "text": "Meera always emphasized that a negative result is still a step forward."},
        {"title": "Mentorship is the highest form of legacy", "text": "Do not build tools, build people. Your students are your real contribution."},
        {"title": "Failure is simply data in disguise", "text": "Every failed superconductor run taught us exactly what configuration not to use next."}
    ]
    lesson_inserts = []
    for ls in lessons:
        lesson_inserts.append({
            "archive_id": archive_id,
            "title": ls["title"],
            "lesson_text": ls["text"],
            "approval_status": "approved"
        })
    try:
        if lesson_inserts:
            supabase.table("wisdom_lessons").insert(lesson_inserts).execute()
    except Exception as e:
        logger.error(f"Failed to insert wisdom lessons: {e}")

    # 8. Seed RAG Chunks (with 1536-dimensional embeddings)
    rag_questions_text = [
        "Dr. Meera Raman graduated with her PhD from MIT in 1988, writing a dissertation on superconductor lattices.",
        "In 1990, she joined the Department of Physics at the Indian Institute of Science (IISc) as an assistant professor.",
        "Meera married Dr. Anand Raman in 1992, who was a professor of organic chemistry.",
        "Their daughter, Tara Raman, was born in 1995, and later followed her mother's footsteps by studying at MIT."
    ]

    for text in rag_questions_text:
        try:
            emb = generate_embedding(text)
            supabase.table("knowledge_chunks").insert({
                "archive_id": archive_id,
                "content": text,
                "source_file_id": "Core Biography",
                "embedding": emb,
                "approval_status": "approved"
            }).execute()
        except Exception as e:
            logger.error(f"Failed to insert chunk vector: {e}")

    return {
        "status": "success",
        "message": "Demo archive seeded successfully via Postgres.",
        "archive_id": archive_id
    }
