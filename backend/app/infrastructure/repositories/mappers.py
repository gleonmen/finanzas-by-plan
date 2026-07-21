"""Mapping helpers between ORM models and domain entities."""
from __future__ import annotations

from app.domain.entities import Category, Transaction, TransactionTemplate
from app.domain.enums import Frequency, TransactionType
from app.infrastructure.db.models import CategoryModel, TemplateModel, TransactionModel


def to_category(model: CategoryModel) -> Category:
    return Category(
        id=model.id,
        code=model.code,
        transaction_type=TransactionType(model.transaction_type),
        sort_order=model.sort_order,
    )


def to_template(model: TemplateModel) -> TransactionTemplate:
    return TransactionTemplate(
        id=model.id,
        transaction_type=TransactionType(model.transaction_type),
        category_id=model.category_id,
        name=model.name,
        default_amount=model.default_amount,
        frequency=Frequency(model.frequency),
        is_essential=model.is_essential,
        is_active=model.is_active,
        created_at=model.created_at,
        updated_at=model.updated_at,
    )


def to_transaction(model: TransactionModel) -> Transaction:
    return Transaction(
        id=model.id,
        template_id=model.template_id,
        transaction_type=TransactionType(model.transaction_type),
        category_id=model.category_id,
        name=model.name,
        amount=model.amount,
        frequency=Frequency(model.frequency),
        is_essential=model.is_essential,
        period_year=model.period_year,
        period_month=model.period_month,
        created_at=model.created_at,
        updated_at=model.updated_at,
    )
