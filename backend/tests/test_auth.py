"""Tests for seller registration, onboarding, separate admin login, and AI control defaults."""


def test_seller_register_and_onboarding(client):
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Sara Ahmed",
            "business_name": "Sara Crafts",
            "email": "sara@crafts.com",
            "password": "password123",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["user"]["role"] == "OWNER"
    assert data["user"]["onboarding_completed"] is False

    token = data["access_token"]
    onboard = client.post(
        "/api/v1/businesses/onboarding",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "name": "Sara Handmade Studio",
            "category": "Handmade Decor",
            "currency": "PKR",
            "seed_sample_catalog": True,
        },
    )
    assert onboard.status_code == 200
    assert onboard.json()["onboarding_completed"] is True
    assert onboard.json()["category"] == "Handmade Decor"


def test_admin_portal_separation_and_ai_defaults(client):
    # Admin login succeeds on /auth/admin/login
    admin_res = client.post(
        "/api/v1/auth/admin/login",
        json={"email": "admin@bizflow.ai", "password": "Admin@123456"},
    )
    assert admin_res.status_code == 200
    admin_token = admin_res.json()["access_token"]

    # Admin cannot log in on seller /auth/login
    wrong_portal = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@bizflow.ai", "password": "Admin@123456"},
    )
    assert wrong_portal.status_code == 403

    # AI starts disabled & WhatsApp live starts OFF
    ai_cfg = client.get(
        "/api/v1/admin/ai-config",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert ai_cfg.status_code == 200
    assert ai_cfg.json()["ai_enabled"] is False
    assert ai_cfg.json()["groq_configured"] is False

    # Updating Groq key masks it and writes an audit log
    upd = client.patch(
        "/api/v1/admin/ai-config",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"groq_api_key": "gsk_test_secret_123456", "ai_enabled": True},
    )
    assert upd.status_code == 200
    body = upd.json()
    assert body["ai_enabled"] is True
    assert body["groq_configured"] is True
    assert "gsk_test_secret" not in (body["groq_key_masked"] or "")
    assert body["groq_key_masked"].endswith("3456")

    logs = client.get(
        "/api/v1/admin/audit-logs",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert logs.status_code == 200
    assert any(l["action"] == "ADMIN_AI_CONFIG_UPDATED" for l in logs.json())
