import requests
import uuid

BASE_URL = "http://localhost:8000"
REGISTER_PATH = "/api/v1/auth/register"
TIMEOUT = 30


def test_post_api_v1_auth_register_user_account_creation():
    unique_id = str(uuid.uuid4()).replace("-", "")[:12]
    full_name = f"Test User {unique_id}"
    email = f"testuser_{unique_id}@example.com"
    password = "StrongPassword!23"

    url = BASE_URL + REGISTER_PATH
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "fullName": full_name,
        "email": email,
        "password": password
    }

    try:
        response = requests.post(url, json=payload, headers=headers, timeout=TIMEOUT)
        assert response.status_code == 201, f"Expected status 201, got {response.status_code}"
        # Additional checks can be added here if response body schema is known
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"


test_post_api_v1_auth_register_user_account_creation()