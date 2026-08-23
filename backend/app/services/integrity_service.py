"""Deterministic credential serialization and SHA-256 integrity checks."""

import hashlib
import json
from datetime import date, datetime
from decimal import Decimal
from enum import Enum
from uuid import UUID


def _json_default(value):
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, (UUID, Enum)):
        return str(getattr(value, "value", value))
    if isinstance(value, Decimal):
        return str(value)
    raise TypeError(f"Unsupported canonical credential value: {type(value)!r}")


def canonicalize_credential_data(data: dict) -> bytes:
    """Return a stable UTF-8 representation; never use a dict's repr for hashing."""
    return json.dumps(
        data,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
        default=_json_default,
    ).encode("utf-8")


def calculate_credential_hash(data: dict) -> str:
    return hashlib.sha256(canonicalize_credential_data(data)).hexdigest()


def verify_credential_hash(data: dict, expected_hash: str | None) -> bool | None:
    if not expected_hash:
        return None
    return calculate_credential_hash(data) == expected_hash
