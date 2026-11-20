"""Export API to generate JSON archive manifests."""

from fastapi import APIRouter, HTTPException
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
    
    # 2. Fetch Postgres Graph Data
    nodes = []
    links = []
    try:
        nodes_res = supa_client.table("extracted_entities").select("id, name, entity_type, properties").eq("archive_id", archive_id).eq("status", "approved").execute()
        links_res = supa_client.table("extracted_relationships").select("id, source_entity_name, target_entity_name, relation_type, properties").eq("archive_id", archive_id).eq("status", "approved").execute()
        
        if nodes_res.data:
            for n in nodes_res.data:
                nodes.append({
                    "id": n["id"],
                    "name": n["name"],
                    "label": n["entity_type"],
                    "props": n["properties"]
                })
                
        if links_res.data:
            for r in links_res.data:
                links.append({
                    "source": r["source_entity_name"],
                    "target": r["target_entity_name"],
                    "type": r["relation_type"],
                    "props": r["properties"]
                })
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
