def test_security_modes_and_alerts(client):
    # Check initial security status
    status_res = client.get("/api/v1/security/status")
    assert status_res.status_code == 200
    sec_data = status_res.json()
    assert "mode" in sec_data

    # Arm system to armed_away
    arm_res = client.post("/api/v1/security/arm", json={"mode": "armed_away"})
    assert arm_res.status_code == 200
    assert arm_res.json()["mode"] == "armed_away"

    # Create door sensor
    door_res = client.post("/api/v1/devices", json={"name": "Back Patio Door", "type": "door_sensor"})
    assert door_res.status_code == 201
    door_id = door_res.json()["id"]

    # Trigger door open event while armed_away (should generate security alert)
    open_res = client.post(f"/api/v1/devices/{door_id}/simulate", json={"is_open": True})
    assert open_res.status_code == 200

    # Verify security events list has a critical alert
    events_res = client.get("/api/v1/security/events")
    assert events_res.status_code == 200
    events = events_res.json()
    assert len(events) >= 1
    assert any("BREACH" in e["message"] or e["severity"] == "critical" for e in events)

    # Disarm system
    disarm_res = client.post("/api/v1/security/disarm")
    assert disarm_res.status_code == 200
    assert disarm_res.json()["mode"] == "disarmed"

    # Clean up
    client.delete(f"/api/v1/devices/{door_id}")

def test_energy_summary_and_analytics(client):
    # Get energy summary
    res = client.get("/api/v1/energy/summary")
    assert res.status_code == 200
    data = res.json()
    assert "today_kwh" in data
    assert "today_cost" in data
    assert "tariff_rate" in data

    # Get full energy analytics
    analytics_res = client.get("/api/v1/energy/analytics")
    assert analytics_res.status_code == 200
    an_data = analytics_res.json()
    assert "hourly" in an_data
    assert "daily" in an_data
    assert "by_room" in an_data
    assert "by_device" in an_data
