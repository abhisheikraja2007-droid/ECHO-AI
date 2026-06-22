"""Export API to generate JSON archive manifests."""

from fastapi import APIRouter, HTTPException
from app.db.neo4j_setup import get_neo4j_driver
from app.services.supabase_client import get_supabase
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/export", tags=["Export"])

@router.get("/{archive_id}")
async def export_archive(archive_id: str):
    """Generates a complete JSON manifest of the archive's metadata and graph."""
    supa_client = get_supabase()
    
    # 1. Fetch Supabase Metadata
    archive_res = supa_client.table("archives").select("*").eq("id", archive_id).single().execute()
    if not archive_res.data:
        raise HTTPException(status_code=404, detail="Archive not found")
        
    files_res = supa_client.table("file_assets").select("file_name, file_type, created_at, storage_path, classification_level").eq("archive_id", archive_id).execute()
    
    # 2. Fetch Neo4j Graph Data
    driver = get_neo4j_driver()
    nodes = []
    links = []
    if driver:
        query = """
        MATCH (n:Entity {archive_id: $archive_id})
        OPTIONAL MATCH (n)-[r]->(m:Entity {archive_id: $archive_id})
        RETURN 
            collect(DISTINCT {id: n.id, name: n.name, label: head(labels(n)), props: n.properties}) AS nodes,
            collect(DISTINCT {source: n.id, target: m.id, type: type(r), props: r.properties}) AS links
        """
        try:
            with driver.session() as session:
                result = session.run(query, {"archive_id": archive_id})
                record = result.single()
                if record:
                    nodes = record["nodes"]
                    links = [l for l in record["links"] if l.get("target") is not None]
        except Exception as e:
            logger.error(f"Failed to fetch graph for export: {e}")

    # Compile Final Manifest
    manifest = {
        "version": "1.0",
        "archive_metadata": archive_res.data,
        "files": files_res.data or [],
        "knowledge_graph": {
            "nodes": nodes,
            "relationships": links
        }
    }

    return manifest
