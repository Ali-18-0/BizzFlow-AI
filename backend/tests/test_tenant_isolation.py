"""Tests verifying strict business_id tenant isolation across sellers."""


def _register_and_onboard(client, email, biz_name):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Owner",
            "business_name": biz_name,
            "email": email,
            "password": "password123",
        },
    )
    token = reg.json()["access_token"]
    client.post(
        "/api/v1/businesses/onboarding",
        headers={"Authorization": f"Bearer {token}"},
        json={"name": biz_name, "category": "Clothing", "seed_sample_catalog": False},
    )
    return {"Authorization": f"Bearer {token}"}


def test_cross_tenant_product_and_order_isolation(client):
    h1 = _register_and_onboard(client, "seller1@test.com", "Tenant One")
    h2 = _register_and_onboard(client, "seller2@test.com", "Tenant Two")

    # Seller 1 creates a product
    p1 = client.post(
        "/api/v1/products",
        headers=h1,
        json={
            "name": "Secret Jacket",
            "base_price": 4500,
            "variants": [{"size": "L", "price": 4500, "stock_quantity": 10}],
        },
    )
    assert p1.status_code == 200
    product_id = p1.json()["id"]
    variant_id = p1.json()["variants"][0]["id"]

    # Seller 2 sees 0 products
    list2 = client.get("/api/v1/products", headers=h2)
    assert list2.status_code == 200
    assert len(list2.json()) == 0

    # Seller 2 cannot modify Seller 1's product
    patch2 = client.patch(
        f"/api/v1/products/{product_id}",
        headers=h2,
        json={"name": "Hijacked"},
    )
    assert patch2.status_code == 404

    # Seller 2 cannot create an order using Seller 1's variant
    bad_order = client.post(
        "/api/v1/orders",
        headers=h2,
        json={"items": [{"variant_id": variant_id, "quantity": 1}]},
    )
    assert bad_order.status_code == 404
