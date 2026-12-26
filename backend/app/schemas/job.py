from typing import Optional
from datetime import date, datetime
from pydantic import BaseModel, Field, ConfigDict


class JobApplicationCreate(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=255)
    role: Optional[str] = Field(default="", max_length=255)
    applied_date: Optional[date] = None
    status: Optional[str] = "applied"
    job_url: Optional[str] = ""
    location: Optional[str] = ""
    notes: Optional[str] = ""


class JobApplicationUpdate(BaseModel):
    company_name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    role: Optional[str] = None
    applied_date: Optional[date] = None
    status: Optional[str] = None
    job_url: Optional[str] = None
    location: Optional[str] = None
    notes: Optional[str] = None


class JobApplicationResponse(BaseModel):
    id: str
    company_name: str
    role: str
    applied_date: date
    status: str
    job_url: Optional[str] = ""
    location: Optional[str] = ""
    notes: Optional[str] = ""
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class JobStatsResponse(BaseModel):
    total: int
    today: int
    applied: int
    assessment: int
    interview: int
    offer: int
    rejected: int
