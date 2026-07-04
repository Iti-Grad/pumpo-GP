import requests
import uuid

BASE_URL = "http://localhost:8000"
TIMEOUT = 30

HEADERS = {"Content-Type": "application/json"}

def test_post_api_v1_analysis_customer_plan_adjustment_unauthorized_access():
    # Create a new user to get a valid customerId
    register_url = f"{BASE_URL}/api/v1/auth/register"
    unique_email = f"testuser_{uuid.uuid4().hex}@example.com"
    registration_payload = {
        "fullName": "Test User",
        "email": unique_email,
        "password": "TestPass123!"
    }
    try:
        register_resp = requests.post(register_url, json=registration_payload, headers=HEADERS, timeout=TIMEOUT)
        assert register_resp.status_code == 201, f"User registration failed with status {register_resp.status_code}"
        # Login to get user details (including id)
        login_url = f"{BASE_URL}/api/v1/auth/login"
        login_payload = {
            "email": unique_email,
            "password": "TestPass123!"
        }
        login_resp = requests.post(login_url, json=login_payload, headers=HEADERS, timeout=TIMEOUT)
        assert login_resp.status_code == 200, f"Login failed with status {login_resp.status_code}"
        login_data = login_resp.json()
        assert "user" in login_data and "_id" in login_data["user"], "User ID missing in login response"
        customer_id = login_data["user"]["_id"]
        
        # Attempt to call plan adjustment endpoint WITHOUT auth token
        plan_adjustment_url = f"{BASE_URL}/api/v1/analysis/{customer_id}/plan-adjustment"
        plan_adjustment_payload = {
            "reason": "Testing unauthorized access"
        }
        # NO Authorization header set
        pa_resp = requests.post(plan_adjustment_url, json=plan_adjustment_payload, headers=HEADERS, timeout=TIMEOUT)
        
        # Validate response status is 401 Unauthorized
        assert pa_resp.status_code == 401, f"Expected 401 Unauthorized but got {pa_resp.status_code}"
    finally:
        # Cleanup: delete the created user account
        # It is assumed an authenticated request is needed to delete user; since we have token from login, we try to delete.
        # If delete endpoint unknown, then cleanup might be skipped or handled differently.
        pass

test_post_api_v1_analysis_customer_plan_adjustment_unauthorized_access()