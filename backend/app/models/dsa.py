import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

def utc_now():
    return datetime.now(timezone.utc)

class DSAProblem(Base):
    __tablename__ = "dsa_problems"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False, index=True)
    topic = Column(String(100), nullable=False, index=True) # e.g. Arrays, Binary Search, Trees, DP
    subtopic = Column(String(100), nullable=True)           # e.g. Two Pointers, BS on Answer
    difficulty = Column(String(20), nullable=False, index=True) # Easy, Medium, Hard
    platform = Column(String(50), nullable=False, default="LeetCode") # LeetCode, GFG, CodeStudio
    problem_url = Column(String(500), nullable=True)
    status = Column(String(30), nullable=False, default="not_started", index=True) # not_started, attempted, solved, needs_revision
    confidence_level = Column(Integer, default=3, nullable=False) # 1 to 5
    attempts_count = Column(Integer, default=0, nullable=False)
    solution_approach = Column(Text, nullable=True) # e.g. "Two pointers scanning from left & right"
    code_snippet = Column(Text, nullable=True)      # Solution implementation
    notes = Column(Text, nullable=True)             # Personal pitfalls & takeaways
    next_revision_date = Column(DateTime, nullable=True, index=True)
    solved_at = Column(DateTime, nullable=True)
    companies = Column(String(255), nullable=True) # e.g. "Amazon, Meta, Google"
    hints = Column(Text, nullable=True)             # e.g. "Hint 1: ... | Hint 2: ..."
    time_complexity = Column(String(50), nullable=True) # e.g. "O(N)"
    space_complexity = Column(String(50), nullable=True) # e.g. "O(1)"
    linked_note_id = Column(String(36), ForeignKey("notes.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    linked_note = relationship("Note", foreign_keys=[linked_note_id])
