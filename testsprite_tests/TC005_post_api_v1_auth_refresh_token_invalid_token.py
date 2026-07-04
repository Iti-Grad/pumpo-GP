import requests

BASE_URL = "http://localhost:8000"
TIMEOUT = 30

def test_post_api_v1_auth_refresh_token_invalid_token():
    url = f"{BASE_URL}/api/v1/auth/refresh-token"
    invalid_refresh_token_payload = {
        "refreshToken": "invalid.token.value"
    }
    headers = {
        "Content-Type": "application/json"
    }
    response = requests.post(url, json=invalid_refresh_token_payload, headers=headers, timeout=TIMEOUT)
    # Assert the response status code is 401 Unauthorized
    assert response.status_code == 401, f"Expected status 401 but got {response.status_code}"
    # Assert the response message contains invalid refresh token message
    response_json = {}
    try:
        response_json = response.json()
    except Exception:
        pass
    assert ("invalid refresh token" in str(response_json).lower()) or ("invalid refresh token" in response.text.lower()),\
        "Response does not indicate an invalid refresh token error"

test_post_api_v1_auth_refresh_token_invalid_token()