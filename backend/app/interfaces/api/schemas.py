"""Pydantic request/response schemas for the HTTP API."""
from __future__ import annotations

from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.domain.enums import Frequency, TransactionType


# --------------------------------------------------------------------------- #
# Categories
# --------------------------------------------------------------------------- #
class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    code: str
    transaction_type: TransactionType
    sort_order: int


# --------------------------------------------------------------------------- #
# Templates
# --------------------------------------------------------------------------- #
class TemplateIn(BaseModel):
    transaction_type: TransactionType
    category_id: UUID
    name: str = Field(min_length=1, max_length=159)
    default_amount: Decimal = Field(gt=0)
    frequency: Frequency
    is_essential: bool | None = None

    @model_validator(mode="after")
    def check_essential(self) -> "TemplateIn":
        if self.transaction_type == TransactionType.EXPENSE and self.is_essential is None:
            raise ValueError("is_essential es obligatorio para egresos.")
        if self.transaction_type == TransactionType.INCOME and self.is_essential is not None:
            raise ValueError("is_essential no aplica para ingresos.")
        return self


class TemplateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    transaction_type: TransactionType
    category_id: UUID
    name: str
    default_amount: Decimal
    frequency: Frequency
    is_essential: bool | None
    is_active: bool


# --------------------------------------------------------------------------- #
# Transactions
# --------------------------------------------------------------------------- #
class TransactionIn(BaseModel):
    template_id: UUID
    amount: Decimal = Field(gt=0)
    period_year: int = Field(ge=2000, le=2100)
    period_month: int = Field(ge=1, le=12)
    frequency: Frequency | None = None


class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    template_id: UUID | None
    transaction_type: TransactionType
    category_id: UUID
    name: str
    amount: Decimal
    frequency: Frequency
    is_essential: bool | None
    period_year: int
    period_month: int


# --------------------------------------------------------------------------- #
# Reports
# --------------------------------------------------------------------------- #
class CategoryAmountOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    category_code: str
    total: Decimal
    percentage: float


class ExpensesByCategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total: Decimal
    items: list[CategoryAmountOut]


class EssentialBreakdownOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total: Decimal
    essential_total: Decimal
    non_essential_total: Decimal
    essential_percentage: float
    non_essential_percentage: float


class MonthlySummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    month: int
    income_total: Decimal
    expense_total: Decimal
    essential_total: Decimal
    non_essential_total: Decimal
    net: Decimal
    expenses_by_category: dict[str, Decimal]


class YearlySummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    year: int
    months: list[MonthlySummaryOut]
    income_total: Decimal
    expense_total: Decimal
    essential_total: Decimal
    non_essential_total: Decimal
    net_total: Decimal
    expenses_by_category: dict[str, Decimal]


class ConceptAmountOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    category_code: str
    total: Decimal
    percentage: float


class TopConceptsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total_expenses: Decimal
    items: list[ConceptAmountOut]


class MonthlySavingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    month: int
    total: Decimal


class SavingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    year: int
    total: Decimal
    months: list[MonthlySavingsOut]
