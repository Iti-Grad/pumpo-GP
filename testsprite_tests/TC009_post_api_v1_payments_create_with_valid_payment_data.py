import requests

BASE_URL = "http://localhost:8000"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTQxMDA2OWNhYmVkOTYxMTVkOTU3MTEiLCJlbWFpbCI6ImV1bmFfc3RhbnRvbkBob3RtYWlsLmNvbSIsInVzZXJuYW1lIjoibWVsb2R5X2N1bW1pbmdzNCIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc4Mjk0NzAxNSwiZXhwIjoxNzgzMDMzNDE1fQ.jNRJpHuExGqYwvT0iUvi7PnLIucRKiesIhOqj9kJUuI"
HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}
TIMEOUT = 30

def test_post_api_v1_payments_create_with_valid_payment_data():
    import json

    # Since no resource ID is provided and to test a valid payment,
    # we assume userId and coachId must be valid existing IDs.
    # For testing, we will create a dummy user and a dummy coach if needed.
    # But PRD does not have user creation here, token corresponds to a Customer user.
    # We will use the userId from the token payload to avoid creating another user.
    # For coachId, we will create a dummy coach user.
    # To keep it simple, assume the userId from the token and a fixed dummy coachId.
    # If there was no coach creation endpoint, we can simulate coachId as any string.

    # Extract userId from token payload (decoded manually as per PRD, here hardcoded)
    # userId from token: "6a410069cabed96115d95711"
    user_id = "6a410069cabed96115d95711"
    # For coachId, generate a dummy unique string or fixed string
    coach_id = "6a420069cabed96115d95799"
    amount = 100.50
    payment_method = "manual"

    data = {
        "userId": user_id,
        "coachId": coach_id,
        "amount": amount,
        "paymentMethod": payment_method
    }

    try:
        response = requests.post(
            f"{BASE_URL}/api/v1/payments/create",
            headers=HEADERS,
            json=data,
            timeout=TIMEOUT
        )
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

    assert response.status_code == 201, f"Expected status 201 but got {response.status_code}, response: {response.text}"

    response_json = {}
    try:
        response_json = response.json()
    except Exception as e:
        assert False, f"Response not in JSON format: {e}"

    # Validate the standard data envelope: { statusCode, data, message, success }
    assert "statusCode" in response_json, "Missing statusCode in response"
    assert "data" in response_json, "Missing data in response"
    assert "success" in response_json, "Missing success in response"
    assert response_json["statusCode"] == 201, f"Response statusCode expected 201, got {response_json['statusCode']}"
    assert response_json["success"] is True, "Response success flag is not True"
    payment_data = response_json["data"]
    # Validate that recorded payment matches input data at least partially
    assert isinstance(payment_data, dict), "Payment data is not a dictionary"
    assert payment_data.get("userId") == user_id, f"userId mismatch: expected {user_id}, got {payment_data.get('userId')}"
    assert payment_data.get("coachId") == coach_id, f"coachId mismatch: expected {coach_id}, got {payment_data.get('coachId')}"
    assert float(payment_data.get("amount", 0)) == amount, f"amount mismatch: expected {amount}, got {payment_data.get('amount')}"
    assert payment_data.get("paymentMethod") == payment_method, f"paymentMethod mismatch: expected {payment_method}, got {payment_data.get('paymentMethod')}"

test_post_api_v1_payments_create_with_valid_payment_data()