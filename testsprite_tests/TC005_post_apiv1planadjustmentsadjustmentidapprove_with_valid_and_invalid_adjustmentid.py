import requests
import uuid

BASE_URL = "http://localhost:8000"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
HEADERS = {"Authorization": f"Bearer {TOKEN}"}
TIMEOUT = 30


def test_post_apiv1planadjustmentsadjustmentidapprove_with_valid_and_invalid_adjustmentid():
    # To test approval with a valid adjustmentId, first create a plan adjustment to get an adjustmentId.
    # The plan adjustment creation needs a customerId and a reason.
    # Since customerId is required but not given, we will create a new user to act as customer,
    # then create a plan adjustment for that user.

    # Step 1: Register a new user (customer)
    register_url = f"{BASE_URL}/api/v1/auth/register"
    unique_username = f"testuser_{uuid.uuid4().hex[:8]}"
    register_payload = {
        "fullName": "Test User",
        "email": f"{unique_username}@example.com",
        "username": unique_username,
        "password": "TestPassword123!"
    }
    user_id = None
    adjustment_id = None
    try:
        register_resp = requests.post(register_url, json=register_payload, timeout=TIMEOUT)
        assert register_resp.status_code == 201, f"User registration failed: {register_resp.text}"
        # Step 2: Login the new user to get token
        login_url = f"{BASE_URL}/api/v1/auth/login"
        login_payload = {
            "email": register_payload["email"],
            "password": register_payload["password"]
        }
        login_resp = requests.post(login_url, json=login_payload, timeout=TIMEOUT)
        assert login_resp.status_code == 200, f"User login failed: {login_resp.text}"
        login_data = login_resp.json()
        access_token = login_data.get("accessToken") or login_data.get("access_token")
        assert access_token, "No access token returned on login"
        # extract user id from returned user details if available
        user_info = login_data.get("user") or {}
        user_id = user_info.get("_id") or user_info.get("id")
        assert user_id, "No user id returned on login"

        headers_auth = {"Authorization": f"Bearer {access_token}"}

        # Step 3: Create a plan adjustment for that user
        plan_adjustment_url = f"{BASE_URL}/api/v1/analysis/{user_id}/plan-adjustment"
        plan_adjustment_payload = {"reason": "Increasing workout intensity for improved performance"}
        plan_adjustment_resp = requests.post(plan_adjustment_url, json=plan_adjustment_payload, headers=headers_auth, timeout=TIMEOUT)
        assert plan_adjustment_resp.status_code == 200, f"Plan adjustment creation failed: {plan_adjustment_resp.text}"
        adjustment_resp_json = plan_adjustment_resp.json()
        # Try to find adjustmentId in response (depending on API response)
        # Common property keys could be 'adjustmentId', 'id', '_id'
        if isinstance(adjustment_resp_json, dict):
            adjustment_id = (
                adjustment_resp_json.get("adjustmentId")
                or adjustment_resp_json.get("id")
                or adjustment_resp_json.get("_id")
            )
        assert adjustment_id, "No adjustmentId returned after plan adjustment creation"

        # Step 4a: Approve the plan adjustment with valid adjustmentId
        approve_url_valid = f"{BASE_URL}/api/v1/plan-adjustments/{adjustment_id}/approve"
        approve_resp_valid = requests.post(approve_url_valid, headers=headers_auth, timeout=TIMEOUT)
        assert approve_resp_valid.status_code == 200, f"Approval failed for valid adjustmentId: {approve_resp_valid.text}"

        # Step 4b: Attempt approval with invalid/non-existent adjustmentId
        fake_adjustment_id = "609e1234abcdef0000000000"  # presumably non-existent
        approve_url_invalid = f"{BASE_URL}/api/v1/plan-adjustments/{fake_adjustment_id}/approve"
        approve_resp_invalid = requests.post(approve_url_invalid, headers=headers_auth, timeout=TIMEOUT)
        assert approve_resp_invalid.status_code == 404, f"Expected 404 for non-existent adjustmentId, got {approve_resp_invalid.status_code}"

    finally:
        # Cleanup: if adjustment created, try to reject/delete or revert it if API supported (not documented here)
        # No delete endpoint provided, so skipping adjustment cleanup.
        pass


test_post_apiv1planadjustmentsadjustmentidapprove_with_valid_and_invalid_adjustmentid()
