from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class SubtaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    is_completed: bool = False
    order_index: int = 0

class SubtaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    is_completed: Optional[bool] = False
    order_index: Optional[int] = 0

class SubtaskUpdate(BaseModel):
    title: Optional[str] = None
    is_completed: Optional[bool] = None
    order_index: Optional[int] = None

class SubtaskResponse(SubtaskBase):
    id: str
    task_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = ""
    category: str = "General"
    priority: str = "medium"  # low, medium, high, urgent
    status: str = "todo"      # todo, in_progress, completed, deferred
    due_date: Optional[datetime] = None
    start_date: Optional[datetime] = None
    estimated_minutes: Optional[int] = None
    is_recurring: bool = False
    recurrence_rule: Optional[str] = None
    linked_note_id: Optional[str] = None
    linked_dsa_problem_id: Optional[str] = None

class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = ""
    category: Optional[str] = "General"
    priority: Optional[str] = "medium"
    status: Optional[str] = "todo"
    due_date: Optional[datetime] = None
    start_date: Optional[datetime] = None
    estimated_minutes: Optional[int] = None
    is_recurring: Optional[bool] = False
    recurrence_rule: Optional[str] = None
    linked_note_id: Optional[str] = None
    linked_dsa_problem_id: Optional[str] = None
    subtasks: Optional[List[SubtaskCreate]] = Field(default_factory=list)

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[datetime] = None
    start_date: Optional[datetime] = None
    estimated_minutes: Optional[int] = None
    is_recurring: Optional[bool] = None
    recurrence_rule: Optional[str] = None
    linked_note_id: Optional[str] = None
    linked_dsa_problem_id: Optional[str] = None

class TaskResponse(TaskBase):
    id: str
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    subtasks: List[SubtaskResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)

class TaskStatsResponse(BaseModel):
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    in_progress_tasks: int
    overdue_tasks: int
    due_today_tasks: int
    completion_rate: float
