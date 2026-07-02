import requests

BASE_URL = "http://localhost:8000"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"

def test_post_api_v1_payments_create_checkout_session_with_valid_data():
    url = f"{BASE_URL}/api/v1/payments/create-checkout-session"

    headers = {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }

    # Since no specific resource ID is provided, create a temporary coach resource first.
    # However, the PRD doesn't have an endpoint to create a coach.
    # For the purpose of this test, we will assume a valid coachId is known or created externally.
    # We create a dummy coachId here to comply with the test instructions.
    coach_id = "valid_coach_id_12345"
    amount = 5000  # assuming amount in smallest currency unit (e.g., cents)

    payload = {
        "coachId": coach_id,
        "amount": amount
    }

    try:
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        assert response.status_code == 200, f"Expected status 200, got {response.status_code}"

        json_response = response.json()
        assert isinstance(json_response, dict), "Response is not a JSON object"
        assert "data" in json_response, "'data' envelope missing in response"
        data = json_response["data"]

        # Validate presence of expected checkout session details
        # Typical Stripe checkout session response includes id, url, etc.
        assert "id" in data and isinstance(data["id"], str) and data["id"], "Checkout session 'id' missing or invalid"
        assert "url" in data and isinstance(data["url"], str) and data["url"], "Checkout session 'url' missing or invalid"

        assert json_response.get("success") is True, "'success' field is not True"
        assert isinstance(json_response.get("message"), str), "'message' field missing or not string"

    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

test_post_api_v1_payments_create_checkout_session_with_valid_data()