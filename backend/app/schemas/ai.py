from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ChatMessagePayload(BaseModel):
    role: str # "user" or "assistant" or "system"
    content: str

class AIChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[ChatMessagePayload]] = Field(default_factory=list)
    api_key: Optional[str] = None
    model: Optional[str] = "gpt-4o-mini"
    target_days: Optional[int] = 90

class AIPlanPhase(BaseModel):
    name: str
    days: str
    dates: str
    summary: str
    milestones: List[str]

class AIWeeklyPlan(BaseModel):
    week: int
    dates: str
    topic: str
    problems: List[str]
    daily_hours: str
    key_action: str

class AIDailySlot(BaseModel):
    time_slot: str
    focus: str
    duration_mins: int
    details: str

class AICalendarMilestone(BaseModel):
    title: str
    date_offset_days: int
    scheduled_date: str
    event_type: str = "study_session"
    duration_minutes: int = 60

class AITaskItem(BaseModel):
    title: str
    category: str = "DSA"
    priority: str = "high"

class AIStructuredPlan(BaseModel):
    title: str
    total_days: int
    start_date: str
    end_date: str
    daily_hours_recommended: str
    phases: List[AIPlanPhase]
    weeks: List[AIWeeklyPlan]
    daily_schedule: List[AIDailySlot]
    calendar_milestones: List[AICalendarMilestone]
    task_items: List[AITaskItem]

class AIChatResponse(BaseModel):
    reply: str
    model_used: str
    is_live_gpt: bool
    plan: Optional[AIStructuredPlan] = None
