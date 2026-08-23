from app.db.models.credential import CredentialStatus
from app.services.credential_service import VALID_TRANSITIONS


def test_credential_lifecycle_transitions_are_safe():
    assert VALID_TRANSITIONS[CredentialStatus.ACTIVE] == {CredentialStatus.SUSPENDED, CredentialStatus.REVOKED}
    assert VALID_TRANSITIONS[CredentialStatus.SUSPENDED] == {CredentialStatus.ACTIVE, CredentialStatus.REVOKED}
    assert VALID_TRANSITIONS[CredentialStatus.REVOKED] == set()
