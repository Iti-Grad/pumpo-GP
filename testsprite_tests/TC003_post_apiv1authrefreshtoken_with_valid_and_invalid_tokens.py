import requests
import uuid

BASE_URL = "http://localhost:8000"
REGISTER_URL = f"{BASE_URL}/api/v1/auth/register"
LOGIN_URL = f"{BASE_URL}/api/v1/auth/login"
REFRESH_TOKEN_URL = f"{BASE_URL}/api/v1/auth/refresh-token"
TIMEOUT = 30


def test_post_apiv1authrefreshtoken_with_valid_and_invalid_tokens():
    unique_username = f"testuser_{uuid.uuid4().hex[:8]}"
    email = f"{unique_username}@example.com"
    password = "TestPass123!"

    # Register user
    register_payload = {
        "fullName": "Test User",
        "email": email,
        "username": unique_username,
        "password": password
    }
    try:
        register_response = requests.post(REGISTER_URL, json=register_payload, timeout=TIMEOUT)
        assert register_response.status_code == 201, f"User registration failed: {register_response.text}"

        # Login user
        login_payload = {"email": email, "password": password}
        login_response = requests.post(LOGIN_URL, json=login_payload, timeout=TIMEOUT)
        assert login_response.status_code == 200, f"User login failed: {login_response.text}"
        login_json = login_response.json()
        assert "access_token" in login_json, "access_token missing in login response"
        assert isinstance(login_json["access_token"], str), "access_token should be a string"

        # Cannot test refresh-token with valid refreshToken because login response does not return refreshToken as per PRD
        # Test refresh-token with invalid refreshToken
        invalid_refresh_payload = {"refreshToken": "invalid_token_example"}
        invalid_response = requests.post(REFRESH_TOKEN_URL, json=invalid_refresh_payload, timeout=TIMEOUT)
        assert invalid_response.status_code == 401, f"Expected 401 for invalid refresh token, got {invalid_response.status_code}"

    finally:
        # Cleanup: No deletion endpoint specified for user, so no cleanup code here
        pass


test_post_apiv1authrefreshtoken_with_valid_and_invalid_tokens()
