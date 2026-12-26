"""Tests for order draft safety, transactional stock commit on approval, and mandatory inventory reasons."""


def _setup_seller_with_product(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Bilal",
            "business_name": "Bilal Foods",
            "email": "bilal@foods.com",
            "password": "password123",
        },
    )
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}
    client.post(
        "/api/v1/businesses/onboarding",
        headers=headers,
        json={"name": "Bilal Foods", "category": "Food", "seed_sample_catalog": False},
    )
    prod = client.post(
        "/api/v1/products",
        headers=headers,
        json={
            "name": "Biryani Family Pack",
            "base_price": 1200,
            "variants": [{"size": "Family", "price": 1200, "stock_quantity": 10}],
        },
    )
    variant_id = prod.json()["variants"][0]["id"]
    return headers, variant_id


def test_draft_does_not_deduct_stock_until_approved_and_restocks_on_cancel(client):
    headers, variant_id = _setup_seller_with_product(client)

    # 1. Create DRAFT order for qty 4 -> stock MUST remain 10
    order_res = client.post(
        "/api/v1/orders",
        headers=headers,
        json={
            "customer_name": "Usman",
            "initial_status": "DRAFT",
            "items": [{"variant_id": variant_id, "quantity": 4}],
        },
    )
    assert order_res.status_code == 200
    order = order_res.json()
    assert order["stock_committed"] is False

    inv1 = client.get("/api/v1/inventory", headers=headers).json()
    assert inv1[0]["stock_quantity"] == 10

    # 2. Customer confirms -> stock still 10 until seller approves
    c_res = client.post(
        f"/api/v1/orders/{order['id']}/transition",
        headers=headers,
        json={"target_status": "CUSTOMER_CONFIRMED"},
    )
    assert c_res.status_code == 200
    assert c_res.json()["stock_committed"] is False
    assert client.get("/api/v1/inventory", headers=headers).json()[0]["stock_quantity"] == 10

    # 3. Seller approves (CONFIRMED) -> stock commits atomically to 6
    a_res = client.post(
        f"/api/v1/orders/{order['id']}/transition",
        headers=headers,
        json={"target_status": "CONFIRMED"},
    )
    assert a_res.status_code == 200
    assert a_res.json()["stock_committed"] is True
    assert client.get("/api/v1/inventory", headers=headers).json()[0]["stock_quantity"] == 6

    # 4. Cancelling committed order restocks back to 10
    cancel_res = client.post(
        f"/api/v1/orders/{order['id']}/transition",
        headers=headers,
        json={"target_status": "CANCELLED", "note": "Customer requested cancel"},
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["stock_committed"] is False
    assert client.get("/api/v1/inventory", headers=headers).json()[0]["stock_quantity"] == 10


def test_inventory_adjustment_requires_reason_and_blocks_negative_stock(client):
    headers, variant_id = _setup_seller_with_product(client)

    # Empty reason fails Pydantic validation (422)
    bad_reason = client.post(
        "/api/v1/inventory/adjust",
        headers=headers,
        json={"variant_id": variant_id, "change_amount": 5, "reason": ""},
    )
    assert bad_reason.status_code == 422

    # Deducting more than available (10) fails with 400
    neg = client.post(
        "/api/v1/inventory/adjust",
        headers=headers,
        json={"variant_id": variant_id, "change_amount": -15, "reason": "Write-off"},
    )
    assert neg.status_code == 400

    # Valid adjustment logs transaction
    ok = client.post(
        "/api/v1/inventory/adjust",
        headers=headers,
        json={"variant_id": variant_id, "change_amount": 5, "reason": "Morning kitchen prep"},
    )
    assert ok.status_code == 200
    assert ok.json()["new_quantity"] == 15
