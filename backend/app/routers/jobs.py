from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas.job import (
    JobApplicationCreate,
    JobApplicationUpdate,
    JobApplicationResponse,
    JobStatsResponse,
)
from backend.app.services.job_service import JobService

router = APIRouter(prefix="/api/jobs", tags=["Job Hunt"])


@router.get("", response_model=List[JobApplicationResponse])
def list_jobs(
    status: Optional[str] = Query(None, description="Filter by status"),
    applied_date: Optional[date] = Query(None, description="Filter by applied date (YYYY-MM-DD)"),
    q: Optional[str] = Query(None, description="Search by company, role, location, or notes"),
    db: Session = Depends(get_db),
):
    return JobService.get_jobs(db=db, status=status, applied_date=applied_date, q=q)


@router.get("/stats", response_model=JobStatsResponse)
def get_job_stats(db: Session = Depends(get_db)):
    return JobService.get_stats(db)


@router.post("", response_model=JobApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_job(job_in: JobApplicationCreate, db: Session = Depends(get_db)):
    return JobService.create_job(db, job_in)


@router.put("/{job_id}", response_model=JobApplicationResponse)
def update_job(job_id: str, job_in: JobApplicationUpdate, db: Session = Depends(get_db)):
    job = JobService.update_job(db, job_id, job_in)
    if not job:
        raise HTTPException(status_code=404, detail="Job application not found")
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: str, db: Session = Depends(get_db)):
    deleted = JobService.delete_job(db, job_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Job application not found")
    return None
