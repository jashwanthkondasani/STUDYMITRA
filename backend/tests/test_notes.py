def test_create_and_get_folder(client):
    res = client.post("/api/folders", json={"name": "Algorithms", "color": "#3b82f6"})
    assert res.status_code == 201
    folder = res.json()
    assert folder["name"] == "Algorithms"
    assert "id" in folder

    folders_res = client.get("/api/folders")
    assert folders_res.status_code == 200
    assert len(folders_res.json()) >= 1

def test_note_lifecycle_and_search(client):
    # 1. Create a folder
    f_res = client.post("/api/folders", json={"name": "DSA Practice"})
    folder_id = f_res.json()["id"]

    # 2. Create note
    n_res = client.post("/api/notes", json={
        "title": "Sliding Window Maximum",
        "content": "Use monotonic deque with $O(N)$ time complexity.",
        "folder_id": folder_id,
        "tags": ["dsa", "deque", "hard"],
        "is_pinned": True
    })
    assert n_res.status_code == 201
    note = n_res.json()
    note_id = note["id"]
    assert note["title"] == "Sliding Window Maximum"
    assert note["is_pinned"] is True

    # 3. Update note (autosave)
    u_res = client.put(f"/api/notes/{note_id}", json={
        "content": "Updated: Monotonic deque stores indices in decreasing order."
    })
    assert u_res.status_code == 200
    assert "indices in decreasing order" in u_res.json()["content"]

    # 4. Search notes
    search_res = client.get("/api/notes?q=Monotonic")
    assert search_res.status_code == 200
    assert len(search_res.json()) == 1
    assert search_res.json()[0]["id"] == note_id

    # 5. Filter by tag
    tag_res = client.get("/api/notes?tag=deque")
    assert tag_res.status_code == 200
    assert len(tag_res.json()) == 1

    # 6. Soft delete (move to trash)
    del_res = client.delete(f"/api/notes/{note_id}")
    assert del_res.status_code == 200

    # Verify not in active list
    active_res = client.get("/api/notes")
    assert not any(n["id"] == note_id for n in active_res.json())

    # Verify in trash list
    trash_res = client.get("/api/notes?is_deleted=true")
    assert any(n["id"] == note_id for n in trash_res.json())

    # 7. Restore from trash
    restore_res = client.post(f"/api/notes/{note_id}/restore")
    assert restore_res.status_code == 200
    assert restore_res.json()["is_deleted"] is False

    active_again = client.get("/api/notes")
    assert any(n["id"] == note_id for n in active_again.json())

    # 8. Permanent delete
    perm_del = client.delete(f"/api/notes/{note_id}?permanent=true")
    assert perm_del.status_code == 200
    get_res = client.get(f"/api/notes/{note_id}")
    assert get_res.status_code == 404
