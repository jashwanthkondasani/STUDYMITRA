from datetime import datetime, date, time, timezone
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from backend.app.models.note import Note, Folder
from backend.app.models.task import Task
from backend.app.models.dsa import DSAProblem
from backend.app.models.job import JobApplication
from backend.app.schemas.dashboard import DashboardStatsResponse
from backend.app.schemas.note import NoteSummary

class DashboardService:
    @staticmethod
    def get_dashboard_stats(db: Session) -> DashboardStatsResponse:
        now = datetime.now()
        hour = now.hour
        if 5 <= hour < 12:
            greeting = "Good morning"
        elif 12 <= hour < 17:
            greeting = "Good afternoon"
        else:
            greeting = "Good evening"

        today_start = datetime.combine(date.today(), time.min)
        today_end = datetime.combine(date.today(), time.max)

        # Active Notes
        total_notes = db.query(Note).filter(Note.is_deleted == False).count()

        # Recent 5 notes
        recent_notes_raw = (
            db.query(Note)
            .filter(Note.is_deleted == False)
            .order_by(Note.updated_at.desc())
            .limit(5)
            .all()
        )

        recent_notes = []
        for n in recent_notes_raw:
            snippet = n.content[:120].strip() if n.content else "No content yet"
            folder_name = n.folder.name if n.folder else None
            folder_color = n.folder.color if n.folder else None
            recent_notes.append(
                NoteSummary(
                    id=n.id,
                    title=n.title,
                    snippet=snippet,
                    folder_id=n.folder_id,
                    folder_name=folder_name,
                    folder_color=folder_color,
                    tags=n.tags or [],
                    is_pinned=n.is_pinned,
                    is_favorite=n.is_favorite,
                    is_deleted=n.is_deleted,
                    updated_at=n.updated_at
                )
            )

        # Tasks
        total_tasks = db.query(Task).count()
        completed_tasks = db.query(Task).filter(Task.status == "completed").count()

        tasks_due_today = (
            db.query(Task)
            .filter(
                Task.due_date >= today_start,
                Task.due_date <= today_end
            )
            .order_by(Task.due_date.asc())
            .all()
        )

        overdue_tasks = (
            db.query(Task)
            .filter(
                Task.due_date < today_start,
                Task.status != "completed"
            )
            .order_by(Task.due_date.asc())
            .all()
        )

        in_progress_tasks = (
            db.query(Task)
            .filter(Task.status == "in_progress")
            .order_by(Task.updated_at.desc())
            .all()
        )

        focus_task = None
        if overdue_tasks:
            priority_order = {"urgent": 4, "high": 3, "medium": 2, "low": 1}
            focus_task = sorted(overdue_tasks, key=lambda t: priority_order.get(t.priority, 0), reverse=True)[0]
        elif in_progress_tasks:
            focus_task = in_progress_tasks[0]
        elif tasks_due_today:
            pending_today = [t for t in tasks_due_today if t.status != "completed"]
            if pending_today:
                focus_task = pending_today[0]

        priorities = ["urgent", "high", "medium", "low"]
        priority_counts = {p: 0 for p in priorities}
        for (p, count) in db.query(Task.priority, func.count(Task.id)).group_by(Task.priority).all():
            if p in priority_counts:
                priority_counts[p] = count

        statuses = ["todo", "in_progress", "completed", "deferred"]
        status_counts = {s: 0 for s in statuses}
        for (s, count) in db.query(Task.status, func.count(Task.id)).group_by(Task.status).all():
            if s in status_counts:
                status_counts[s] = count

        rate = (completed_tasks / total_tasks * 100.0) if total_tasks > 0 else 0.0

        quotes = [
            "Focus on the process, not just the outcome.",
            "Consistency beats intensity. Keep building your daily momentum.",
            "One structured hour of focused work changes everything.",
            "Clear your mind by organizing your thoughts into actions."
        ]
        focus_quote = quotes[now.day % len(quotes)]

        # Live DSA metrics
        utc_today = datetime.now(timezone.utc)
        dsa_solved = db.query(DSAProblem).filter(DSAProblem.status == "solved").count()
        dsa_attempted = db.query(DSAProblem).filter(DSAProblem.status == "attempted").count()
        dsa_rev = db.query(DSAProblem).filter(
            or_(
                DSAProblem.status == "needs_revision",
                (DSAProblem.next_revision_date != None) & (DSAProblem.next_revision_date <= utc_today)
            )
        ).count()

        # Live Job Hunt metrics
        today_date = date.today()
        total_jobs = db.query(JobApplication).count()
        today_jobs = db.query(JobApplication).filter(JobApplication.applied_date == today_date).count()
        interview_jobs = db.query(JobApplication).filter(JobApplication.status == "interview").count()
        offer_jobs = db.query(JobApplication).filter(JobApplication.status == "offer").count()
        recent_jobs = (
            db.query(JobApplication)
            .order_by(JobApplication.applied_date.desc(), JobApplication.created_at.desc())
            .limit(5)
            .all()
        )

        return DashboardStatsResponse(
            greeting=greeting,
            focus_quote=focus_quote,
            total_notes=total_notes,
            total_tasks=total_tasks,
            tasks_due_today=tasks_due_today,
            overdue_tasks=overdue_tasks,
            in_progress_tasks=in_progress_tasks,
            recent_notes=recent_notes,
            focus_task=focus_task,
            task_counts_by_priority=priority_counts,
            task_counts_by_status=status_counts,
            completion_rate=round(rate, 1),
            dsa_overview={"solved": dsa_solved, "attempted": dsa_attempted, "revision_needed": dsa_rev},
            jobs_overview={"total": total_jobs, "today": today_jobs, "interview": interview_jobs, "offer": offer_jobs},
            recent_jobs=recent_jobs,
        )
