from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class CalendarEventBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = ""
    event_type: str = "study_session" # study_session, revision, dsa_practice, deadline, routine
    start_time: datetime
    end_time: datetime
    is_all_day: bool = False
    color: Optional[str] = "#6366f1"
    linked_task_id: Optional[str] = None
    linked_note_id: Optional[str] = None
    linked_dsa_problem_id: Optional[str] = None

class CalendarEventCreate(CalendarEventBase):
    pass

class CalendarEventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    event_type: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    is_all_day: Optional[bool] = None
    color: Optional[str] = None
    linked_task_id: Optional[str] = None
    linked_note_id: Optional[str] = None
    linked_dsa_problem_id: Optional[str] = None

class CalendarEventResponse(CalendarEventBase):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class CheckConflictRequest(BaseModel):
    start_time: datetime
    end_time: datetime
    exclude_event_id: Optional[str] = None

class ConflictCheckResponse(BaseModel):
    has_conflict: bool
    conflicting_events: List[CalendarEventResponse]

class AutoScheduleRequest(BaseModel):
    dsa_problem_id: str
    preferred_date: Optional[datetime] = None
    duration_minutes: int = 45
