"""SQLAlchemy implementation of TransactionRepository."""
from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.domain.entities import Transaction
from app.domain.enums import TransactionType
from app.domain.repositories import TransactionRepository
from app.infrastructure.db.models import TransactionModel
from app.infrastructure.repositories.mappers import to_transaction


class SqlTransactionRepository(TransactionRepository):
    def __init__(self, session: Session) -> None:
        self._session = session

    def list(
        self,
        year: int | None = None,
        month: int | None = None,
        transaction_type: TransactionType | None = None,
    ) -> list[Transaction]:
        stmt = select(TransactionModel)
        if year is not None:
            stmt = stmt.where(TransactionModel.period_year == year)
        if month is not None:
            stmt = stmt.where(TransactionModel.period_month == month)
        if transaction_type is not None:
            stmt = stmt.where(TransactionModel.transaction_type == transaction_type.value)
        stmt = stmt.order_by(
            TransactionModel.period_year.desc(),
            TransactionModel.period_month.desc(),
            TransactionModel.created_at.desc(),
        )
        return [to_transaction(m) for m in self._session.scalars(stmt).all()]

    def get(self, transaction_id: UUID) -> Transaction | None:
        model = self._session.get(TransactionModel, transaction_id)
        return to_transaction(model) if model else None

    def add(self, transaction: Transaction) -> Transaction:
        model = TransactionModel(
            template_id=transaction.template_id,
            transaction_type=transaction.transaction_type.value,
            category_id=transaction.category_id,
            name=transaction.name,
            is_essential=transaction.is_essential,
            frequency=transaction.frequency.value,
            amount=transaction.amount,
            period_year=transaction.period_year,
            period_month=transaction.period_month,
        )
        self._session.add(model)
        self._session.flush()
        return to_transaction(model)

    def update(self, transaction: Transaction) -> Transaction:
        model = self._session.get(TransactionModel, transaction.id)
        model.template_id = transaction.template_id
        model.transaction_type = transaction.transaction_type.value
        model.category_id = transaction.category_id
        model.name = transaction.name
        model.is_essential = transaction.is_essential
        model.frequency = transaction.frequency.value
        model.amount = transaction.amount
        model.period_year = transaction.period_year
        model.period_month = transaction.period_month
        self._session.flush()
        return to_transaction(model)

    def delete(self, transaction_id: UUID) -> None:
        model = self._session.get(TransactionModel, transaction_id)
        if model is not None:
            self._session.delete(model)
            self._session.flush()
