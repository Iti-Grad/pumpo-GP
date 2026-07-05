import requests
import uuid

BASE_URL = "http://localhost:8000"
TIMEOUT = 30

def test_post_api_v1_auth_refresh_token_valid_token():
    # Register a new user to get a valid refresh token
    unique_username = f"testuser_{uuid.uuid4().hex[:8]}"
    register_url = f"{BASE_URL}/api/v1/auth/register"
    register_payload = {
        "fullName": "Test User",
        "email": f"{unique_username}@example.com",
        "password": "TestPassword123!"
    }
    headers = {"Content-Type": "application/json"}

    # Login user to get refresh token
    login_url = f"{BASE_URL}/api/v1/auth/login"
    login_payload = {
        "email": register_payload["email"],
        "password": register_payload["password"]
    }

    refresh_token_url = f"{BASE_URL}/api/v1/auth/refresh-token"

    user_id = None

    try:
        # Register user
        reg_resp = requests.post(register_url, json=register_payload, headers=headers, timeout=TIMEOUT)
        assert reg_resp.status_code == 201, f"Expected 201 Created, got {reg_resp.status_code}"
        reg_data = reg_resp.json()
        assert isinstance(reg_data, dict)

        # Login user
        login_resp = requests.post(login_url, json=login_payload, headers=headers, timeout=TIMEOUT)
        assert login_resp.status_code == 200, f"Expected 200 OK on login, got {login_resp.status_code}"
        login_data = login_resp.json()
        assert "accessToken" in login_data and "refreshToken" in login_data
        refresh_token = login_data["refreshToken"]

        # Refresh token using valid refreshToken
        refresh_payload = {"refreshToken": refresh_token}
        refresh_resp = requests.post(refresh_token_url, json=refresh_payload, headers=headers, timeout=TIMEOUT)
        assert refresh_resp.status_code == 200, f"Expected 200 OK on refresh token, got {refresh_resp.status_code}"
        refresh_data = refresh_resp.json()
        assert "accessToken" in refresh_data and "refreshToken" in refresh_data
    finally:
        # Cleanup: delete created user if API supports user deletion
        # As no delete endpoint info provided, skip this step
        pass

test_post_api_v1_auth_refresh_token_valid_token()