def test_dashboard_endpoint(client):
    # Create sample note and task
    client.post("/api/notes", json={
        "title": "React Best Practices",
        "content": "Custom hooks and memoization tips",
        "tags": ["frontend", "react"]
    })
    client.post("/api/tasks", json={
        "title": "Complete Phase 1 Verification",
        "priority": "urgent",
        "status": "in_progress"
    })

    res = client.get("/api/dashboard/stats")
    assert res.status_code == 200
    data = res.json()
    assert "greeting" in data
    assert "focus_quote" in data
    assert data["total_notes"] >= 1
    assert data["total_tasks"] >= 1
    assert "in_progress_tasks" in data
    assert "recent_notes" in data
    assert "task_counts_by_priority" in data
