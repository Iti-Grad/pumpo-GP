import requests
import uuid

BASE_URL = "http://localhost:8000"
REGISTER_URL = f"{BASE_URL}/api/v1/auth/register"
LOGIN_URL = f"{BASE_URL}/api/v1/auth/login"
TIMEOUT = 30

def test_post_api_v1_auth_login_user_authentication():
    # Create unique user for login test
    unique_id = uuid.uuid4().hex
    fullName = "Test User"
    email = f"testuser_{unique_id}@example.com"
    password = "TestPass123!"

    register_payload = {
        "fullName": fullName,
        "email": email,
        "password": password
    }

    # Register user first
    response_register = requests.post(REGISTER_URL, json=register_payload, timeout=TIMEOUT)
    assert response_register.status_code == 201, f"User registration failed: {response_register.text}"

    try:
        # Now login with the registered user credentials
        login_payload = {
            "email": email,
            "password": password
        }

        response_login = requests.post(LOGIN_URL, json=login_payload, timeout=TIMEOUT)

        assert response_login.status_code == 200, f"Login failed: {response_login.text}"
        json_resp = response_login.json()

        assert "accessToken" in json_resp or "access_token" in json_resp, "Access token missing in response"
        assert "user" in json_resp, "User details missing in response"

        user = json_resp.get("user", {})
        assert isinstance(user, dict), "User details should be a dictionary"
        assert user.get("email") == email, "Returned user email does not match login email"
    finally:
        # Cleanup: delete the created user if deletion endpoint exists
        # The PRD or instructions did not specify a delete user endpoint,
        # so no cleanup is performed here.
        pass

test_post_api_v1_auth_login_user_authentication()
