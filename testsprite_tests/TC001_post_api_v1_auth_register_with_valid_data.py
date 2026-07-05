import requests

def test_post_api_v1_auth_register_with_valid_data():
    base_url = "http://localhost:8000"
    endpoint = "/api/v1/auth/register"
    url = base_url + endpoint
    headers = {
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI",
        "Content-Type": "application/json"
    }
    payload = {
        "fullName": "Test User",
        "email": "test.user@example.com",
        "username": "testuser123",
        "password": "StrongP@ssw0rd!"
    }
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        assert response.status_code == 201, f"Expected status code 201 but got {response.status_code}"
        json_response = response.json()
        assert "data" in json_response, "'data' envelope missing in response"
        data = json_response["data"]
        # Check created user fields presence and correctness
        assert isinstance(data, dict), "Data is not an object"
        assert data.get("fullName") == payload["fullName"], "fullName mismatch in response"
        assert data.get("email") == payload["email"], "email mismatch in response"
        assert data.get("username") == payload["username"], "username mismatch in response"
        assert "password" not in data, "Password should not be returned in response"
        assert json_response.get("success") is True, "Success flag not true in response"
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

test_post_api_v1_auth_register_with_valid_data()