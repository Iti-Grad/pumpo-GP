import requests

def test_post_api_v1_plan_adjustments_adjustment_approve_not_found():
    base_url = "http://localhost:8000"
    adjustment_id = "000000000000000000000000"  # Non-existing adjustmentId
    url = f"{base_url}/api/v1/plan-adjustments/{adjustment_id}/approve"
    headers = {
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI",
        "Content-Type": "application/json"
    }
    try:
        response = requests.post(url, headers=headers, timeout=30)
        assert response.status_code == 404, f"Expected 404, got {response.status_code}. Response: {response.text}"
        json_resp = response.json()
        assert isinstance(json_resp, dict) and "message" in json_resp and "adjustment not found" in json_resp["message"].lower(), 
        f"Expected error message containing 'adjustment not found', got {json_resp}"
    except requests.RequestException as e:
        assert False, f"Request failed: {str(e)}"

test_post_api_v1_plan_adjustments_adjustment_approve_not_found()