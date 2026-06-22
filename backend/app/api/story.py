"""Storytelling & TTS API."""

import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from openai import OpenAI
from app.services.rag import retrieve_context
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/story", tags=["Storytelling"])

class StoryRequest(BaseModel):
    archive_id: str
    topic: str

class TTSRequest(BaseModel):
    text: str

STORY_PROMPT = """You are a respectful digital narrator for Project Echo.
Write a 1-2 minute spoken narrative script about the following topic: {topic}.
Use ONLY the context provided below. DO NOT invent information.
If there is not enough context, politely state that in the script.
Make it sound natural, empathetic, and respectful, suitable for an audio biography.

Context from Knowledge Graph:
{context}
"""

@router.post("/generate")
async def generate_story(req: StoryRequest):
    """Generates a narrative script based on graph context."""
    context = retrieve_context(req.archive_id, req.topic)
    
    if not context:
        return {"script": f"I don't have enough verified information in the archive to tell a story about {req.topic}."}

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return {"script": f"[Mock Audio Script for {req.topic}]\n\nBased on the archive, this is a beautiful memory. (Add your OpenAI key to generate real scripts)."}

    client = OpenAI(api_key=api_key)
    prompt = STORY_PROMPT.format(topic=req.topic, context=context)

    try:
        completion = client.chat.completions.create(
            model="gpt-4o-2024-08-06",
            messages=[
                {"role": "system", "content": prompt}
            ],
            temperature=0.4
        )
        script = completion.choices[0].message.content
        return {"script": script}
    except Exception as e:
        logger.error(f"Story generation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate story script")


@router.post("/tts")
async def text_to_speech(req: TTSRequest):
    """Streams generic TTS audio using OpenAI."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="OpenAI API key missing for TTS")

    client = OpenAI(api_key=api_key)
    
    try:
        # We use a generic voice ('alloy') intentionally to prevent voice cloning
        response = client.audio.speech.create(
            model="tts-1",
            voice="alloy",
            input=req.text
        )
        
        return StreamingResponse(response.iter_bytes(), media_type="audio/mpeg")
    except Exception as e:
        logger.error(f"TTS streaming failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to stream audio")
