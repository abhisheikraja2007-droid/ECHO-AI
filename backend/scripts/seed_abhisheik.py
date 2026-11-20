import os
import sys
import uuid
from datetime import datetime

# Ensure the app module can be found
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.supabase_client import get_supabase
from app.services.embeddings import generate_embedding

def seed_abhisheik_archive():
    supabase = get_supabase()
    
    # Get a valid owner_id from the database
    user_res = supabase.table("archives").select("owner_id").limit(1).execute()
    if not user_res.data:
        print("Error: No existing users found to assign as owner. Please create an account first.")
        return
        
    owner_id = user_res.data[0]["owner_id"]
    print(f"Using owner_id: {owner_id}")

    # 1. Insert new Archive
    archive_id = str(uuid.uuid4())
    supabase.table("archives").insert({
        "id": archive_id,
        "owner_id": owner_id,
        "name": "Abhisheik's Legacy",
        "person_preserved": "Abhisheik",
        "relationship_to_owner": "Grand Father",
        "birth_year": 2000,
        "death_year": 2025,
        "biography_summary": "A dedicated and passionate teacher who spent his life educating others, leaving a profound impact on his students and community.",
        "cultural_background": "Educator",
        "languages_spoken": ["English"],
        "visibility": "Private"
    }).execute()
    print("Created Archive")

    # 2. Insert Entities
    entities = {
        "abhisheik": {"id": str(uuid.uuid4()), "type": "Person", "name": "Abhisheik", "desc": "Grand Father & Teacher"},
        "school": {"id": str(uuid.uuid4()), "type": "Organization", "name": "Local High School", "desc": "Where he taught for many years"},
        "subject": {"id": str(uuid.uuid4()), "type": "Concept", "name": "Mathematics", "desc": "His primary subject"},
        "student": {"id": str(uuid.uuid4()), "type": "Person", "name": "Countless Students", "desc": "The lives he touched"}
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
    supabase.table("extracted_entities").insert(entity_inserts).execute()
    print("Created Entities")

    # 3. Insert Entity Relationships
    relations = [
        ("abhisheik", "school", "TAUGHT_AT"),
        ("abhisheik", "subject", "EXPERT_IN"),
        ("abhisheik", "student", "MENTORED")
    ]
    rel_inserts = []
    for src, tgt, rtype in relations:
        rel_inserts.append({
            "archive_id": archive_id,
            "source_entity_name": entities[src]["name"],
            "target_entity_name": entities[tgt]["name"],
            "relation_type": rtype,
            "properties": {"note": "Core legacy connection"},
            "approval_status": "approved"
        })
    supabase.table("extracted_relationships").insert(rel_inserts).execute()
    print("Created Relationships")

    # 4. Insert Timeline Events
    timeline = [
        {"title": "Born", "year": 2000},
        {"title": "Started Teaching Career", "year": 2022},
        {"title": "Recognized as Teacher of the Year", "year": 2024},
        {"title": "Passed Away", "year": 2025}
    ]
    event_inserts = []
    for ev in timeline:
        event_inserts.append({
            "archive_id": archive_id,
            "title": ev["title"],
            "event_date": f"{ev['year']}-01-01T00:00:00Z",
            "approval_status": "approved"
        })
    supabase.table("timeline_events").insert(event_inserts).execute()
    print("Created Timeline")

    # 5. Insert Wisdom Lessons
    lessons = [
        {"title": "Patience is key", "text": "A good teacher knows that every student learns at their own pace."},
        {"title": "Education is more than books", "text": "He always believed that teaching character was just as important as teaching the curriculum."},
        {"title": "Never stop learning", "text": "Even as a teacher, he considered himself a lifelong student of the world."}
    ]
    lesson_inserts = []
    for ls in lessons:
        lesson_inserts.append({
            "archive_id": archive_id,
            "title": ls["title"],
            "lesson_text": ls["text"],
            "approval_status": "approved"
        })
    supabase.table("wisdom_lessons").insert(lesson_inserts).execute()
    print("Created Wisdom Lessons")

    # 6. Seed RAG Chunks
    rag_questions_text = [
        "Abhisheik was a dedicated teacher who primarily taught Mathematics.",
        "He began his teaching career in 2022 and quickly became known for his patience and unique teaching methods.",
        "In 2024, he was recognized as 'Teacher of the Year' by the local community for his outstanding contributions.",
        "He always emphasized that education goes beyond textbooks, focusing on building good character in his students."
    ]

    for text in rag_questions_text:
        emb = generate_embedding(text)
        supabase.table("knowledge_chunks").insert({
            "archive_id": archive_id,
            "content": text,
            "source_file_id": "Legacy Biography",
            "embedding": emb,
            "approval_status": "approved"
        }).execute()
    
    print("Created Knowledge Chunks")
    print(f"Successfully seeded archive {archive_id} for Abhisheik.")

if __name__ == "__main__":
    seed_abhisheik_archive()
