"""Pure domain services: business rules with no framework/persistence deps."""
from __future__ import annotations


def format_concept(raw: str) -> str:
    """Normalize a concept/description to sentence case with clean spacing.

    Collapses runs of whitespace to single spaces, trims the ends, and
    uppercases only the first character (the rest is left as the user typed it,
    so acronyms like "TC" are preserved). "  seguro   auto " -> "Seguro auto".
    """
    cleaned = " ".join(raw.split())
    if not cleaned:
        return cleaned
    return cleaned[0].upper() + cleaned[1:]
