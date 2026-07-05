import requests

def test_post_api_v1_plan_adjustments_adjustment_reject_not_found():
    base_url = "http://localhost:8000"
    adjustment_id = "nonexistent-adjustment-id-12345"
    url = f"{base_url}/api/v1/plan-adjustments/{adjustment_id}/reject"
    headers = {
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
    }
    try:
        response = requests.post(url, headers=headers, timeout=30)
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"
    assert response.status_code == 404, f"Expected status code 404 but got {response.status_code}"
    try:
        json_response = response.json()
    except ValueError:
        json_response = None
    if json_response:
        assert "error" in json_response or "message" in json_response, "Response JSON should have error or message key"
    else:
        # Accept empty or non-JSON body but still expect 404
        pass

test_post_api_v1_plan_adjustments_adjustment_reject_not_found()