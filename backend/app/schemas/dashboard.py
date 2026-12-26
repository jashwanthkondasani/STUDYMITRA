from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from backend.app.schemas.task import TaskResponse
from backend.app.schemas.note import NoteSummary
from backend.app.schemas.job import JobApplicationResponse

class DashboardStatsResponse(BaseModel):
    greeting: str
    focus_quote: str
    total_notes: int
    total_tasks: int
    tasks_due_today: List[TaskResponse]
    overdue_tasks: List[TaskResponse]
    in_progress_tasks: List[TaskResponse]
    recent_notes: List[NoteSummary]
    focus_task: Optional[TaskResponse] = None
    task_counts_by_priority: Dict[str, int]
    task_counts_by_status: Dict[str, int]
    completion_rate: float
    dsa_overview: Dict[str, int] # e.g. {"solved": 12, "attempted": 5, "revision_needed": 3}
    jobs_overview: Dict[str, int] = Field(default_factory=dict)
    recent_jobs: List[JobApplicationResponse] = Field(default_factory=list)
