from typing import Optional, List
from datetime import datetime, date, time, timezone
from sqlalchemy.orm import Session
from sqlalchemy import or_
from backend.app.models.task import Task, Subtask
from backend.app.schemas.task import TaskCreate, TaskUpdate, SubtaskCreate, TaskStatsResponse

def utc_now():
    return datetime.now(timezone.utc)

class TaskService:
    @staticmethod
    def create_task(db: Session, task_in: TaskCreate) -> Task:
        now = utc_now()
        task = Task(
            title=task_in.title.strip(),
            description=task_in.description or "",
            category=task_in.category or "General",
            priority=task_in.priority or "medium",
            status=task_in.status or "todo",
            due_date=task_in.due_date,
            start_date=task_in.start_date,
            estimated_minutes=task_in.estimated_minutes,
            is_recurring=task_in.is_recurring or False,
            recurrence_rule=task_in.recurrence_rule,
            linked_note_id=task_in.linked_note_id,
            linked_dsa_problem_id=task_in.linked_dsa_problem_id,
            completed_at=now if task_in.status == "completed" else None,
            created_at=now,
            updated_at=now
        )
        db.add(task)
        db.flush()

        if task_in.subtasks:
            for idx, sub_in in enumerate(task_in.subtasks):
                sub = Subtask(
                    task_id=task.id,
                    title=sub_in.title.strip(),
                    is_completed=sub_in.is_completed or False,
                    order_index=sub_in.order_index if sub_in.order_index is not None else idx,
                    created_at=now
                )
                db.add(sub)

        db.commit()
        db.refresh(task)
        return task

    @staticmethod
    def get_tasks(
        db: Session,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        due_filter: Optional[str] = None,
        q: Optional[str] = None
    ) -> List[Task]:
        query = db.query(Task)
        today_start = datetime.combine(date.today(), time.min)
        today_end = datetime.combine(date.today(), time.max)

        if status:
            query = query.filter(Task.status == status)

        if priority:
            query = query.filter(Task.priority == priority)

        if category:
            query = query.filter(Task.category.ilike(category.strip()))

        if q and q.strip():
            search = f"%{q.strip()}%"
            query = query.filter(
                or_(
                    Task.title.ilike(search),
                    Task.description.ilike(search)
                )
            )

        if due_filter == "today":
            query = query.filter(
                Task.due_date >= today_start,
                Task.due_date <= today_end
            )
        elif due_filter == "overdue":
            query = query.filter(
                Task.due_date < today_start,
                Task.status != "completed"
            )
        elif due_filter == "upcoming":
            query = query.filter(
                Task.due_date > today_end,
                Task.status != "completed"
            )
        elif due_filter == "completed":
            query = query.filter(Task.status == "completed")

        tasks = query.order_by(Task.due_date.asc().nullslast(), Task.created_at.desc()).all()
        return tasks

    @staticmethod
    def get_task_by_id(db: Session, task_id: str) -> Optional[Task]:
        return db.query(Task).filter(Task.id == task_id).first()

    @staticmethod
    def update_task(db: Session, task_id: str, task_update: TaskUpdate) -> Optional[Task]:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return None

        update_data = task_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if key == "status":
                if value == "completed" and task.status != "completed":
                    task.completed_at = utc_now()
                elif value != "completed":
                    task.completed_at = None
                setattr(task, key, value)
            elif key == "title" and value is not None:
                setattr(task, key, value.strip() or "Untitled Task")
            else:
                setattr(task, key, value)

        task.updated_at = utc_now()
        db.commit()
        db.refresh(task)
        return task

    @staticmethod
    def delete_task(db: Session, task_id: str) -> bool:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return False
        db.delete(task)
        db.commit()
        return True

    @staticmethod
    def toggle_task_status(db: Session, task_id: str) -> Optional[Task]:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return None

        if task.status == "completed":
            task.status = "todo"
            task.completed_at = None
        else:
            task.status = "completed"
            task.completed_at = utc_now()

        task.updated_at = utc_now()
        db.commit()
        db.refresh(task)
        return task

    @staticmethod
    def add_subtask(db: Session, task_id: str, subtask_in: SubtaskCreate) -> Optional[Subtask]:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return None

        max_order = len(task.subtasks)
        sub = Subtask(
            task_id=task_id,
            title=subtask_in.title.strip(),
            is_completed=subtask_in.is_completed or False,
            order_index=subtask_in.order_index if subtask_in.order_index is not None else max_order,
            created_at=utc_now()
        )
        db.add(sub)
        db.commit()
        db.refresh(sub)
        return sub

    @staticmethod
    def toggle_subtask(db: Session, subtask_id: str) -> Optional[Subtask]:
        sub = db.query(Subtask).filter(Subtask.id == subtask_id).first()
        if not sub:
            return None
        sub.is_completed = not sub.is_completed
        db.commit()
        db.refresh(sub)
        return sub

    @staticmethod
    def delete_subtask(db: Session, subtask_id: str) -> bool:
        sub = db.query(Subtask).filter(Subtask.id == subtask_id).first()
        if not sub:
            return False
        db.delete(sub)
        db.commit()
        return True

    @staticmethod
    def get_task_stats(db: Session) -> TaskStatsResponse:
        total = db.query(Task).count()
        completed = db.query(Task).filter(Task.status == "completed").count()
        in_progress = db.query(Task).filter(Task.status == "in_progress").count()
        pending = db.query(Task).filter(Task.status.in_(["todo", "in_progress"])).count()

        today_start = datetime.combine(date.today(), time.min)
        today_end = datetime.combine(date.today(), time.max)

        overdue = db.query(Task).filter(
            Task.due_date < today_start,
            Task.status != "completed"
        ).count()

        due_today = db.query(Task).filter(
            Task.due_date >= today_start,
            Task.due_date <= today_end
        ).count()

        rate = (completed / total * 100.0) if total > 0 else 0.0

        return TaskStatsResponse(
            total_tasks=total,
            completed_tasks=completed,
            pending_tasks=pending,
            in_progress_tasks=in_progress,
            overdue_tasks=overdue,
            due_today_tasks=due_today,
            completion_rate=round(rate, 1)
        )
