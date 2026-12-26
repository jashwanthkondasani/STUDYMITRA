from typing import List, Optional
from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import or_
from backend.app.models.job import JobApplication
from backend.app.schemas.job import JobApplicationCreate, JobApplicationUpdate, JobStatsResponse


class JobService:
    @staticmethod
    def get_jobs(
        db: Session,
        status: Optional[str] = None,
        applied_date: Optional[date] = None,
        q: Optional[str] = None,
    ) -> List[JobApplication]:
        query = db.query(JobApplication)

        if status:
            query = query.filter(JobApplication.status == status)
        if applied_date:
            query = query.filter(JobApplication.applied_date == applied_date)
        if q:
            pattern = f"%{q.strip()}%"
            query = query.filter(
                or_(
                    JobApplication.company_name.ilike(pattern),
                    JobApplication.role.ilike(pattern),
                    JobApplication.location.ilike(pattern),
                    JobApplication.notes.ilike(pattern),
                )
            )

        return query.order_by(JobApplication.applied_date.desc(), JobApplication.created_at.desc()).all()

    @staticmethod
    def get_job_by_id(db: Session, job_id: str) -> Optional[JobApplication]:
        return db.query(JobApplication).filter(JobApplication.id == job_id).first()

    @staticmethod
    def create_job(db: Session, job_in: JobApplicationCreate) -> JobApplication:
        job = JobApplication(
            company_name=job_in.company_name.strip(),
            role=(job_in.role or "").strip(),
            applied_date=job_in.applied_date or date.today(),
            status=(job_in.status or "applied").lower(),
            job_url=(job_in.job_url or "").strip(),
            location=(job_in.location or "").strip(),
            notes=(job_in.notes or "").strip(),
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        return job

    @staticmethod
    def update_job(db: Session, job_id: str, job_in: JobApplicationUpdate) -> Optional[JobApplication]:
        job = db.query(JobApplication).filter(JobApplication.id == job_id).first()
        if not job:
            return None

        update_data = job_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if isinstance(value, str):
                value = value.strip()
                if field == "status":
                    value = value.lower()
            setattr(job, field, value)

        db.commit()
        db.refresh(job)
        return job

    @staticmethod
    def delete_job(db: Session, job_id: str) -> bool:
        job = db.query(JobApplication).filter(JobApplication.id == job_id).first()
        if not job:
            return False
        db.delete(job)
        db.commit()
        return True

    @staticmethod
    def get_stats(db: Session) -> JobStatsResponse:
        all_jobs = db.query(JobApplication).all()
        today_date = date.today()

        counts = {
            "applied": 0,
            "assessment": 0,
            "interview": 0,
            "offer": 0,
            "rejected": 0,
        }
        today_count = 0
        for job in all_jobs:
            if job.applied_date == today_date:
                today_count += 1
            if job.status in counts:
                counts[job.status] += 1

        return JobStatsResponse(
            total=len(all_jobs),
            today=today_count,
            applied=counts["applied"],
            assessment=counts["assessment"],
            interview=counts["interview"],
            offer=counts["offer"],
            rejected=counts["rejected"],
        )
