import requests

BASE_URL = "http://localhost:8000"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json",
    "Accept": "application/json"
}

def test_get_api_v1_payments_verify_session_with_valid_session_id():
    # Step 1: Create a Stripe checkout session to get a valid session ID
    create_session_url = f"{BASE_URL}/api/v1/payments/create-checkout-session"
    payload = {
        "coachId": "coach_dummy_id_123",
        "amount": 100
    }

    session_id = None
    try:
        create_response = requests.post(create_session_url, json=payload, headers=HEADERS, timeout=30)
        assert create_response.status_code == 200, f"Expected 200 when creating checkout session, got {create_response.status_code}"
        create_data = create_response.json()
        assert "data" in create_data and create_data["success"] is True, "Response missing 'data' or not successful"
        # According to usual Stripe checkout session response, session id should be inside data
        session_info = create_data["data"]
        session_id = session_info.get("id")
        assert session_id, "Checkout session ID not found in response data"

        # Step 2: Verify the Stripe checkout session with valid session ID
        verify_url = f"{BASE_URL}/api/v1/payments/verify-session/{session_id}"
        verify_response = requests.get(verify_url, headers=HEADERS, timeout=30)

        assert verify_response.status_code == 200, f"Expected 200 when verifying session, got {verify_response.status_code}"
        verify_json = verify_response.json()
        assert "data" in verify_json and verify_json["success"] is True, "Verify session response missing 'data' or not successful"
        data = verify_json["data"]
        # Check presence of typical Stripe session verification details (could be id, status, amount, etc.)
        assert isinstance(data, dict), "Verification data should be a dictionary"
        assert data.get("id") == session_id, "Verification session id does not match requested session id"
    finally:
        # Cleanup: There is no DELETE endpoint in PRD to remove checkout session.
        # Normally, Stripe sessions expire automatically, so no deletion done here.
        pass

test_get_api_v1_payments_verify_session_with_valid_session_id()
