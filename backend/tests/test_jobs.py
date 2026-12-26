from datetime import date, timedelta


def test_job_applications_crud_and_stats(client):
    today = date.today().isoformat()
    yesterday = (date.today() - timedelta(days=1)).isoformat()

    # Create two job applications
    res1 = client.post(
        "/api/jobs",
        json={
            "company_name": "Google",
            "role": "Software Engineer",
            "applied_date": today,
            "status": "applied",
            "location": "Bengaluru",
            "job_url": "https://careers.google.com/jobs/123",
            "notes": "Applied via careers portal",
        },
    )
    assert res1.status_code == 201
    job1 = res1.json()
    assert job1["company_name"] == "Google"
    assert job1["role"] == "Software Engineer"
    assert job1["applied_date"] == today
    assert job1["status"] == "applied"

    res2 = client.post(
        "/api/jobs",
        json={
            "company_name": "Stripe",
            "role": "Backend Engineer",
            "applied_date": yesterday,
            "status": "interview",
        },
    )
    assert res2.status_code == 201
    job2 = res2.json()

    # List all jobs (ordered newest date first)
    list_res = client.get("/api/jobs")
    assert list_res.status_code == 200
    jobs = list_res.json()
    assert len(jobs) == 2
    assert jobs[0]["id"] == job1["id"]

    # Filter by date
    today_res = client.get(f"/api/jobs?applied_date={today}")
    assert today_res.status_code == 200
    assert len(today_res.json()) == 1

    # Search query
    search_res = client.get("/api/jobs?q=Stripe")
    assert search_res.status_code == 200
    assert len(search_res.json()) == 1
    assert search_res.json()[0]["company_name"] == "Stripe"

    # Update status
    upd_res = client.put(f"/api/jobs/{job1['id']}", json={"status": "assessment"})
    assert upd_res.status_code == 200
    assert upd_res.json()["status"] == "assessment"

    # Stats check
    stats_res = client.get("/api/jobs/stats")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["total"] == 2
    assert stats["today"] == 1
    assert stats["assessment"] == 1
    assert stats["interview"] == 1

    # Delete job
    del_res = client.delete(f"/api/jobs/{job2['id']}")
    assert del_res.status_code == 204
    assert len(client.get("/api/jobs").json()) == 1
