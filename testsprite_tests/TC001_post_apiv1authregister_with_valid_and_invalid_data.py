import requests
import uuid

BASE_URL = "http://localhost:8000"
REGISTER_ENDPOINT = "/api/v1/auth/register"
TIMEOUT = 30

def test_post_apiv1authregister_with_valid_and_invalid_data():
    unique_suffix = uuid.uuid4().hex[:8]
    headers = {
        "Content-Type": "application/json"
    }

    # 1. Test valid registration data
    valid_payload = {
        "fullName": "Test User",
        "email": f"testuser{unique_suffix}@example.com",
        "username": f"testuser_{unique_suffix}",
        "password": "ValidPassword123!"
    }
    response = requests.post(
        BASE_URL + REGISTER_ENDPOINT,
        json=valid_payload,
        headers=headers,
        timeout=TIMEOUT
    )
    assert response.status_code == 201, f"Expected status 201, got {response.status_code}"
    # The response body is a success message; no user resource id returned to clean up

    # 2. Test missing fields
    missing_fields_payloads = [
        {"email": f"testuser{unique_suffix}@example.com", "username": f"user_{unique_suffix}", "password": "pass123"},
        {"fullName": "Test User", "username": f"user_{unique_suffix}", "password": "pass123"},
        {"fullName": "Test User", "email": f"testuser{unique_suffix}@example.com", "password": "pass123"},
        {"fullName": "Test User", "email": f"testuser{unique_suffix}@example.com", "username": f"user_{unique_suffix}"},
    ]
    for payload in missing_fields_payloads:
        resp = requests.post(
            BASE_URL + REGISTER_ENDPOINT,
            json=payload,
            headers=headers,
            timeout=TIMEOUT
        )
        assert resp.status_code == 400, f"Expected status 400 for missing fields, got {resp.status_code}"

    # 3. Test invalid fields (empty strings, invalid email format)
    invalid_payloads = [
        {"fullName": "", "email": f"testuser{unique_suffix}@example.com", "username": f"user_{unique_suffix}", "password": "pass123"},
        {"fullName": "Test User", "email": "invalidemail", "username": f"user_{unique_suffix}", "password": "pass123"},
        {"fullName": "Test User", "email": f"testuser{unique_suffix}@example.com", "username": "", "password": "pass123"},
        {"fullName": "Test User", "email": f"testuser{unique_suffix}@example.com", "username": f"user_{unique_suffix}", "password": ""},
    ]
    for payload in invalid_payloads:
        resp = requests.post(
            BASE_URL + REGISTER_ENDPOINT,
            json=payload,
            headers=headers,
            timeout=TIMEOUT
        )
        assert resp.status_code == 400, f"Expected status 400 for invalid fields, got {resp.status_code}"

test_post_apiv1authregister_with_valid_and_invalid_data()