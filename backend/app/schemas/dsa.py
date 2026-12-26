from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class DSAProblemBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    topic: str = Field(..., min_length=1, max_length=100)
    subtopic: Optional[str] = None
    difficulty: str = "Medium" # Easy, Medium, Hard
    platform: str = "LeetCode"
    problem_url: Optional[str] = None
    status: str = "not_started" # not_started, attempted, solved, needs_revision
    confidence_level: int = 3   # 1 to 5
    attempts_count: int = 0
    solution_approach: Optional[str] = None
    code_snippet: Optional[str] = None
    notes: Optional[str] = None
    companies: Optional[str] = None
    hints: Optional[str] = None
    time_complexity: Optional[str] = None
    space_complexity: Optional[str] = None
    next_revision_date: Optional[datetime] = None
    linked_note_id: Optional[str] = None

class DSAProblemCreate(DSAProblemBase):
    pass

class DSAProblemUpdate(BaseModel):
    title: Optional[str] = None
    topic: Optional[str] = None
    subtopic: Optional[str] = None
    difficulty: Optional[str] = None
    platform: Optional[str] = None
    problem_url: Optional[str] = None
    status: Optional[str] = None
    confidence_level: Optional[int] = None
    attempts_count: Optional[int] = None
    solution_approach: Optional[str] = None
    code_snippet: Optional[str] = None
    notes: Optional[str] = None
    companies: Optional[str] = None
    hints: Optional[str] = None
    time_complexity: Optional[str] = None
    space_complexity: Optional[str] = None
    next_revision_date: Optional[datetime] = None
    linked_note_id: Optional[str] = None

class DSAProblemResponse(DSAProblemBase):
    id: str
    solved_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class DSATopicStats(BaseModel):
    topic: str
    total_problems: int
    solved_problems: int
    attempted_problems: int
    revision_problems: int
    completion_rate: float

class DSAOverviewStats(BaseModel):
    total_problems: int
    solved_count: int
    attempted_count: int
    needs_revision_count: int
    completion_rate: float
    topics: List[DSATopicStats]
    weak_topics: List[str]
