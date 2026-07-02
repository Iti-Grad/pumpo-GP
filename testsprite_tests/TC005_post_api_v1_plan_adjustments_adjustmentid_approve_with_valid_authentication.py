import requests

BASE_URL = "http://localhost:8000"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
HEADERS = {"Authorization": f"Bearer {TOKEN}"}
TIMEOUT = 30


def test_post_api_v1_plan_adjustments_adjustmentid_approve_with_valid_auth():
    # Step 1: Create a new plan adjustment proposal to get a valid adjustmentId
    # Need a valid customerId and reason for creating plan adjustment
    # We are to assume we do not have a resource ID, so create it first

    # To get a customerId, we can assume user _id from token (6a410069cabed96115d95711)
    customer_id = "6a410069cabed96115d95711"
    plan_adjustment_url = f"{BASE_URL}/api/v1/analysis/{customer_id}/plan-adjustment"

    new_adjustment_id = None

    try:
        # Create plan adjustment proposal
        create_response = requests.post(
            plan_adjustment_url,
            json={"reason": "Testing approval of plan adjustment"},
            headers=HEADERS,
            timeout=TIMEOUT,
        )
        assert create_response.status_code == 200, f"Create adjustment failed: {create_response.text}"
        create_resp_json = create_response.json()
        assert create_resp_json.get("success") is True, "Create adjustment reported failure"
        data = create_resp_json.get("data")
        assert data is not None, "Response missing data field"
        # Expecting adjustmentId in returned data? Without explicit schema, assume 'adjustmentId' or '_id'
        # Try common keys:
        if "adjustmentId" in data:
            new_adjustment_id = data["adjustmentId"]
        elif "_id" in data:
            new_adjustment_id = data["_id"]
        else:
            # fallback: try id in keys
            new_adjustment_id = next(iter(data.values())) if data else None

        assert new_adjustment_id, "No adjustmentId found in creation response"

        # Step 2: Approve the plan adjustment with the obtained adjustmentId
        approve_url = f"{BASE_URL}/api/v1/plan-adjustments/{new_adjustment_id}/approve"
        approve_response = requests.post(
            approve_url,
            headers=HEADERS,
            timeout=TIMEOUT,
        )
        assert approve_response.status_code == 200, f"Approve adjustment failed: {approve_response.text}"
        approve_resp_json = approve_response.json()
        assert approve_resp_json.get("success") is True, "Approve adjustment reported failure"
        assert "approved" in approve_resp_json.get("message", "").lower(), "Approval confirmation message missing"

    finally:
        # Cleanup: attempt to delete the created plan adjustment if API supports deletion.
        # No delete endpoint detailed in PRD, so skip deletion.
        pass


test_post_api_v1_plan_adjustments_adjustmentid_approve_with_valid_auth()