"""Echo AI Worker - FastAPI Application Entry Point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.ingest import router as ingest_router
from app.api.jobs import router as jobs_router
from app.api.review import router as review_router
from app.api.wisdom import router as wisdom_router
from app.api.chat import router as chat_router
from app.api.graph import router as graph_router
from app.api.story import router as story_router
from app.api.export import router as export_router
from app.api.demo import router as demo_router
from app.core.logging import get_logger

logger = get_logger(__name__)

app = FastAPI(
    title="Echo AI Worker",
    description=(
        "AI ingestion microservice for Project Echo – Echo Eternity. "
        "Handles document text extraction, image OCR, and audio transcription. "
        "Processes files into normalized KnowledgeChunks for downstream embedding and RAG."
    ),
    version="0.2.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(ingest_router)
app.include_router(jobs_router)
app.include_router(review_router)
app.include_router(wisdom_router)
app.include_router(chat_router)
app.include_router(graph_router)
app.include_router(story_router)
app.include_router(export_router)
app.include_router(demo_router)


@app.get("/health", tags=["System"])
def health_check():
    """Basic health check for the AI worker."""
    return {"status": "healthy", "service": "echo-ai-worker", "version": "0.2.0"}


@app.on_event("startup")
async def startup_event():
    logger.info("Echo AI Worker starting up...")


@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Echo AI Worker shutting down...")
