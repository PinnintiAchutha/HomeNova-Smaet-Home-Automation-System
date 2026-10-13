def test_notifications_lifecycle(client):
    # Retrieve notifications
    get_res = client.get("/api/v1/notifications")
    assert get_res.status_code == 200
    notifs = get_res.json()
    assert isinstance(notifs, list)

    if notifs:
        first_id = notifs[0]["id"]
        # Mark read
        read_res = client.post(f"/api/v1/notifications/{first_id}/read")
        assert read_res.status_code == 200
        assert read_res.json()["is_read"] is True

    # Mark all read
    read_all = client.post("/api/v1/notifications/read-all")
    assert read_all.status_code == 200

def test_settings_get_and_update(client):
    # Get settings
    get_res = client.get("/api/v1/settings")
    assert get_res.status_code == 200
    settings_data = get_res.json()
    assert "home_name" in settings_data
    assert "energy_tariff" in settings_data

    # Update settings
    patch_res = client.patch("/api/v1/settings", json={
        "home_name": "HomeNova Modern Villa",
        "energy_tariff": 0.18
    })
    assert patch_res.status_code == 200
    updated = patch_res.json()
    assert updated["home_name"] == "HomeNova Modern Villa"
    assert updated["energy_tariff"] == 0.18

def test_activity_log(client):
    res = client.get("/api/v1/activity")
    assert res.status_code == 200
    logs = res.json()
    assert isinstance(logs, list)

def test_dashboard_summary(client):
    res = client.get("/api/v1/dashboard/summary")
    assert res.status_code == 200
    summary = res.json()
    assert "home_name" in summary
    assert "total_devices" in summary
    assert "energy" in summary
    assert "security" in summary
