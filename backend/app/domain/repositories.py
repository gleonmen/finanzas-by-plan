"""Repository interfaces (ports). Infrastructure provides concrete adapters."""
from __future__ import annotations

from abc import ABC, abstractmethod
from uuid import UUID

from app.domain.entities import Category, Transaction, TransactionTemplate
from app.domain.enums import TransactionType


class CategoryRepository(ABC):
    @abstractmethod
    def list(self, transaction_type: TransactionType | None = None) -> list[Category]:
        ...

    @abstractmethod
    def get(self, category_id: UUID) -> Category | None:
        ...

    @abstractmethod
    def get_by_code(self, code: str) -> Category | None:
        ...


class TemplateRepository(ABC):
    @abstractmethod
    def list(
        self,
        transaction_type: TransactionType | None = None,
        include_inactive: bool = False,
    ) -> list[TransactionTemplate]:
        ...

    @abstractmethod
    def get(self, template_id: UUID) -> TransactionTemplate | None:
        ...

    @abstractmethod
    def add(self, template: TransactionTemplate) -> TransactionTemplate:
        ...

    @abstractmethod
    def update(self, template: TransactionTemplate) -> TransactionTemplate:
        ...

    @abstractmethod
    def deactivate(self, template_id: UUID) -> None:
        ...


class TransactionRepository(ABC):
    @abstractmethod
    def list(
        self,
        year: int | None = None,
        month: int | None = None,
        transaction_type: TransactionType | None = None,
    ) -> list[Transaction]:
        ...

    @abstractmethod
    def get(self, transaction_id: UUID) -> Transaction | None:
        ...

    @abstractmethod
    def add(self, transaction: Transaction) -> Transaction:
        ...

    @abstractmethod
    def update(self, transaction: Transaction) -> Transaction:
        ...

    @abstractmethod
    def delete(self, transaction_id: UUID) -> None:
        ...
