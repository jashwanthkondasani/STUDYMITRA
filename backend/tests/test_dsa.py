def test_dsa_problem_lifecycle_and_stats(client):
    # 1. Create a DSA problem
    res = client.post("/api/dsa", json={
        "title": "Merge k Sorted Lists",
        "topic": "Linked Lists",
        "subtopic": "Min Heap / Priority Queue",
        "difficulty": "Hard",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/merge-k-sorted-lists/",
        "status": "not_started",
        "confidence_level": 2
    })
    assert res.status_code == 201
    prob = res.json()
    prob_id = prob["id"]
    assert prob["title"] == "Merge k Sorted Lists"
    assert prob["difficulty"] == "Hard"

    # 2. Toggle problem to solved
    toggle_res = client.post(f"/api/dsa/{prob_id}/toggle-solved")
    assert toggle_res.status_code == 200
    updated_prob = toggle_res.json()
    assert updated_prob["status"] == "solved"
    assert updated_prob["solved_at"] is not None
    assert updated_prob["next_revision_date"] is not None # spaced repetition date set

    # 3. Filter by topic
    topic_res = client.get("/api/dsa?topic=Linked Lists")
    assert topic_res.status_code == 200
    assert any(p["id"] == prob_id for p in topic_res.json())

    # 4. Get DSA Stats
    stats_res = client.get("/api/dsa/stats")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["total_problems"] >= 1
    assert "topics" in stats
    assert "weak_topics" in stats

def test_dsa_companies_hints_and_complexities(client):
    res = client.post("/api/dsa", json={
        "title": "Two Sum Test",
        "topic": "Arrays & Two Pointers",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "companies": "Amazon, Google, Meta",
        "hints": "💡 Hint 1: Use a hash map",
        "time_complexity": "O(N)",
        "space_complexity": "O(N)",
        "status": "not_started"
    })
    assert res.status_code == 201
    data = res.json()
    assert data["companies"] == "Amazon, Google, Meta"
    assert "💡 Hint 1" in data["hints"]
    assert data["time_complexity"] == "O(N)"
    assert data["space_complexity"] == "O(N)"

    # Search by company
    search_res = client.get("/api/dsa?q=Google")
    assert search_res.status_code == 200
    matching = search_res.json()
    assert any("Two Sum Test" == p["title"] for p in matching)

