"""Graph Data Visualization API."""

from fastapi import APIRouter, HTTPException
from app.services.supabase_client import get_supabase
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/graph", tags=["Graph Visualization"])

@router.get("/{archive_id}")
async def get_graph_data(archive_id: str):
    """Fetches all nodes and relationships for a specific archive to render in the UI."""
    supabase = get_supabase()
    if not supabase:
        raise HTTPException(status_code=503, detail="Supabase offline")

    try:
        response = supabase.rpc("get_archive_graph", {"query_archive_id": archive_id}).execute()
        data = response.data
        if not data:
            return {"nodes": [], "links": []}
        
        # Supabase RPC returns a dictionary {"nodes": [...], "edges": [...]}
        # We'll map "edges" to "links" for frontend compatibility if needed, 
        # though our prompt said map edges to "source, target, label" which we did in RPC.
        return {
            "nodes": data.get("nodes", []),
            "links": data.get("edges", [])
        }
    except Exception as e:
        logger.error(f"Graph fetch failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch graph data")


@router.get("/{archive_id}/timeline")
async def get_timeline_data(archive_id: str):
    """Fetches chronological events from the Postgres timeline_events table."""
    supabase = get_supabase()
    if not supabase:
        raise HTTPException(status_code=503, detail="Supabase offline")

    try:
        response = supabase.table("timeline_events").select("*").eq("archive_id", archive_id).eq("approval_status", "approved").order("event_date", nullsfirst=False).execute()
        return {"events": response.data}
    except Exception as e:
        logger.error(f"Timeline fetch failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch timeline data")
