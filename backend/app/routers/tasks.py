from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas.task import (
    TaskCreate, TaskUpdate, TaskResponse, TaskStatsResponse,
    SubtaskCreate, SubtaskResponse
)
from backend.app.services.task_service import TaskService

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])

@router.get("", response_model=List[TaskResponse])
def get_tasks(
    status: Optional[str] = Query(None, description="Filter by status (todo, in_progress, completed, deferred)"),
    priority: Optional[str] = Query(None, description="Filter by priority (low, medium, high, urgent)"),
    category: Optional[str] = Query(None, description="Filter by category (DSA, Study, Work, etc)"),
    due_filter: Optional[str] = Query(None, description="Filter: today, upcoming, overdue, completed"),
    q: Optional[str] = Query(None, description="Search keyword in title or description"),
    db: Session = Depends(get_db)
):
    return TaskService.get_tasks(
        db=db,
        status=status,
        priority=priority,
        category=category,
        due_filter=due_filter,
        q=q
    )

@router.get("/stats", response_model=TaskStatsResponse)
def get_task_stats(db: Session = Depends(get_db)):
    return TaskService.get_task_stats(db)

@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(task_in: TaskCreate, db: Session = Depends(get_db)):
    return TaskService.create_task(db, task_in)

@router.get("/{task_id}", response_model=TaskResponse)
def get_task(task_id: str, db: Session = Depends(get_db)):
    task = TaskService.get_task_by_id(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.put("/{task_id}", response_model=TaskResponse)
def update_task(task_id: str, task_update: TaskUpdate, db: Session = Depends(get_db)):
    task = TaskService.update_task(db, task_id, task_update)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: str, db: Session = Depends(get_db)):
    deleted = TaskService.delete_task(db, task_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")
    return None

@router.post("/{task_id}/toggle", response_model=TaskResponse)
def toggle_task(task_id: str, db: Session = Depends(get_db)):
    task = TaskService.toggle_task_status(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.post("/{task_id}/subtasks", response_model=SubtaskResponse, status_code=status.HTTP_201_CREATED)
def add_subtask(task_id: str, subtask_in: SubtaskCreate, db: Session = Depends(get_db)):
    subtask = TaskService.add_subtask(db, task_id, subtask_in)
    if not subtask:
        raise HTTPException(status_code=404, detail="Task not found")
    return subtask

@router.put("/subtasks/{subtask_id}/toggle", response_model=SubtaskResponse)
def toggle_subtask(subtask_id: str, db: Session = Depends(get_db)):
    subtask = TaskService.toggle_subtask(db, subtask_id)
    if not subtask:
        raise HTTPException(status_code=404, detail="Subtask not found")
    return subtask

@router.delete("/subtasks/{subtask_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subtask(subtask_id: str, db: Session = Depends(get_db)):
    deleted = TaskService.delete_subtask(db, subtask_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Subtask not found")
    return None
