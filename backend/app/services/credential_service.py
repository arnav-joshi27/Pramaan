from uuid import uuid4


def generate_credential_id() -> str:
    """
    Generate a human-readable Pramaan credential identifier.
    """

    unique_part = uuid4().hex[:12].upper()

    return f"PRM-{unique_part}"