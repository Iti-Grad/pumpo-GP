import requests
import uuid

BASE_URL = "http://localhost:8000"
AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
HEADERS_AUTH = {"Authorization": f"Bearer {AUTH_TOKEN}"}
TIMEOUT = 30

def test_post_api_v1_plan_adjustments_adjustment_approve_success():
    # Step 1: Register a new user to get a customerId
    unique_username = f"user_{uuid.uuid4().hex[:8]}"
    register_payload = {
        "fullName": "Test User",
        "email": f"{unique_username}@example.com",
        "password": "TestPass123!"
    }
    response = requests.post(
        f"{BASE_URL}/api/v1/auth/register",
        json=register_payload,
        timeout=TIMEOUT
    )
    assert response.status_code == 201, f"User registration failed: {response.text}"

    # Step 2: Login to get access token for the new user
    login_payload = {
        "email": register_payload["email"],
        "password": register_payload["password"]
    }
    response = requests.post(
        f"{BASE_URL}/api/v1/auth/login",
        json=login_payload,
        timeout=TIMEOUT
    )
    assert response.status_code == 200, f"User login failed: {response.text}"
    json_resp = response.json()
    access_token = json_resp.get("accessToken") or json_resp.get("access_token")
    assert access_token, "Login did not return access token"
    auth_headers = {"Authorization": f"Bearer {access_token}"}

    user_id = json_resp.get("user", {}).get("_id")
    assert user_id, "Login response missing user ID"

    # Step 3: Create a plan adjustment for this user to get adjustmentId
    plan_adjustment_payload = {
        "reason": "Initial test adjustment"
    }
    response = requests.post(
        f"{BASE_URL}/api/v1/analysis/{user_id}/plan-adjustment",
        json=plan_adjustment_payload,
        headers=auth_headers,
        timeout=TIMEOUT
    )
    assert response.status_code == 200, f"Plan adjustment creation failed: {response.text}"

    adjustment_id = response.json().get("adjustmentId")
    if not adjustment_id:
        adjustment_id = response.json().get("id")
    assert adjustment_id, "No adjustmentId returned from plan adjustment creation"

    try:
        # Step 4: Approve the created plan adjustment
        response = requests.post(
            f"{BASE_URL}/api/v1/plan-adjustments/{adjustment_id}/approve",
            headers=auth_headers,
            timeout=TIMEOUT
        )
        assert response.status_code == 200, f"Plan adjustment approval failed: {response.text}"
        assert "plan adjustment approved" in response.text.lower() or "approved" in response.json().get("message", "").lower() or response.json() == {}, "Approval response unexpected."
    finally:
        pass


test_post_api_v1_plan_adjustments_adjustment_approve_success()
