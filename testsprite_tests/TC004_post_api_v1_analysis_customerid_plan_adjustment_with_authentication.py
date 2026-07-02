import requests

BASE_URL = "http://localhost:8000"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}

def test_post_api_v1_analysis_customerid_plan_adjustment_with_authentication():
    timeout = 30

    # Step 1: Create a new user (customer) for testing to get a customerId
    # Register
    register_payload = {
        "fullName": "Test Customer",
        "email": "test_customer_tc004@example.com",
        "username": "test_customer_tc004",
        "password": "StrongPass123!"
    }
    try:
        register_resp = requests.post(
            f"{BASE_URL}/api/v1/auth/register",
            json=register_payload,
            timeout=timeout
        )
        assert register_resp.status_code == 201, f"Register failed: {register_resp.text}"
        customer_data = register_resp.json().get("data", {})
        customer_id = customer_data.get("_id")
        assert customer_id, "No customerId returned from registration"

        # Step 2: Authenticate the created user to get a valid token for plan adjustment
        login_payload = {
            "email": register_payload["email"],
            "password": register_payload["password"]
        }
        login_resp = requests.post(
            f"{BASE_URL}/api/v1/auth/login",
            json=login_payload,
            timeout=timeout
        )
        assert login_resp.status_code == 200, f"Login failed: {login_resp.text}"
        login_data = login_resp.json().get("data", {})
        access_token = login_data.get("accessToken")
        assert access_token, "No accessToken returned on login"

        auth_headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }

        # Step 3: Post plan adjustment proposal with valid reason using authenticated user
        plan_adjustment_payload = {
            "reason": "Adjusting plan due to updated fitness goals"
        }
        plan_adj_resp = requests.post(
            f"{BASE_URL}/api/v1/analysis/{customer_id}/plan-adjustment",
            headers=auth_headers,
            json=plan_adjustment_payload,
            timeout=timeout
        )
        assert plan_adj_resp.status_code == 200, f"Plan adjustment failed: {plan_adj_resp.text}"
        resp_json = plan_adj_resp.json()
        assert resp_json.get("success") is True, "Response success flag is not True"
        data = resp_json.get("data")
        assert data is not None, "Response data envelope missing"
        assert isinstance(data, dict), "Response data is not a dict"
        # Check required fields in plan adjustment proposal inside data (minimal check)
        assert "proposalId" in data or "adjustmentId" in data or "id" in data, "Plan adjustment proposal ID missing in response data"
        assert "reason" in data, "Reason missing in plan adjustment proposal data"
        assert data["reason"] == plan_adjustment_payload["reason"], "Returned reason does not match sent reason"

    finally:
        # Cleanup: Delete the user created (if possible)
        # Assuming there's an endpoint to delete user by ID with auth (not defined in PRD)
        # If such endpoint is unavailable, skip cleanup.
        try:
            if 'customer_id' in locals() and 'access_token' in locals():
                delete_headers = {
                    "Authorization": f"Bearer {access_token}"
                }
                requests.delete(f"{BASE_URL}/api/v1/users/{customer_id}", headers=delete_headers, timeout=timeout)
        except Exception:
            pass

test_post_api_v1_analysis_customerid_plan_adjustment_with_authentication()