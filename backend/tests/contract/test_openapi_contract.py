from app.main import app


def test_openapi_contains_all_vbpay_contracts() -> None:
    schema = app.openapi()
    paths = schema["paths"]
    assert "/api/evaluate-spend" in paths
    assert "/api/transactions" in paths
    assert "/api/statements/{period}" in paths
    assert "/api/voice-parse" in paths
    assert "/api/coach/chat" in paths
    assert "/api/persona/submit" in paths
