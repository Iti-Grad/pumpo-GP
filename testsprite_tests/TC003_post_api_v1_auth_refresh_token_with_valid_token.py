import requests

def test_post_api_v1_auth_refresh_token_with_valid_token():
    base_url = "http://localhost:8000"
    refresh_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"

    url = f"{base_url}/api/v1/auth/refresh-token"
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "refreshToken": refresh_token
    }

    try:
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        assert response.status_code == 200, f"Expected status code 200 but got {response.status_code}"
        json_response = response.json()
        assert "data" in json_response, "Response JSON missing 'data' field"
        data = json_response["data"]
        assert "accessToken" in data, "'accessToken' not found in response data"
        assert "refreshToken" in data, "'refreshToken' not found in response data"
        assert isinstance(data["accessToken"], str) and data["accessToken"], "Invalid accessToken value"
        assert isinstance(data["refreshToken"], str) and data["refreshToken"], "Invalid refreshToken value"
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

test_post_api_v1_auth_refresh_token_with_valid_token()
