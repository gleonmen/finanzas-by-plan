"""Category use cases (read-only; categories are fixed reference data)."""
from __future__ import annotations

from app.domain.entities import Category
from app.domain.enums import TransactionType
from app.domain.repositories import CategoryRepository


class ListCategories:
    def __init__(self, categories: CategoryRepository) -> None:
        self._categories = categories

    def execute(self, transaction_type: TransactionType | None = None) -> list[Category]:
        return self._categories.list(transaction_type)
