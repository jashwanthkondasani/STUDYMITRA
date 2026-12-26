from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas.dsa import (
    DSAProblemCreate, DSAProblemUpdate, DSAProblemResponse, DSAOverviewStats
)
from backend.app.services.dsa_service import DSAService

router = APIRouter(prefix="/api/dsa", tags=["DSA Practice Tracker"])

@router.get("", response_model=List[DSAProblemResponse])
def get_dsa_problems(
    topic: Optional[str] = Query(None, description="Filter by topic (e.g. Arrays, Trees, DP)"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty (Easy, Medium, Hard)"),
    status: Optional[str] = Query(None, description="Filter by status (not_started, attempted, solved, needs_revision)"),
    needs_revision: Optional[bool] = Query(None, description="Filter problems in revision queue"),
    q: Optional[str] = Query(None, description="Search keyword in title, topic, or notes"),
    db: Session = Depends(get_db)
):
    return DSAService.get_problems(
        db=db,
        topic=topic,
        difficulty=difficulty,
        status=status,
        needs_revision=needs_revision,
        q=q
    )

@router.get("/stats", response_model=DSAOverviewStats)
def get_dsa_stats(db: Session = Depends(get_db)):
    return DSAService.get_dsa_stats(db)

@router.post("", response_model=DSAProblemResponse, status_code=status.HTTP_201_CREATED)
def create_dsa_problem(problem_in: DSAProblemCreate, db: Session = Depends(get_db)):
    return DSAService.create_problem(db, problem_in)

@router.get("/{problem_id}", response_model=DSAProblemResponse)
def get_dsa_problem(problem_id: str, db: Session = Depends(get_db)):
    problem = DSAService.get_problem_by_id(db, problem_id)
    if not problem:
        raise HTTPException(status_code=404, detail="DSA Problem not found")
    return problem

@router.put("/{problem_id}", response_model=DSAProblemResponse)
def update_dsa_problem(problem_id: str, update_in: DSAProblemUpdate, db: Session = Depends(get_db)):
    problem = DSAService.update_problem(db, problem_id, update_in)
    if not problem:
        raise HTTPException(status_code=404, detail="DSA Problem not found")
    return problem

@router.delete("/{problem_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dsa_problem(problem_id: str, db: Session = Depends(get_db)):
    deleted = DSAService.delete_problem(db, problem_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="DSA Problem not found")
    return None

@router.post("/{problem_id}/toggle-solved", response_model=DSAProblemResponse)
def toggle_problem_solved(problem_id: str, db: Session = Depends(get_db)):
    problem = DSAService.get_problem_by_id(db, problem_id)
    if not problem:
        raise HTTPException(status_code=404, detail="DSA Problem not found")

    new_status = "not_started" if problem.status == "solved" else "solved"
    return DSAService.update_problem(db, problem_id, DSAProblemUpdate(status=new_status))
