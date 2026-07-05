import requests
import uuid

BASE_URL = "http://localhost:8000"
REGISTER_URL = f"{BASE_URL}/api/v1/auth/register"
LOGIN_URL = f"{BASE_URL}/api/v1/auth/login"
PLAN_ADJUSTMENT_URL_TEMPLATE = f"{BASE_URL}/api/v1/analysis/{{customerId}}/plan-adjustment"
TIMEOUT = 30

def test_post_apiv1analysiscustomeridplanadjustment_with_auth_and_reason():
    # Generate unique username and email
    unique_suffix = str(uuid.uuid4()).replace('-', '')[:8]
    username = f"testuser_{unique_suffix}"
    email = f"{username}@example.com"
    password = "TestPass123!"

    headers_json = {"Content-Type": "application/json"}

    # Register user
    register_payload = {
        "fullName": "Test User",
        "email": email,
        "username": username,
        "password": password
    }
    try:
        register_resp = requests.post(REGISTER_URL, json=register_payload, headers=headers_json, timeout=TIMEOUT)
    except Exception as e:
        assert False, f"User registration request failed: {e}"
    assert register_resp.status_code == 201, f"Expected 201 on registration but got {register_resp.status_code}, response: {register_resp.text}"

    # Login to get access token
    login_payload = {
        "email": email,
        "password": password
    }
    try:
        login_resp = requests.post(LOGIN_URL, json=login_payload, headers=headers_json, timeout=TIMEOUT)
    except Exception as e:
        assert False, f"User login request failed: {e}"
    assert login_resp.status_code == 200, f"Expected 200 on login but got {login_resp.status_code}, response: {login_resp.text}"
    login_json = login_resp.json()
    access_token = login_json.get("accessToken")
    user_info = login_json.get("user") or {}
    customer_id = user_info.get("_id")
    assert access_token, "Access token missing in login response"
    assert customer_id, "User ID missing in login response"

    headers_auth = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {access_token}"
    }

    plan_adjustment_payload = {
        "reason": "Client requested plan revision due to schedule changes."
    }

    plan_adjustment_url = PLAN_ADJUSTMENT_URL_TEMPLATE.format(customerId=customer_id)

    # Test authenticated request with reason
    try:
        resp_auth = requests.post(plan_adjustment_url, json=plan_adjustment_payload, headers=headers_auth, timeout=TIMEOUT)
    except Exception as e:
        assert False, f"Authenticated plan adjustment request failed: {e}"
    assert resp_auth.status_code == 200, f"Expected 200 for authenticated request but got {resp_auth.status_code}, response: {resp_auth.text}"
    resp_auth_json = resp_auth.json()
    # Check response content contains success message or keys
    success_messages = ["plan adjustment generated successfully", "success"]
    resp_text_lower = str(resp_auth_json).lower()
    assert any(msg in resp_text_lower for msg in success_messages), f"Response does not confirm success: {resp_auth_json}"

    # Test unauthenticated request (without Authorization header)
    try:
        resp_unauth = requests.post(plan_adjustment_url, json=plan_adjustment_payload, headers={"Content-Type": "application/json"}, timeout=TIMEOUT)
    except Exception as e:
        assert False, f"Unauthenticated plan adjustment request failed: {e}"
    assert resp_unauth.status_code == 401, f"Expected 401 for unauthenticated request but got {resp_unauth.status_code}, response: {resp_unauth.text}"

test_post_apiv1analysiscustomeridplanadjustment_with_auth_and_reason()
