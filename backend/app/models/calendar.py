import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

def utc_now():
    return datetime.now(timezone.utc)

class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    event_type = Column(String(50), nullable=False, default="study_session", index=True) # study_session, revision, dsa_practice, deadline, routine
    start_time = Column(DateTime, nullable=False, index=True)
    end_time = Column(DateTime, nullable=False, index=True)
    is_all_day = Column(Boolean, default=False, nullable=False)
    color = Column(String(20), nullable=True, default="#6366f1")
    linked_task_id = Column(String(36), ForeignKey("tasks.id", ondelete="SET NULL"), nullable=True)
    linked_note_id = Column(String(36), ForeignKey("notes.id", ondelete="SET NULL"), nullable=True)
    linked_dsa_problem_id = Column(String(36), ForeignKey("dsa_problems.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    linked_task = relationship("Task", foreign_keys=[linked_task_id])
    linked_note = relationship("Note", foreign_keys=[linked_note_id])
    linked_dsa_problem = relationship("DSAProblem", foreign_keys=[linked_dsa_problem_id])
