"""Command/result DTOs used to cross the interface <-> application boundary."""
from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
from uuid import UUID

from app.domain.enums import Frequency, TransactionType


@dataclass
class TemplateCommand:
    """Input for creating or updating a template."""
    transaction_type: TransactionType
    category_id: UUID
    name: str
    default_amount: Decimal
    frequency: Frequency
    is_essential: bool | None


@dataclass
class TransactionCommand:
    """Input for creating or updating a transaction.

    Snapshot fields (type/category/name/essential) are resolved from the
    referenced template; the caller supplies the actual amount, period, and may
    override the frequency (defaults to the template's when omitted).
    """
    template_id: UUID
    amount: Decimal
    period_year: int
    period_month: int
    frequency: Frequency | None = None
