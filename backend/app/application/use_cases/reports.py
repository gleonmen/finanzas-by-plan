"""Report/dashboard use cases.

All figures use cash-basis accounting: an amount lands entirely in the month it
was registered (annual amounts are NOT prorated). Frequency is metadata only.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from decimal import Decimal
from uuid import UUID

from app.domain.entities import Transaction
from app.domain.enums import SAVINGS_CATEGORY_CODE, TransactionType
from app.domain.repositories import CategoryRepository, TransactionRepository

ZERO = Decimal("0")


def _pct(part: Decimal, total: Decimal) -> float:
    if total == 0:
        return 0.0
    return round(float(part / total * 100), 2)


# --------------------------------------------------------------------------- #
# Result DTOs
# --------------------------------------------------------------------------- #
@dataclass
class CategoryAmount:
    category_code: str
    total: Decimal
    percentage: float


@dataclass
class ExpensesByCategoryResult:
    total: Decimal
    items: list[CategoryAmount]


@dataclass
class EssentialBreakdownResult:
    total: Decimal
    essential_total: Decimal
    non_essential_total: Decimal
    essential_percentage: float
    non_essential_percentage: float


@dataclass
class MonthlySummary:
    month: int
    income_total: Decimal = ZERO
    expense_total: Decimal = ZERO
    essential_total: Decimal = ZERO
    non_essential_total: Decimal = ZERO
    # net = income - expense
    net: Decimal = ZERO
    expenses_by_category: dict[str, Decimal] = field(default_factory=dict)


@dataclass
class YearlySummaryResult:
    year: int
    months: list[MonthlySummary]
    income_total: Decimal
    expense_total: Decimal
    essential_total: Decimal
    non_essential_total: Decimal
    net_total: Decimal
    expenses_by_category: dict[str, Decimal]


@dataclass
class ConceptAmount:
    name: str
    category_code: str
    total: Decimal
    percentage: float


@dataclass
class TopConceptsResult:
    total_expenses: Decimal
    items: list[ConceptAmount]


@dataclass
class MonthlySavings:
    month: int
    total: Decimal


@dataclass
class SavingsResult:
    year: int
    total: Decimal
    months: list[MonthlySavings]


# --------------------------------------------------------------------------- #
# Use cases
# --------------------------------------------------------------------------- #
class ReportService:
    """Aggregates transactions into the four dashboards."""

    def __init__(
        self,
        transactions: TransactionRepository,
        categories: CategoryRepository,
    ) -> None:
        self._transactions = transactions
        self._categories = categories

    def _category_codes(self) -> dict[UUID, str]:
        return {c.id: c.code for c in self._categories.list()}

    def expenses_by_category(self, year: int, month: int | None) -> ExpensesByCategoryResult:
        codes = self._category_codes()
        rows = self._transactions.list(year, month, TransactionType.EXPENSE)
        totals: dict[str, Decimal] = {}
        for tx in rows:
            code = codes.get(tx.category_id, "UNKNOWN")
            totals[code] = totals.get(code, ZERO) + tx.amount
        grand_total = sum(totals.values(), ZERO)
        items = [
            CategoryAmount(code, amount, _pct(amount, grand_total))
            for code, amount in sorted(totals.items(), key=lambda kv: kv[1], reverse=True)
        ]
        return ExpensesByCategoryResult(total=grand_total, items=items)

    def essential_breakdown(self, year: int, month: int | None) -> EssentialBreakdownResult:
        rows = self._transactions.list(year, month, TransactionType.EXPENSE)
        essential = sum((tx.amount for tx in rows if tx.is_essential), ZERO)
        non_essential = sum((tx.amount for tx in rows if not tx.is_essential), ZERO)
        total = essential + non_essential
        return EssentialBreakdownResult(
            total=total,
            essential_total=essential,
            non_essential_total=non_essential,
            essential_percentage=_pct(essential, total),
            non_essential_percentage=_pct(non_essential, total),
        )

    def yearly_summary(self, year: int) -> YearlySummaryResult:
        codes = self._category_codes()
        rows = self._transactions.list(year, None, None)
        months = {m: MonthlySummary(month=m) for m in range(1, 13)}

        for tx in rows:
            bucket = months[tx.period_month]
            if tx.transaction_type == TransactionType.INCOME:
                bucket.income_total += tx.amount
            else:
                bucket.expense_total += tx.amount
                if tx.is_essential:
                    bucket.essential_total += tx.amount
                else:
                    bucket.non_essential_total += tx.amount
                code = codes.get(tx.category_id, "UNKNOWN")
                bucket.expenses_by_category[code] = (
                    bucket.expenses_by_category.get(code, ZERO) + tx.amount
                )

        month_list = []
        for m in range(1, 13):
            bucket = months[m]
            bucket.net = bucket.income_total - bucket.expense_total
            month_list.append(bucket)

        income_total = sum((b.income_total for b in month_list), ZERO)
        expense_total = sum((b.expense_total for b in month_list), ZERO)
        essential_total = sum((b.essential_total for b in month_list), ZERO)
        non_essential_total = sum((b.non_essential_total for b in month_list), ZERO)

        by_category: dict[str, Decimal] = {}
        for b in month_list:
            for code, amount in b.expenses_by_category.items():
                by_category[code] = by_category.get(code, ZERO) + amount

        return YearlySummaryResult(
            year=year,
            months=month_list,
            income_total=income_total,
            expense_total=expense_total,
            essential_total=essential_total,
            non_essential_total=non_essential_total,
            net_total=income_total - expense_total,
            expenses_by_category=by_category,
        )

    def top_concepts(self, year: int, month: int | None, limit: int = 5) -> TopConceptsResult:
        """Top-N expense concepts (by name+category) regardless of category, with
        each concept's share of total expenses in the period."""
        codes = self._category_codes()
        rows = self._transactions.list(year, month, TransactionType.EXPENSE)
        grouped: dict[tuple[str, UUID], Decimal] = {}
        for tx in rows:
            key = (tx.name, tx.category_id)
            grouped[key] = grouped.get(key, ZERO) + tx.amount
        total = sum(grouped.values(), ZERO)
        ordered = sorted(grouped.items(), key=lambda kv: kv[1], reverse=True)[:limit]
        items = [
            ConceptAmount(
                name=name,
                category_code=codes.get(category_id, "UNKNOWN"),
                total=amount,
                percentage=_pct(amount, total),
            )
            for (name, category_id), amount in ordered
        ]
        return TopConceptsResult(total_expenses=total, items=items)

    def savings(self, year: int) -> SavingsResult:
        codes = self._category_codes()
        rows = self._transactions.list(year, None, TransactionType.EXPENSE)
        monthly = {m: ZERO for m in range(1, 13)}
        for tx in rows:
            if codes.get(tx.category_id) == SAVINGS_CATEGORY_CODE:
                monthly[tx.period_month] += tx.amount
        months = [MonthlySavings(month=m, total=monthly[m]) for m in range(1, 13)]
        return SavingsResult(year=year, total=sum(monthly.values(), ZERO), months=months)
