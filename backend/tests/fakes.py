"""In-memory repository fakes for fast, DB-less unit tests."""
from __future__ import annotations

from uuid import UUID, uuid4

from app.domain.entities import Category, Transaction, TransactionTemplate
from app.domain.enums import TransactionType
from app.domain.repositories import (
    CategoryRepository,
    TemplateRepository,
    TransactionRepository,
)


class FakeCategoryRepository(CategoryRepository):
    def __init__(self, categories: list[Category]) -> None:
        self._by_id = {c.id: c for c in categories}

    def list(self, transaction_type: TransactionType | None = None) -> list[Category]:
        items = list(self._by_id.values())
        if transaction_type is not None:
            items = [c for c in items if c.transaction_type == transaction_type]
        return sorted(items, key=lambda c: (c.transaction_type.value, c.sort_order))

    def get(self, category_id: UUID) -> Category | None:
        return self._by_id.get(category_id)

    def get_by_code(self, code: str) -> Category | None:
        return next((c for c in self._by_id.values() if c.code == code), None)


class FakeTemplateRepository(TemplateRepository):
    def __init__(self) -> None:
        self._by_id: dict[UUID, TransactionTemplate] = {}

    def list(self, transaction_type=None, include_inactive=False):
        items = list(self._by_id.values())
        if transaction_type is not None:
            items = [t for t in items if t.transaction_type == transaction_type]
        if not include_inactive:
            items = [t for t in items if t.is_active]
        return items

    def get(self, template_id: UUID) -> TransactionTemplate | None:
        return self._by_id.get(template_id)

    def add(self, template: TransactionTemplate) -> TransactionTemplate:
        template.id = uuid4()
        self._by_id[template.id] = template
        return template

    def update(self, template: TransactionTemplate) -> TransactionTemplate:
        self._by_id[template.id] = template
        return template

    def deactivate(self, template_id: UUID) -> None:
        self._by_id[template_id].is_active = False


class FakeTransactionRepository(TransactionRepository):
    def __init__(self) -> None:
        self._by_id: dict[UUID, Transaction] = {}

    def list(self, year=None, month=None, transaction_type=None):
        items = list(self._by_id.values())
        if year is not None:
            items = [t for t in items if t.period_year == year]
        if month is not None:
            items = [t for t in items if t.period_month == month]
        if transaction_type is not None:
            items = [t for t in items if t.transaction_type == transaction_type]
        return items

    def get(self, transaction_id: UUID) -> Transaction | None:
        return self._by_id.get(transaction_id)

    def add(self, transaction: Transaction) -> Transaction:
        transaction.id = uuid4()
        self._by_id[transaction.id] = transaction
        return transaction

    def update(self, transaction: Transaction) -> Transaction:
        self._by_id[transaction.id] = transaction
        return transaction

    def delete(self, transaction_id: UUID) -> None:
        self._by_id.pop(transaction_id, None)
