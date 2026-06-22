"""Seed script to populate Demo Data for Dr. Meera Raman in Neo4j."""

import os
import uuid
import json
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()

NEO4J_URI = os.getenv("NEO4J_URI", "bolt://localhost:7687")
NEO4J_USER = os.getenv("NEO4J_USER", "neo4j")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD", "password")

# Use a mock archive ID for the demo
DEMO_ARCHIVE_ID = "00000000-0000-0000-0000-000000000001"

def seed_demo_data():
    driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))
    
    try:
        with driver.session() as session:
            # 1. Clear existing demo data
            session.run("MATCH (n:Entity {archive_id: $aid}) DETACH DELETE n", aid=DEMO_ARCHIVE_ID)
            
            # 2. Define Entities
            entities = [
                {"type": "Person", "name": "Dr. Meera Raman", "props": {"description": "A pioneering educator and mother.", "birth_year": 1955}},
                {"type": "Location", "name": "Chennai", "props": {"description": "Where she spent her early career and raised her family."}},
                {"type": "Location", "name": "London", "props": {"description": "Moved here for her PhD in 1982."}},
                {"type": "Profession", "name": "Professor of Literature", "props": {}},
                {"type": "Lesson", "name": "Leadership through Empathy", "props": {"description": "Always listen before you speak.", "date": "1998"}},
                {"type": "Event", "name": "Published First Book", "props": {"date": "1995-10-15", "description": "'Voices of the Coromandel' published by Penguin."}},
                {"type": "Event", "name": "Moved to London", "props": {"date": "1982"}},
                {"type": "Memory", "name": "The Monsoon of '92", "props": {"date": "1992", "description": "Rescuing the stray puppies from the flooded street in T. Nagar."}},
                {"type": "Family Member", "name": "Arjun Raman", "props": {"description": "Her eldest son."}},
                {"type": "Cultural Tradition", "name": "Margazhi Music Festival", "props": {"description": "Attending early morning Carnatic concerts every December."}}
            ]
            
            # Insert Entities
            for e in entities:
                query = f"""
                CREATE (n:Entity:{e['type']} {{
                    id: $id,
                    archive_id: $aid,
                    name: $name,
                    properties: $props
                }})
                """
                session.run(query, {
                    "id": str(uuid.uuid4()),
                    "aid": DEMO_ARCHIVE_ID,
                    "name": e["name"],
                    "props": json.dumps(e["props"])
                })
                
            # 3. Define Relationships
            rels = [
                ("Dr. Meera Raman", "LIVED_IN", "Chennai", {"years": "1955-1982, 1986-2023"}),
                ("Dr. Meera Raman", "LIVED_IN", "London", {"years": "1982-1986"}),
                ("Dr. Meera Raman", "WORKED_AS", "Professor of Literature", {}),
                ("Dr. Meera Raman", "TAUGHT", "Leadership through Empathy", {}),
                ("Dr. Meera Raman", "ACHIEVED", "Published First Book", {}),
                ("Dr. Meera Raman", "EXPERIENCED", "Moved to London", {}),
                ("Dr. Meera Raman", "EXPERIENCED", "The Monsoon of '92", {}),
                ("Arjun Raman", "FAMILY_OF", "Dr. Meera Raman", {"relation": "Son"}),
                ("Dr. Meera Raman", "CELEBRATED", "Margazhi Music Festival", {}),
                ("The Monsoon of '92", "HAPPENED_AT", "Chennai", {})
            ]
            
            # Insert Relationships
            for source, rel, target, props in rels:
                query = f"""
                MATCH (a:Entity {{name: $source, archive_id: $aid}})
                MATCH (b:Entity {{name: $target, archive_id: $aid}})
                CREATE (a)-[r:{rel}]->(b)
                SET r.id = $id, r.properties = $props
                """
                session.run(query, {
                    "source": source,
                    "target": target,
                    "aid": DEMO_ARCHIVE_ID,
                    "id": str(uuid.uuid4()),
                    "props": json.dumps(props)
                })
                
        print("Demo data seeded successfully for Dr. Meera Raman!")
    except Exception as e:
        print(f"Error seeding demo data: {e}")
    finally:
        driver.close()

if __name__ == "__main__":
    seed_demo_data()
