"""Wisdom Summary Generation API."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.supabase_client import get_supabase
from app.core.logging import get_logger
import json
import os
from openai import OpenAI

logger = get_logger(__name__)
router = APIRouter(prefix="/wisdom", tags=["Wisdom"])

class WisdomRequest(BaseModel):
    archive_id: str
    summary_type: str # "Key Life Lessons", "Career Insights", "Family Values", "Timeline"

PROMPT_MAP = {
    "Key Life Lessons": "Summarize the key life lessons learned by the individuals in this archive based on the following extracted graph data. Cite specific lessons.",
    "Career Insights": "Provide career insights, professional achievements, and skills demonstrated by the individuals in this graph data.",
    "Family Values": "Identify the core family values, traditions, and relationship dynamics from this graph data.",
    "Timeline": "Create a chronological timeline of major events, decisions, and achievements from this graph data."
}

@router.post("/generate")
async def generate_wisdom_summary(req: WisdomRequest):
    """Generates a wisdom summary by querying the Postgres graph and summarizing with an LLM."""
    if req.summary_type not in PROMPT_MAP:
        raise HTTPException(status_code=400, detail="Invalid summary type")
        
    supabase = get_supabase()
    if not supabase:
        raise HTTPException(status_code=503, detail="Supabase offline")

    # 1. Fetch relevant subgraph
    try:
        response = supabase.rpc("get_archive_graph", {"query_archive_id": req.archive_id}).execute()
        graph_data = response.data
    except Exception as e:
        logger.error(f"Supabase query failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch graph data")

    if not graph_data or (not graph_data.get("nodes") and not graph_data.get("edges")):
        return {"status": "success", "content": "Not enough approved data in the archive yet to generate a summary."}

    # 2. Ask LLM to summarize
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        # Mock response for testing without API key
        return {"status": "success", "content": "Mock Wisdom Summary: " + PROMPT_MAP[req.summary_type]}

    client = OpenAI(api_key=api_key)
    system_prompt = f"You are a compassionate archivist. {PROMPT_MAP[req.summary_type]}\n\nNever state uncertain interpretations as facts. Always show confidence levels and reference the specific nodes."
    
    try:
        completion = client.chat.completions.create(
            model="gpt-4o-2024-08-06",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": "Graph Data:\n" + json.dumps(graph_data, default=str)}
            ],
            temperature=0.3
        )
        content = completion.choices[0].message.content
        
        # 3. Cache in Supabase
        # Check if table exists (assumes wisdom_summaries table exists from earlier phases)
        supabase.table("wisdom_summaries").insert({
            "archive_id": req.archive_id,
            "summary_type": req.summary_type,
            "content": {"text": content},
            "confidence": 0.9
        }).execute()

        return {"status": "success", "content": content}
    except Exception as e:
        logger.error(f"LLM Wisdom generation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate wisdom summary")
