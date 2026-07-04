import requests

def test_post_api_v1_auth_login_with_valid_credentials():
    base_url = "http://localhost:8000"
    login_url = f"{base_url}/api/v1/auth/login"
    headers = {
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
    }
    payload = {
        "email": "euna_stanton@hotmail.com",
        "password": "validPassword123"
    }

    try:
        response = requests.post(login_url, json=payload, headers=headers, timeout=30)
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

    assert response.status_code == 200, f"Expected status code 200 but got {response.status_code}"
    json_resp = response.json()
    assert "data" in json_resp, "Response JSON does not contain 'data'"
    data = json_resp["data"]
    assert "accessToken" in data and isinstance(data["accessToken"], str) and data["accessToken"], "accessToken missing or empty in response data"
    assert "user" in data and isinstance(data["user"], dict), "User details missing or invalid in response data" 

test_post_api_v1_auth_login_with_valid_credentials()