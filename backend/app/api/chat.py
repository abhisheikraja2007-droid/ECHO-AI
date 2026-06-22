"""RAG Chat API."""

import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from openai import OpenAI
from app.services.rag import retrieve_context
from app.services.supabase_client import get_supabase
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/chat", tags=["Chat"])

class ChatRequest(BaseModel):
    archive_id: str
    user_id: str
    session_id: str | None = None
    question: str
    mode: str = "Direct Answer"
    save_history: bool = False
    is_researcher: bool = False

SYSTEM_PROMPT = """You are Project Echo, a highly respectful digital legacy archivist.
You must answer questions about the preserved individual using ONLY the context provided below.
DO NOT invent, fabricate, or hallucinate information.
If the provided context does not contain the answer, you must state exactly: "Not enough verified information".
Always cite your sources by referencing the [Source: filename] tags provided in the context.

Current Mode: {mode}

Context Retrieved from Knowledge Graph and Documents:
{context}
"""

@router.post("/ask")
async def ask_question(req: ChatRequest):
    """Processes a user's question, retrieves graph context, and generates an answer."""
    # 1. Retrieve hybrid context
    context = retrieve_context(req.archive_id, req.question, is_researcher=req.is_researcher)
    
    if not context:
        return {
            "answer": "Not enough verified information. No relevant documents or graph entities were found.",
            "sources": [],
            "confidence": "Low"
        }

    # 2. Call LLM
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return {
            "answer": f"Mock Answer in {req.mode} mode based on context:\n{context}",
            "sources": ["Mock Source"],
            "confidence": "Medium"
        }

    client = OpenAI(api_key=api_key)
    prompt = SYSTEM_PROMPT.format(mode=req.mode, context=context)

    try:
        completion = client.chat.completions.create(
            model="gpt-4o-2024-08-06",
            messages=[
                {"role": "system", "content": prompt},
                {"role": "user", "content": req.question}
            ],
            temperature=0.2 # Keep it strictly deterministic to prevent hallucinations
        )
        answer = completion.choices[0].message.content
        
        # Determine confidence (Basic heuristic for MVP: did it fallback?)
        confidence = "High"
        if "Not enough verified information" in answer:
            confidence = "Low"

        # Save History if opted in
        session_id = req.session_id
        if req.save_history:
            supa_client = get_supabase()
            if not session_id:
                # Create session
                res = supa_client.table("chat_sessions").insert({
                    "archive_id": req.archive_id,
                    "user_id": req.user_id,
                    "title": req.question[:50]
                }).execute()
                if res.data:
                    session_id = res.data[0]["id"]
            
            if session_id:
                # Save user message
                supa_client.table("chat_messages").insert({
                    "session_id": session_id,
                    "role": "user",
                    "content": req.question
                }).execute()
                # Save AI message
                supa_client.table("chat_messages").insert({
                    "session_id": session_id,
                    "role": "assistant",
                    "content": answer,
                    "confidence_label": confidence
                }).execute()

        return {
            "answer": answer,
            "session_id": session_id,
            "confidence": confidence,
            "sources": ["Parsed from LLM output for MVP"] 
        }

    except Exception as e:
        logger.error(f"Chat generation failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to generate answer")
