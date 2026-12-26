def test_ai_chat_and_plan_generation(client):
    res = client.post("/api/ai/chat", json={
        "message": "Create a 90 days study plan for DSA and tech interviews",
        "target_days": 90
    })
    assert res.status_code == 200
    data = res.json()
    assert "reply" in data
    assert "plan" in data
    assert data["plan"] is not None
    plan = data["plan"]
    assert plan["total_days"] == 90
    assert len(plan["phases"]) == 3
    assert len(plan["weeks"]) == 13
    assert len(plan["daily_schedule"]) >= 4

    # Test saving plan to notes
    note_res = client.post("/api/ai/save-plan-to-notes", json=plan)
    assert note_res.status_code == 200
    note = note_res.json()
    assert "90-Day" in note["title"]

    # Test applying milestones to calendar
    cal_res = client.post("/api/ai/apply-plan-to-calendar", json=plan)
    assert cal_res.status_code == 200
    assert cal_res.json()["status"] == "success"

    # Test importing plan tasks
    task_res = client.post("/api/ai/import-plan-tasks", json=plan)
    assert task_res.status_code == 200
    assert task_res.json()["status"] == "success"
