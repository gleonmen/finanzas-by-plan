"""Pure domain entities (no framework or persistence dependencies)."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from app.domain.enums import Frequency, TransactionType


@dataclass(frozen=True)
class Category:
    id: UUID
    code: str
    transaction_type: TransactionType
    sort_order: int


@dataclass
class TransactionTemplate:
    id: UUID | None
    transaction_type: TransactionType
    category_id: UUID
    name: str
    default_amount: Decimal
    frequency: Frequency
    is_essential: bool | None
    is_active: bool
    created_at: datetime | None = None
    updated_at: datetime | None = None


@dataclass
class Transaction:
    id: UUID | None
    template_id: UUID | None
    transaction_type: TransactionType
    category_id: UUID
    name: str
    amount: Decimal
    frequency: Frequency
    is_essential: bool | None
    period_year: int
    period_month: int
    created_at: datetime | None = None
    updated_at: datetime | None = None
