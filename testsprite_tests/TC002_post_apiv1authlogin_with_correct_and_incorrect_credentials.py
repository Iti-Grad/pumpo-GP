import requests
import uuid

BASE_URL = "http://localhost:8000"
REGISTER_ENDPOINT = "/api/v1/auth/register"
LOGIN_ENDPOINT = "/api/v1/auth/login"
TIMEOUT = 30

def test_post_apiv1authlogin_correct_and_incorrect_credentials():
    unique_suffix = str(uuid.uuid4()).replace("-", "")[:8]
    full_name = "Test User"
    email = f"testuser_{unique_suffix}@example.com"
    username = f"testuser_{unique_suffix}"
    password = "TestPassword123!"

    # Register a new user first to test login
    register_payload = {
        "fullName": full_name,
        "email": email,
        "username": username,
        "password": password
    }
    register_response = requests.post(
        BASE_URL + REGISTER_ENDPOINT,
        json=register_payload,
        timeout=TIMEOUT
    )
    assert register_response.status_code == 201, f"Registration failed: {register_response.text}"

    try:
        # Test login with correct credentials
        login_payload_correct = {
            "email": email,
            "password": password
        }
        login_response_correct = requests.post(
            BASE_URL + LOGIN_ENDPOINT,
            json=login_payload_correct,
            timeout=TIMEOUT
        )
        assert login_response_correct.status_code == 200, f"Login with correct credentials failed: {login_response_correct.text}"
        login_data = login_response_correct.json()
        assert "access_token" in login_data, "Access token missing in login response"
        assert "user" in login_data, "User details missing in login response"

        # Test login with incorrect email
        login_payload_bad_email = {
            "email": f"wrong_{email}",
            "password": password
        }
        login_response_bad_email = requests.post(
            BASE_URL + LOGIN_ENDPOINT,
            json=login_payload_bad_email,
            timeout=TIMEOUT
        )
        assert login_response_bad_email.status_code == 401, f"Expected 401 for incorrect email but got {login_response_bad_email.status_code}"
        bad_email_resp_json = login_response_bad_email.json()
        assert "invalid credentials" in str(bad_email_resp_json).lower(), "Expected invalid credentials message for bad email"

        # Test login with incorrect password
        login_payload_bad_password = {
            "email": email,
            "password": "WrongPassword!"
        }
        login_response_bad_password = requests.post(
            BASE_URL + LOGIN_ENDPOINT,
            json=login_payload_bad_password,
            timeout=TIMEOUT
        )
        assert login_response_bad_password.status_code == 401, f"Expected 401 for incorrect password but got {login_response_bad_password.status_code}"
        bad_pass_resp_json = login_response_bad_password.json()
        assert "invalid credentials" in str(bad_pass_resp_json).lower(), "Expected invalid credentials message for bad password"

    finally:
        # Cleanup: delete the user if API supported it (not in PRD),
        # so no deletion step as per given info
        pass

test_post_apiv1authlogin_correct_and_incorrect_credentials()
