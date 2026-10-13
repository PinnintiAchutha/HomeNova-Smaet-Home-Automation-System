def test_automations_creation_and_execution(client):
    # 1. Create a light device to target
    dev_res = client.post("/api/v1/devices", json={
        "name": "Hallway Night Bulb",
        "type": "light",
        "power_rating": 10.0
    })
    assert dev_res.status_code == 201
    dev_id = dev_res.json()["id"]

    # 2. Create an automation rule
    auto_res = client.post("/api/v1/automations", json={
        "name": "Auto Night Illuminator",
        "description": "Turns on night light when triggered",
        "is_enabled": True,
        "trigger_type": "manual",
        "trigger_config": {},
        "condition_config": {},
        "action_type": "turn_on",
        "action_config": {"device_id": dev_id}
    })
    assert auto_res.status_code == 201
    auto = auto_res.json()
    auto_id = auto["id"]

    # 3. Manually execute automation
    exec_res = client.post(f"/api/v1/automations/{auto_id}/execute")
    assert exec_res.status_code == 200
    exec_data = exec_res.json()
    assert exec_data["status"] == "success"

    # Verify device is now ON
    dev_check = client.get(f"/api/v1/devices/{dev_id}")
    assert dev_check.json()["is_on"] is True

    # 4. Check execution history
    hist_res = client.get(f"/api/v1/automations/{auto_id}/history")
    assert hist_res.status_code == 200
    history = hist_res.json()
    assert len(history) >= 1
    assert history[0]["status"] == "success"

    # 5. Disable automation and attempt execution
    client.patch(f"/api/v1/automations/{auto_id}", json={"is_enabled": False})
    auto_get = client.get(f"/api/v1/automations/{auto_id}")
    assert auto_get.json()["is_enabled"] is False

    # Clean up
    client.delete(f"/api/v1/automations/{auto_id}")
    client.delete(f"/api/v1/devices/{dev_id}")
