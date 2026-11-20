"""Review Queue API endpoints."""

from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from app.services.supabase_client import get_supabase
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/review", tags=["Review Queue"])

class ApprovalRequest(BaseModel):
    item_id: str
    item_type: str # "entity" or "relationship"

@router.post("/approve")
async def approve_extraction(req: ApprovalRequest, background_tasks: BackgroundTasks):
    """Approve an extraction."""
    client = get_supabase()
    
    if req.item_type == "entity":
        # Fetch from Supabase
        result = client.table("extracted_entities").select("*").eq("id", req.item_id).single().execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Entity not found")
        
        entity = result.data
        
        # Update Status
        client.table("extracted_entities").update({"status": "approved"}).eq("id", req.item_id).execute()
        
        return {"status": "success", "message": "Entity approved"}

    elif req.item_type == "relationship":
        result = client.table("extracted_relationships").select("*").eq("id", req.item_id).single().execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Relationship not found")
            
        rel = result.data
        client.table("extracted_relationships").update({"status": "approved"}).eq("id", req.item_id).execute()
        
        return {"status": "success", "message": "Relationship approved"}
    
    else:
        raise HTTPException(status_code=400, detail="Invalid item_type")

@router.post("/reject")
async def reject_extraction(req: ApprovalRequest):
    """Reject an extraction."""
    client = get_supabase()
    table = "extracted_entities" if req.item_type == "entity" else "extracted_relationships"
    
    try:
        client.table(table).update({"status": "rejected"}).eq("id", req.item_id).execute()
        return {"status": "success", "message": f"{req.item_type} rejected"}
    except Exception as e:
        logger.error(f"Failed to reject {req.item_type} {req.item_id}: {e}")
        raise HTTPException(status_code=500, detail="Rejection failed")
