from app.core.security import create_access_token, decode_access_token, hash_password, verify_password
from app.services.blockchain_service import BlockchainService


def test_password_hashing_and_jwt_round_trip():
    encoded = hash_password("correct-horse-battery-staple")
    assert verify_password("correct-horse-battery-staple", encoded)
    assert not verify_password("incorrect", encoded)
    token = create_access_token("00000000-0000-0000-0000-000000000001", "STUDENT")
    assert decode_access_token(token)["role"] == "STUDENT"


def test_blockchain_fallback_never_claims_success():
    result = BlockchainService().verify_hash("a" * 64)
    assert result == {"status": "NOT_CONFIGURED", "verified": False}
