from app.services.integrity_service import calculate_credential_hash, verify_credential_hash


def test_hash_is_deterministic_for_different_key_order():
    first = {"student_name": "Asha", "subjects": [{"name": "Math", "grade": "A"}], "cgpa": 9.1}
    second = {"cgpa": 9.1, "subjects": [{"grade": "A", "name": "Math"}], "student_name": "Asha"}
    digest = calculate_credential_hash(first)
    assert digest == calculate_credential_hash(second)
    assert verify_credential_hash(second, digest) is True


def test_hash_detects_tampering_and_legacy_credentials():
    payload = {"student_name": "Asha", "result": "PASS"}
    digest = calculate_credential_hash(payload)
    assert verify_credential_hash({"student_name": "Asha", "result": "FAIL"}, digest) is False
    assert verify_credential_hash(payload, None) is None
