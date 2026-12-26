from datetime import datetime, timedelta, timezone

def test_calendar_events_and_conflicts(client):
    now = datetime.now(timezone.utc)
    start1 = (now + timedelta(hours=2)).isoformat()
    end1 = (now + timedelta(hours=3)).isoformat()

    # 1. Create a calendar event
    res = client.post("/api/calendar", json={
        "title": "Study Dynamic Programming Patterns",
        "description": "Grid DP Memoization",
        "event_type": "study_session",
        "start_time": start1,
        "end_time": end1,
        "color": "#6366f1"
    })
    assert res.status_code == 201
    event = res.json()
    event_id = event["id"]
    assert event["title"] == "Study Dynamic Programming Patterns"

    # 2. Conflict checking: overlapping interval should report conflict
    conflict_start = (now + timedelta(hours=2, minutes=30)).isoformat()
    conflict_end = (now + timedelta(hours=3, minutes=30)).isoformat()

    conflict_res = client.post(
        "/api/calendar/check-conflicts",
        json={
            "start_time": conflict_start,
            "end_time": conflict_end
        }
    )
    assert conflict_res.status_code == 200
    conflict_data = conflict_res.json()
    assert conflict_data["has_conflict"] is True
    assert len(conflict_data["conflicting_events"]) == 1

    # 3. Non-overlapping interval should report NO conflict
    safe_start = (now + timedelta(hours=5)).isoformat()
    safe_end = (now + timedelta(hours=6)).isoformat()
    safe_res = client.post(
        "/api/calendar/check-conflicts",
        json={
            "start_time": safe_start,
            "end_time": safe_end
        }
    )
    assert safe_res.status_code == 200
    assert safe_res.json()["has_conflict"] is False

    # 4. Auto-schedule revision for DSA problem
    dsa_res = client.post("/api/dsa", json={
        "title": "Trapping Rain Water",
        "topic": "Arrays",
        "difficulty": "Hard"
    })
    prob_id = dsa_res.json()["id"]

    auto_res = client.post("/api/calendar/auto-schedule", json={
        "dsa_problem_id": prob_id,
        "duration_minutes": 45
    })
    assert auto_res.status_code == 200
    auto_event = auto_res.json()
    assert "Trapping Rain Water" in auto_event["title"]
    assert auto_event["event_type"] == "revision"
    assert auto_event["linked_dsa_problem_id"] == prob_id
