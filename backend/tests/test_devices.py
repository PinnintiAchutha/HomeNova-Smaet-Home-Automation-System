def test_device_lifecycle_and_controls(client):
    # 1. Create a room first
    room_res = client.post("/api/v1/rooms", json={"name": "Library", "floor": "First Floor", "icon": "Book"})
    assert room_res.status_code == 201
    room_id = room_res.json()["id"]

    # 2. Create a smart light in that room
    light_res = client.post("/api/v1/devices", json={
        "name": "Reading Lamp",
        "type": "light",
        "room_id": room_id,
        "power_rating": 25.0
    })
    assert light_res.status_code == 201
    light = light_res.json()
    assert light["category"] == "actuator"
    assert light["is_on"] is False
    light_id = light["id"]

    # 3. Prevent room deletion while device exists
    del_room_fail = client.delete(f"/api/v1/rooms/{room_id}")
    assert del_room_fail.status_code == 400

    # 4. Turn ON light
    on_res = client.post(f"/api/v1/devices/{light_id}/turn-on")
    assert on_res.status_code == 200
    assert on_res.json()["is_on"] is True
    assert on_res.json()["current_power"] > 0

    # 5. Set brightness to 50%
    b_res = client.post(f"/api/v1/devices/{light_id}/brightness", json={"brightness": 50})
    assert b_res.status_code == 200
    assert b_res.json()["brightness"] == 50
    assert b_res.json()["current_power"] == 12.5

    # 6. Turn OFF light
    off_res = client.post(f"/api/v1/devices/{light_id}/turn-off")
    assert off_res.status_code == 200
    assert off_res.json()["is_on"] is False
    assert off_res.json()["current_power"] == 0.0

    # 7. Create a sensor and ensure on/off switch is rejected
    sensor_res = client.post("/api/v1/devices", json={
        "name": "Bookcase Motion",
        "type": "motion_sensor",
        "room_id": room_id
    })
    assert sensor_res.status_code == 201
    sensor_id = sensor_res.json()["id"]
    assert sensor_res.json()["category"] == "sensor"

    # Switching sensor must be rejected
    switch_fail = client.post(f"/api/v1/devices/{sensor_id}/turn-on")
    assert switch_fail.status_code == 400

    # 8. Simulate sensor reading
    sim_res = client.post(f"/api/v1/devices/{sensor_id}/simulate", json={"motion_detected": True})
    assert sim_res.status_code == 200
    assert sim_res.json()["motion_detected"] is True

    # 9. Offline device rejects controls
    client.patch(f"/api/v1/devices/{light_id}", json={"is_online": False})
    offline_ctrl_fail = client.post(f"/api/v1/devices/{light_id}/turn-on")
    assert offline_ctrl_fail.status_code == 400

    # Bring back online
    client.patch(f"/api/v1/devices/{light_id}", json={"is_online": True})

    # 10. Clean up devices and delete room
    client.delete(f"/api/v1/devices/{light_id}")
    client.delete(f"/api/v1/devices/{sensor_id}")
    del_room_ok = client.delete(f"/api/v1/rooms/{room_id}")
    assert del_room_ok.status_code == 204
