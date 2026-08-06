"""Unit tests for the concept formatting domain service."""
from __future__ import annotations

import pytest

from app.domain.services import format_concept


@pytest.mark.parametrize(
    "raw,expected",
    [
        ("seguro auto", "Seguro auto"),
        ("  netflix ", "Netflix"),
        ("pago   TC   BBVA", "Pago TC BBVA"),  # acronyms preserved, spaces collapsed
        ("Ya Formateado", "Ya Formateado"),
        ("", ""),
        ("   ", ""),
    ],
)
def test_format_concept(raw: str, expected: str) -> None:
    assert format_concept(raw) == expected
