from typing import Optional, List
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from sqlalchemy import or_
from backend.app.models.calendar import CalendarEvent
from backend.app.models.dsa import DSAProblem
from backend.app.schemas.calendar import CalendarEventCreate, CalendarEventUpdate, ConflictCheckResponse

def utc_now():
    return datetime.now(timezone.utc)

class CalendarService:
    @staticmethod
    def check_conflicts(
        db: Session,
        start_time: datetime,
        end_time: datetime,
        exclude_event_id: Optional[str] = None
    ) -> ConflictCheckResponse:
        query = db.query(CalendarEvent).filter(
            CalendarEvent.start_time < end_time,
            CalendarEvent.end_time > start_time
        )
        if exclude_event_id:
            query = query.filter(CalendarEvent.id != exclude_event_id)

        conflicts = query.all()
        return ConflictCheckResponse(
            has_conflict=len(conflicts) > 0,
            conflicting_events=conflicts
        )

    @staticmethod
    def create_event(db: Session, event_in: CalendarEventCreate) -> CalendarEvent:
        event = CalendarEvent(
            title=event_in.title.strip(),
            description=event_in.description or "",
            event_type=event_in.event_type or "study_session",
            start_time=event_in.start_time,
            end_time=event_in.end_time,
            is_all_day=event_in.is_all_day,
            color=event_in.color or "#6366f1",
            linked_task_id=event_in.linked_task_id,
            linked_note_id=event_in.linked_note_id,
            linked_dsa_problem_id=event_in.linked_dsa_problem_id,
            created_at=utc_now(),
            updated_at=utc_now()
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event

    @staticmethod
    def get_events(
        db: Session,
        start_time: Optional[datetime] = None,
        end_time: Optional[datetime] = None,
        event_type: Optional[str] = None
    ) -> List[CalendarEvent]:
        query = db.query(CalendarEvent)

        if start_time:
            query = query.filter(CalendarEvent.end_time >= start_time)
        if end_time:
            query = query.filter(CalendarEvent.start_time <= end_time)
        if event_type:
            query = query.filter(CalendarEvent.event_type == event_type)

        return query.order_by(CalendarEvent.start_time.asc()).all()

    @staticmethod
    def get_event_by_id(db: Session, event_id: str) -> Optional[CalendarEvent]:
        return db.query(CalendarEvent).filter(CalendarEvent.id == event_id).first()

    @staticmethod
    def update_event(db: Session, event_id: str, update_in: CalendarEventUpdate) -> Optional[CalendarEvent]:
        event = db.query(CalendarEvent).filter(CalendarEvent.id == event_id).first()
        if not event:
            return None

        update_data = update_in.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(event, key, value)

        event.updated_at = utc_now()
        db.commit()
        db.refresh(event)
        return event

    @staticmethod
    def delete_event(db: Session, event_id: str) -> bool:
        event = db.query(CalendarEvent).filter(CalendarEvent.id == event_id).first()
        if not event:
            return False
        db.delete(event)
        db.commit()
        return True

    @staticmethod
    def auto_schedule_revision(
        db: Session,
        problem_id: str,
        preferred_date: Optional[datetime] = None,
        duration_minutes: int = 45
    ) -> Optional[CalendarEvent]:
        problem = db.query(DSAProblem).filter(DSAProblem.id == problem_id).first()
        if not problem:
            return None

        # Determine target date
        if preferred_date:
            target_start = preferred_date
        elif problem.next_revision_date:
            target_start = problem.next_revision_date
        else:
            target_start = utc_now() + timedelta(days=1)

        # Snap to 10:00 AM if not set
        target_start = target_start.replace(hour=10, minute=0, second=0, microsecond=0)

        # Look for open slot between 9 AM and 7 PM for up to 5 days
        slot_found = False
        duration = timedelta(minutes=duration_minutes)

        for day_offset in range(5):
            day_candidate = target_start + timedelta(days=day_offset)
            for hour in range(9, 19):
                slot_start = day_candidate.replace(hour=hour, minute=0)
                slot_end = slot_start + duration

                conflicts = CalendarService.check_conflicts(db, slot_start, slot_end)
                if not conflicts.has_conflict:
                    target_start = slot_start
                    slot_found = True
                    break
            if slot_found:
                break

        event = CalendarEvent(
            title=f"Spaced Revision: {problem.title}",
            description=f"Topic: {problem.topic} | Difficulty: {problem.difficulty}. Review approach and re-solve cleanly.",
            event_type="revision",
            start_time=target_start,
            end_time=target_start + duration,
            is_all_day=False,
            color="#10b981", # Emerald
            linked_dsa_problem_id=problem.id,
            linked_note_id=problem.linked_note_id,
            created_at=utc_now(),
            updated_at=utc_now()
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event
