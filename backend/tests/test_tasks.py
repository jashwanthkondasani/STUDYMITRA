from datetime import datetime, timedelta

def test_task_crud_and_subtasks(client):
    # 1. Create task with subtasks
    due = (datetime.utcnow() + timedelta(days=1)).isoformat()
    t_res = client.post("/api/tasks", json={
        "title": "Master Dynamic Programming on Grids",
        "description": "Unique Paths and Minimum Path Sum",
        "category": "DSA",
        "priority": "high",
        "status": "todo",
        "due_date": due,
        "estimated_minutes": 60,
        "subtasks": [
            {"title": "Recursive memoization", "is_completed": False},
            {"title": "Tabulation with space optimization", "is_completed": False}
        ]
    })
    assert t_res.status_code == 201
    task = t_res.json()
    task_id = task["id"]
    assert task["title"] == "Master Dynamic Programming on Grids"
    assert len(task["subtasks"]) == 2
    subtask_id = task["subtasks"][0]["id"]

    # 2. Toggle subtask
    sub_toggle = client.put(f"/api/tasks/subtasks/{subtask_id}/toggle")
    assert sub_toggle.status_code == 200
    assert sub_toggle.json()["is_completed"] is True

    # 3. Toggle task status
    t_toggle = client.post(f"/api/tasks/{task_id}/toggle")
    assert t_toggle.status_code == 200
    assert t_toggle.json()["status"] == "completed"
    assert t_toggle.json()["completed_at"] is not None

    # Toggle back
    t_toggle_back = client.post(f"/api/tasks/{task_id}/toggle")
    assert t_toggle_back.status_code == 200
    assert t_toggle_back.json()["status"] == "todo"

    # 4. Filter tasks
    cat_res = client.get("/api/tasks?category=DSA")
    assert cat_res.status_code == 200
    assert len(cat_res.json()) >= 1

    # 5. Task stats
    stats_res = client.get("/api/tasks/stats")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["total_tasks"] >= 1
    assert "completion_rate" in stats

    # 6. Delete task
    del_res = client.delete(f"/api/tasks/{task_id}")
    assert del_res.status_code == 204

    get_del = client.get(f"/api/tasks/{task_id}")
    assert get_del.status_code == 404
