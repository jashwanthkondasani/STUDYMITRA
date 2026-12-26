from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas.calendar import (
    CalendarEventCreate, CalendarEventUpdate, CalendarEventResponse,
    ConflictCheckResponse, AutoScheduleRequest, CheckConflictRequest
)
from backend.app.services.calendar_service import CalendarService

router = APIRouter(prefix="/api/calendar", tags=["Calendar & Study Scheduler"])

@router.get("", response_model=List[CalendarEventResponse])
def get_events(
    start_time: Optional[datetime] = Query(None, description="Filter events after start_time"),
    end_time: Optional[datetime] = Query(None, description="Filter events before end_time"),
    event_type: Optional[str] = Query(None, description="Filter by event_type"),
    db: Session = Depends(get_db)
):
    return CalendarService.get_events(
        db=db,
        start_time=start_time,
        end_time=end_time,
        event_type=event_type
    )

@router.post("", response_model=CalendarEventResponse, status_code=status.HTTP_201_CREATED)
def create_event(event_in: CalendarEventCreate, db: Session = Depends(get_db)):
    return CalendarService.create_event(db, event_in)

@router.post("/check-conflicts", response_model=ConflictCheckResponse)
def check_conflicts(
    req: CheckConflictRequest,
    db: Session = Depends(get_db)
):
    return CalendarService.check_conflicts(
        db=db,
        start_time=req.start_time,
        end_time=req.end_time,
        exclude_event_id=req.exclude_event_id
    )

@router.get("/{event_id}", response_model=CalendarEventResponse)
def get_event(event_id: str, db: Session = Depends(get_db)):
    event = CalendarService.get_event_by_id(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Calendar Event not found")
    return event

@router.put("/{event_id}", response_model=CalendarEventResponse)
def update_event(event_id: str, update_in: CalendarEventUpdate, db: Session = Depends(get_db)):
    event = CalendarService.update_event(db, event_id, update_in)
    if not event:
        raise HTTPException(status_code=404, detail="Calendar Event not found")
    return event

@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: str, db: Session = Depends(get_db)):
    deleted = CalendarService.delete_event(db, event_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Calendar Event not found")
    return None

@router.post("/auto-schedule", response_model=CalendarEventResponse)
def auto_schedule_revision(req: AutoScheduleRequest, db: Session = Depends(get_db)):
    event = CalendarService.auto_schedule_revision(
        db=db,
        problem_id=req.dsa_problem_id,
        preferred_date=req.preferred_date,
        duration_minutes=req.duration_minutes
    )
    if not event:
        raise HTTPException(status_code=404, detail="DSA Problem not found or slot could not be scheduled")
    return event
