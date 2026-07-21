"""Transaction (monthly movements) use cases.

Category/type/name/essential are snapshotted from the template so historical
reports stay correct if the template later changes.
"""
from __future__ import annotations

from uuid import UUID

from app.application.dtos import TransactionCommand
from app.domain.entities import Transaction
from app.domain.enums import TransactionType
from app.domain.exceptions import NotFoundError, ValidationError
from app.domain.repositories import TemplateRepository, TransactionRepository


def _build_snapshot(command: TransactionCommand, templates: TemplateRepository) -> Transaction:
    if command.amount <= 0:
        raise ValidationError("El valor debe ser mayor que cero.")
    if not 1 <= command.period_month <= 12:
        raise ValidationError("El mes debe estar entre 1 y 12.")
    if not 2000 <= command.period_year <= 2100:
        raise ValidationError("El año no es válido.")

    template = templates.get(command.template_id)
    if template is None:
        raise ValidationError("La plantilla seleccionada no existe.")

    return Transaction(
        id=None,
        template_id=template.id,
        transaction_type=template.transaction_type,
        category_id=template.category_id,
        name=template.name,
        amount=command.amount,
        frequency=command.frequency or template.frequency,
        is_essential=template.is_essential,
        period_year=command.period_year,
        period_month=command.period_month,
    )


class ListTransactions:
    def __init__(self, transactions: TransactionRepository) -> None:
        self._transactions = transactions

    def execute(
        self,
        year: int | None = None,
        month: int | None = None,
        transaction_type: TransactionType | None = None,
    ) -> list[Transaction]:
        return self._transactions.list(year, month, transaction_type)


class GetTransaction:
    def __init__(self, transactions: TransactionRepository) -> None:
        self._transactions = transactions

    def execute(self, transaction_id: UUID) -> Transaction:
        transaction = self._transactions.get(transaction_id)
        if transaction is None:
            raise NotFoundError("El movimiento no existe.")
        return transaction


class CreateTransaction:
    def __init__(self, transactions: TransactionRepository, templates: TemplateRepository) -> None:
        self._transactions = transactions
        self._templates = templates

    def execute(self, command: TransactionCommand) -> Transaction:
        transaction = _build_snapshot(command, self._templates)
        return self._transactions.add(transaction)


class UpdateTransaction:
    def __init__(self, transactions: TransactionRepository, templates: TemplateRepository) -> None:
        self._transactions = transactions
        self._templates = templates

    def execute(self, transaction_id: UUID, command: TransactionCommand) -> Transaction:
        existing = self._transactions.get(transaction_id)
        if existing is None:
            raise NotFoundError("El movimiento no existe.")
        snapshot = _build_snapshot(command, self._templates)
        snapshot.id = existing.id
        return self._transactions.update(snapshot)


class DeleteTransaction:
    def __init__(self, transactions: TransactionRepository) -> None:
        self._transactions = transactions

    def execute(self, transaction_id: UUID) -> None:
        existing = self._transactions.get(transaction_id)
        if existing is None:
            raise NotFoundError("El movimiento no existe.")
        self._transactions.delete(transaction_id)
