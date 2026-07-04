import requests

BASE_URL = "http://localhost:8000"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"

HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}

def test_reject_plan_adjustment_with_valid_auth():
    adjustment_id = None
    customer_id = None
    # To reject a plan adjustment, first create one (requires customerId and reason)
    try:
        # 1. Get a customerId to create a plan adjustment
        # Assumption: We use the userId from token for testing as customerId
        # Since userId is "6a410069cabed96115d95711" from the token payload "_id"
        customer_id = "6a410069cabed96115d95711"

        # 2. Create a plan adjustment proposal for this customer
        create_url = f"{BASE_URL}/api/v1/analysis/{customer_id}/plan-adjustment"
        payload = {"reason": "Test rejection of plan adjustment"}
        resp_create = requests.post(create_url, headers=HEADERS, json=payload, timeout=30)
        assert resp_create.status_code == 200
        resp_create_json = resp_create.json()
        assert resp_create_json.get("success") is True
        data = resp_create_json.get("data")
        assert data is not None
        adjustment_id = data.get("adjustmentId") or data.get("_id") or data.get("id")
        assert adjustment_id is not None, "No adjustmentId returned in creation response"

        # 3. Reject the created plan adjustment
        reject_url = f"{BASE_URL}/api/v1/plan-adjustments/{adjustment_id}/reject"
        resp_reject = requests.post(reject_url, headers=HEADERS, timeout=30)
        assert resp_reject.status_code == 200
        resp_reject_json = resp_reject.json()
        assert resp_reject_json.get("success") is True
        message = resp_reject_json.get("message", "").lower()
        assert "rejected" in message or "reject" in message

    finally:
        # Optionally clean up by deleting the created adjustment if API supports it
        # No delete endpoint info provided so skip cleanup
        pass

test_reject_plan_adjustment_with_valid_auth()