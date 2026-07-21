"""Transaction (monthly movements) endpoints."""
from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, status

from app.application.dtos import TransactionCommand
from app.application.use_cases.transactions import (
    CreateTransaction,
    DeleteTransaction,
    GetTransaction,
    ListTransactions,
    UpdateTransaction,
)
from app.domain.enums import TransactionType
from app.interfaces.api.deps import TemplateRepoDep, TransactionRepoDep
from app.interfaces.api.schemas import TransactionIn, TransactionOut

router = APIRouter(prefix="/transactions", tags=["transactions"])


def _to_command(payload: TransactionIn) -> TransactionCommand:
    return TransactionCommand(
        template_id=payload.template_id,
        amount=payload.amount,
        period_year=payload.period_year,
        period_month=payload.period_month,
        frequency=payload.frequency,
    )


@router.get("", response_model=list[TransactionOut])
def list_transactions(
    transactions: TransactionRepoDep,
    year: int | None = None,
    month: int | None = None,
    type: TransactionType | None = None,
):
    return ListTransactions(transactions).execute(year, month, type)


@router.get("/{transaction_id}", response_model=TransactionOut)
def get_transaction(transaction_id: UUID, transactions: TransactionRepoDep):
    return GetTransaction(transactions).execute(transaction_id)


@router.post("", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionIn,
    transactions: TransactionRepoDep,
    templates: TemplateRepoDep,
):
    return CreateTransaction(transactions, templates).execute(_to_command(payload))


@router.put("/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: UUID,
    payload: TransactionIn,
    transactions: TransactionRepoDep,
    templates: TemplateRepoDep,
):
    return UpdateTransaction(transactions, templates).execute(transaction_id, _to_command(payload))


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(transaction_id: UUID, transactions: TransactionRepoDep):
    DeleteTransaction(transactions).execute(transaction_id)
