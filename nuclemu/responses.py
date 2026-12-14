"""Public identifiers for detector response versions."""

import re
from hashlib import sha256


_RESPONSE_ID = re.compile(r"sha256:[0-9a-f]{64}")


def response_id(response: str) -> str:
    """Identify the exact UTF-8 text of an internal detector response."""
    return f"sha256:{sha256(response.encode('utf-8')).hexdigest()}"


def is_response_id(value: object) -> bool:
    """Check the canonical spelling of a public response identifier."""
    return isinstance(value, str) and _RESPONSE_ID.fullmatch(value) is not None
