"""Job status endpoint."""

from fastapi import APIRouter, HTTPException
from app.models.schemas import JobStatusResponse, ProcessingStatusEnum
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.get("/{job_id}", response_model=JobStatusResponse)
async def get_job_status(job_id: str):
    """Retrieve the current status of an ingestion job from Supabase."""
    try:
        from app.services.supabase_client import get_supabase
        client = get_supabase()
        result = client.table("ingestion_jobs").select("*").eq("id", job_id).single().execute()

        if not result.data:
            raise HTTPException(status_code=404, detail="Job not found")

        job = result.data
        return JobStatusResponse(
            job_id=job["id"],
            file_id=job["file_id"],
            archive_id=job["archive_id"],
            status=ProcessingStatusEnum(job["status"]),
            error_message=job.get("error_message"),
            started_at=job.get("started_at"),
            completed_at=job.get("completed_at"),
        )
    except HTTPException:
        raise
    except ConnectionError:
        raise HTTPException(status_code=503, detail="Supabase not configured. Running in offline mode.")
    except Exception as e:
        logger.error(f"Failed to fetch job {job_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
