import requests
import uuid

BASE_URL = "http://localhost:8000"
AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
HEADERS = {
    "Authorization": f"Bearer {AUTH_TOKEN}",
    "Content-Type": "application/json"
}

def test_post_api_v1_analysis_customer_plan_adjustment_generation():
    # Step 1: Register a new user to use as customerId
    register_url = f"{BASE_URL}/api/v1/auth/register"
    unique_username = f"testuser_{uuid.uuid4().hex[:8]}"
    register_payload = {
        "fullName": "Test User",
        "email": f"{unique_username}@example.com",
        "password": "TestPass123!"
    }
    try:
        register_resp = requests.post(register_url, json=register_payload, timeout=30)
        assert register_resp.status_code == 201, f"User registration failed: {register_resp.text}"
        
        # Try login to get userId
        login_url = f"{BASE_URL}/api/v1/auth/login"
        login_payload = {
            "email": register_payload["email"],
            "password": register_payload["password"]
        }
        login_resp = requests.post(login_url, json=login_payload, timeout=30)
        assert login_resp.status_code == 200, f"User login failed: {login_resp.text}"
        login_json = login_resp.json()
        user = login_json.get("user")
        if user and isinstance(user, dict):
            user_id = user.get("_id") or user.get("id")
        else:
            user_id = login_json.get("_id") or login_json.get("id")
        assert user_id, "User ID not found in login response"

        # Step 2: Call plan adjustment generation endpoint
        plan_adjustment_url = f"{BASE_URL}/api/v1/analysis/{user_id}/plan-adjustment"
        plan_adjustment_payload = {
            "reason": "Initial plan adjustment for testing"
        }
        resp = requests.post(plan_adjustment_url, headers=HEADERS, json=plan_adjustment_payload, timeout=30)
        assert resp.status_code == 200, f"Plan adjustment generation failed with status {resp.status_code}: {resp.text}"
        # Validate response message (assuming response message contains "plan adjustment generated successfully")
        resp_json = resp.json()
        message = resp_json.get("message", "").lower()
        assert "plan adjustment generated successfully" in message or resp.text.lower().find("plan adjustment generated successfully") >= 0, "Unexpected response message"
    finally:
        # Cleanup: delete the user created if API supports user deletion or ignore if not specified
        pass

test_post_api_v1_analysis_customer_plan_adjustment_generation()
