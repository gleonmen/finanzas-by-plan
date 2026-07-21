"""Shared fixtures: a set of seeded categories mirroring the DB seed."""
from __future__ import annotations

from uuid import uuid4

import pytest

from app.domain.entities import Category
from app.domain.enums import (
    EXPENSE_CATEGORY_CODES,
    INCOME_CATEGORY_CODES,
    TransactionType,
)


@pytest.fixture
def categories() -> list[Category]:
    items: list[Category] = []
    for i, code in enumerate(EXPENSE_CATEGORY_CODES, start=1):
        items.append(Category(id=uuid4(), code=code, transaction_type=TransactionType.EXPENSE, sort_order=i))
    for i, code in enumerate(INCOME_CATEGORY_CODES, start=1):
        items.append(Category(id=uuid4(), code=code, transaction_type=TransactionType.INCOME, sort_order=i))
    return items


@pytest.fixture
def category_by_code(categories):
    return {c.code: c for c in categories}
