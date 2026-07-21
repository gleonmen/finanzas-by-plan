"""SQLAlchemy implementation of CategoryRepository."""
from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.domain.entities import Category
from app.domain.enums import TransactionType
from app.domain.repositories import CategoryRepository
from app.infrastructure.db.models import CategoryModel
from app.infrastructure.repositories.mappers import to_category


class SqlCategoryRepository(CategoryRepository):
    def __init__(self, session: Session) -> None:
        self._session = session

    def list(self, transaction_type: TransactionType | None = None) -> list[Category]:
        stmt = select(CategoryModel)
        if transaction_type is not None:
            stmt = stmt.where(CategoryModel.transaction_type == transaction_type.value)
        stmt = stmt.order_by(CategoryModel.transaction_type, CategoryModel.sort_order)
        return [to_category(m) for m in self._session.scalars(stmt).all()]

    def get(self, category_id: UUID) -> Category | None:
        model = self._session.get(CategoryModel, category_id)
        return to_category(model) if model else None

    def get_by_code(self, code: str) -> Category | None:
        stmt = select(CategoryModel).where(CategoryModel.code == code)
        model = self._session.scalars(stmt).first()
        return to_category(model) if model else None
