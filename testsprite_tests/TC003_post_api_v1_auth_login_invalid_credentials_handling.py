import requests
import uuid

BASE_URL = "http://localhost:8000"
TIMEOUT = 30

def test_post_api_v1_auth_login_invalid_credentials_handling():
    register_url = f"{BASE_URL}/api/v1/auth/register"
    login_url = f"{BASE_URL}/api/v1/auth/login"

    unique_email = f"invalid_user_{uuid.uuid4()}@example.com"
    password = "InvalidPass123!"

    # Register a new user with unique email
    register_payload = {
        "fullName": "Invalid User Test",
        "email": unique_email,
        "password": password
    }

    try:
        register_resp = requests.post(register_url, json=register_payload, timeout=TIMEOUT)
        assert register_resp.status_code == 201, f"User registration failed with status {register_resp.status_code}, response: {register_resp.text}"

        # Attempt login with invalid password to trigger 401
        login_payload = {
            "email": unique_email,
            "password": "WrongPassword!"
        }
        login_resp = requests.post(login_url, json=login_payload, timeout=TIMEOUT)

        assert login_resp.status_code == 401, f"Expected 401 status for invalid credentials but got {login_resp.status_code}"
        json_resp = login_resp.json()
        # Check if error message indicates invalid credentials
        assert any(k in json_resp for k in ['message', 'error']), "Response missing error message"
        error_message = json_resp.get("message", "") or json_resp.get("error", "")
        assert "invalid" in error_message.lower(), f"Error message does not indicate invalid credentials: {error_message}"

    finally:
        # Cleanup: delete the user if an endpoint existed but since none is documented, pass
        pass

test_post_api_v1_auth_login_invalid_credentials_handling()