from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta
from typing import Dict, Any

from backend.app.database import get_db
from backend.app.schemas.ai import AIChatRequest, AIChatResponse, AIStructuredPlan
from backend.app.services.ai_service import AIService
from backend.app.models.note import Note, Folder
from backend.app.models.calendar import CalendarEvent
from backend.app.models.task import Task
from backend.app.schemas.note import NoteResponse
from backend.app.schemas.calendar import CalendarEventResponse
from backend.app.schemas.task import TaskResponse

router = APIRouter(prefix="/api/ai", tags=["AI Assistant"])

@router.post("/chat", response_model=AIChatResponse)
async def chat_with_ai(
    req: AIChatRequest,
    db: Session = Depends(get_db)
):
    """Chat with AI Assistant using OpenAI GPT (or high-accuracy built-in engine)."""
    return await AIService.chat(req, db)

@router.post("/apply-plan-to-calendar")
def apply_plan_to_calendar(
    plan: AIStructuredPlan,
    db: Session = Depends(get_db)
):
    """Automatically schedules all milestone checks from the plan into the calendar."""
    created_events = []
    now = datetime.now(timezone.utc)

    for m in plan.calendar_milestones:
        try:
            m_date = datetime.strptime(m.scheduled_date, "%Y-%m-%d").date()
            start_time = datetime.combine(m_date, datetime.min.time()).replace(hour=9, minute=0, tzinfo=timezone.utc)
            end_time = start_time + timedelta(minutes=m.duration_minutes)

            event = CalendarEvent(
                title=m.title,
                description=f"Automated Milestone for {plan.title}. Total days: {plan.total_days}.",
                event_type=m.event_type,
                start_time=start_time,
                end_time=end_time,
                color="#8b5cf6" if "Milestone" in m.title else "#3b82f6"
            )
            db.add(event)
            created_events.append(m.title)
        except Exception as e:
            print(f"Error creating milestone event {m.title}: {e}")

    db.commit()
    return {
        "status": "success",
        "message": f"Successfully scheduled {len(created_events)} milestone events in your calendar!",
        "events": created_events
    }

@router.post("/save-plan-to-notes", response_model=NoteResponse)
def save_plan_to_notes(
    plan: AIStructuredPlan,
    db: Session = Depends(get_db)
):
    """Saves the complete structured study plan as a persistent workspace note."""
    study_folder = db.query(Folder).filter(Folder.name == "Study").first()
    folder_id = study_folder.id if study_folder else None

    # Construct complete Markdown
    content = f"""# {plan.title}

> **Timeline**: {plan.start_date} to {plan.end_date} ({plan.total_days} Days)  
> **Commitment**: {plan.daily_hours_recommended}  
> **Status**: Active Preparation

---

## 🎯 Strategic Phases

"""
    for phase in plan.phases:
        content += f"### {phase.name} ({phase.days})\n"
        content += f"- **Date Range**: `{phase.dates}`\n"
        content += f"- **Focus**: {phase.summary}\n"
        content += "- **Key Milestones**:\n"
        for m in phase.milestones:
            content += f"  - {m}\n"
        content += "\n"

    content += "--- \n\n## 🗓️ Weekly Schedule & Curated Problem Sprints\n\n"
    for w in plan.weeks:
        content += f"### Week {w.week}: {w.topic}\n"
        content += f"- **Dates**: `{w.dates}` | **Time**: `{w.daily_hours}`\n"
        content += f"- **Problems**: {', '.join(w.problems)}\n"
        content += f"- **Action**: {w.key_action}\n\n"

    content += "--- \n\n## ⏰ Daily Routine\n\n"
    for slot in plan.daily_schedule:
        content += f"- **{slot.time_slot}**: {slot.focus} ({slot.duration_mins}m) — {slot.details}\n"

    note = Note(
        title=plan.title,
        content=content,
        folder_id=folder_id,
        tags=["ai-plan", "study-roadmap", "90-days", "dsa"],
        is_pinned=True,
        is_favorite=True
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note

@router.post("/import-plan-tasks")
def import_plan_tasks(
    plan: AIStructuredPlan,
    db: Session = Depends(get_db)
):
    """Imports plan action items into the user's tasks board."""
    now = datetime.now(timezone.utc)
    created_tasks = []

    for item in plan.task_items:
        task = Task(
            title=item.title,
            category=item.category,
            priority=item.priority,
            status="pending",
            due_date=now + timedelta(days=7),
            estimated_minutes=45
        )
        db.add(task)
        created_tasks.append(item.title)

    db.commit()
    return {
        "status": "success",
        "message": f"Added {len(created_tasks)} action items to your Tasks board!",
        "tasks": created_tasks
    }
