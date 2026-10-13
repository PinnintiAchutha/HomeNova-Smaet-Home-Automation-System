def test_create_and_get_rooms(client):
    # Create a room
    res = client.post("/api/v1/rooms", json={"name": "Attic Office", "floor": "Attic", "icon": "Briefcase"})
    assert res.status_code == 201
    room = res.json()
    assert room["name"] == "Attic Office"
    room_id = room["id"]

    # Prevent duplicate name
    dup_res = client.post("/api/v1/rooms", json={"name": "Attic Office", "floor": "Attic"})
    assert dup_res.status_code == 400

    # Get room by id
    get_res = client.get(f"/api/v1/rooms/{room_id}")
    assert get_res.status_code == 200
    assert get_res.json()["name"] == "Attic Office"

    # Update room
    patch_res = client.patch(f"/api/v1/rooms/{room_id}", json={"floor": "Upper Floor"})
    assert patch_res.status_code == 200
    assert patch_res.json()["floor"] == "Upper Floor"

    # Delete empty room
    del_res = client.delete(f"/api/v1/rooms/{room_id}")
    assert del_res.status_code == 204

    # Non-existent room
    not_found = client.get(f"/api/v1/rooms/{room_id}")
    assert not_found.status_code == 404
