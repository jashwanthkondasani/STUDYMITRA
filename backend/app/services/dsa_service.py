from typing import Optional, List
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from backend.app.models.dsa import DSAProblem
from backend.app.schemas.dsa import DSAProblemCreate, DSAProblemUpdate, DSATopicStats, DSAOverviewStats

def utc_now():
    return datetime.now(timezone.utc)

class DSAService:
    @staticmethod
    def create_problem(db: Session, problem_in: DSAProblemCreate) -> DSAProblem:
        now = utc_now()
        problem = DSAProblem(
            title=problem_in.title.strip(),
            topic=problem_in.topic.strip(),
            subtopic=problem_in.subtopic.strip() if problem_in.subtopic else None,
            difficulty=problem_in.difficulty,
            platform=problem_in.platform,
            problem_url=problem_in.problem_url,
            status=problem_in.status,
            confidence_level=problem_in.confidence_level,
            attempts_count=problem_in.attempts_count,
            solution_approach=problem_in.solution_approach,
            code_snippet=problem_in.code_snippet,
            notes=problem_in.notes,
            companies=problem_in.companies,
            hints=problem_in.hints,
            time_complexity=problem_in.time_complexity,
            space_complexity=problem_in.space_complexity,
            next_revision_date=problem_in.next_revision_date,
            linked_note_id=problem_in.linked_note_id,
            solved_at=now if problem_in.status == "solved" else None,
            created_at=now,
            updated_at=now
        )
        db.add(problem)
        db.commit()
        db.refresh(problem)
        return problem

    @staticmethod
    def get_problems(
        db: Session,
        topic: Optional[str] = None,
        difficulty: Optional[str] = None,
        status: Optional[str] = None,
        needs_revision: Optional[bool] = None,
        q: Optional[str] = None
    ) -> List[DSAProblem]:
        query = db.query(DSAProblem)

        if topic and topic.strip():
            query = query.filter(DSAProblem.topic.ilike(topic.strip()))

        if difficulty and difficulty.strip():
            query = query.filter(DSAProblem.difficulty.ilike(difficulty.strip()))

        if status and status.strip():
            query = query.filter(DSAProblem.status == status.strip())

        if needs_revision:
            now = utc_now()
            query = query.filter(
                or_(
                    DSAProblem.status == "needs_revision",
                    (DSAProblem.next_revision_date != None) & (DSAProblem.next_revision_date <= now)
                )
            )

        if q and q.strip():
            search = f"%{q.strip()}%"
            query = query.filter(
                or_(
                    DSAProblem.title.ilike(search),
                    DSAProblem.topic.ilike(search),
                    DSAProblem.solution_approach.ilike(search),
                    DSAProblem.companies.ilike(search),
                    DSAProblem.notes.ilike(search)
                )
            )

        return query.order_by(DSAProblem.topic.asc(), DSAProblem.difficulty.asc(), DSAProblem.title.asc()).all()

    @staticmethod
    def get_problem_by_id(db: Session, problem_id: str) -> Optional[DSAProblem]:
        return db.query(DSAProblem).filter(DSAProblem.id == problem_id).first()

    @staticmethod
    def update_problem(db: Session, problem_id: str, update_in: DSAProblemUpdate) -> Optional[DSAProblem]:
        problem = db.query(DSAProblem).filter(DSAProblem.id == problem_id).first()
        if not problem:
            return None

        update_data = update_in.model_dump(exclude_unset=True)
        now = utc_now()

        for key, value in update_data.items():
            if key == "status":
                if value == "solved" and problem.status != "solved":
                    problem.solved_at = now
                    # Spaced repetition scheduling based on confidence rating
                    confidence = update_data.get("confidence_level", problem.confidence_level)
                    if confidence <= 2:
                        problem.next_revision_date = now + timedelta(days=1)
                    elif confidence == 3:
                        problem.next_revision_date = now + timedelta(days=3)
                    elif confidence == 4:
                        problem.next_revision_date = now + timedelta(days=7)
                    else:
                        problem.next_revision_date = now + timedelta(days=14)
                elif value != "solved":
                    problem.solved_at = None
                setattr(problem, key, value)
            else:
                setattr(problem, key, value)

        problem.updated_at = now
        db.commit()
        db.refresh(problem)
        return problem

    @staticmethod
    def delete_problem(db: Session, problem_id: str) -> bool:
        problem = db.query(DSAProblem).filter(DSAProblem.id == problem_id).first()
        if not problem:
            return False
        db.delete(problem)
        db.commit()
        return True

    @staticmethod
    def get_dsa_stats(db: Session) -> DSAOverviewStats:
        total = db.query(DSAProblem).count()
        solved = db.query(DSAProblem).filter(DSAProblem.status == "solved").count()
        attempted = db.query(DSAProblem).filter(DSAProblem.status == "attempted").count()
        revision = db.query(DSAProblem).filter(
            or_(
                DSAProblem.status == "needs_revision",
                (DSAProblem.next_revision_date != None) & (DSAProblem.next_revision_date <= utc_now())
            )
        ).count()

        # Group by topic in scratch-to-advanced curriculum order
        topics = [
            "Basic Problems",
            "Arrays & Two Pointers",
            "Strings",
            "Hashing & Frequency Maps",
            "Binary Search & Sorting",
            "Linked Lists",
            "Trees & BST",
        ]

        topic_stats_list = []
        weak_topics = []

        for topic in topics:
            topic_total = db.query(DSAProblem).filter(DSAProblem.topic == topic).count()
            topic_solved = db.query(DSAProblem).filter(DSAProblem.topic == topic, DSAProblem.status == "solved").count()
            topic_attempted = db.query(DSAProblem).filter(DSAProblem.topic == topic, DSAProblem.status == "attempted").count()
            topic_rev = db.query(DSAProblem).filter(DSAProblem.topic == topic, DSAProblem.status == "needs_revision").count()

            rate = (topic_solved / topic_total * 100.0) if topic_total > 0 else 0.0
            topic_stats_list.append(
                DSATopicStats(
                    topic=topic,
                    total_problems=topic_total,
                    solved_problems=topic_solved,
                    attempted_problems=topic_attempted,
                    revision_problems=topic_rev,
                    completion_rate=round(rate, 1)
                )
            )

            if topic_total > 0 and rate < 35.0:
                weak_topics.append(topic)

        overall_rate = (solved / total * 100.0) if total > 0 else 0.0

        return DSAOverviewStats(
            total_problems=total,
            solved_count=solved,
            attempted_count=attempted,
            needs_revision_count=revision,
            completion_rate=round(overall_rate, 1),
            topics=topic_stats_list,
            weak_topics=weak_topics
        )
