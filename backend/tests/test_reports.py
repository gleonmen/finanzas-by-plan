"""Unit tests for the dashboard/report calculations (cash-basis, no proration)."""
from __future__ import annotations

from decimal import Decimal
from uuid import uuid4

import pytest

from app.application.use_cases.reports import ReportService
from app.domain.entities import Transaction
from app.domain.enums import Frequency, TransactionType
from tests.fakes import FakeCategoryRepository, FakeTransactionRepository


def _tx(category_id, ttype, amount, month, essential=None, year=2026, name="x"):
    return Transaction(
        id=uuid4(),
        template_id=None,
        transaction_type=ttype,
        category_id=category_id,
        name=name,
        amount=Decimal(amount),
        frequency=Frequency.MONTHLY,
        is_essential=essential,
        period_year=year,
        period_month=month,
    )


@pytest.fixture
def service_factory(categories):
    def build(transactions: list[Transaction]) -> ReportService:
        tx_repo = FakeTransactionRepository()
        for t in transactions:
            tx_repo._by_id[t.id] = t
        return ReportService(tx_repo, FakeCategoryRepository(categories))

    return build


def test_expenses_by_category_totals_and_percentages(service_factory, category_by_code):
    food = category_by_code["FOOD"].id
    home = category_by_code["HOME"].id
    svc = service_factory([
        _tx(food, TransactionType.EXPENSE, "300000", 3, essential=True),
        _tx(home, TransactionType.EXPENSE, "100000", 3, essential=True),
    ])
    result = svc.expenses_by_category(2026, 3)
    assert result.total == Decimal("400000")
    top = result.items[0]
    assert top.category_code == "FOOD"
    assert top.percentage == 75.0


def test_essential_breakdown(service_factory, category_by_code):
    ent = category_by_code["ENTERTAINMENT"].id
    food = category_by_code["FOOD"].id
    svc = service_factory([
        _tx(food, TransactionType.EXPENSE, "800000", 5, essential=True),
        _tx(ent, TransactionType.EXPENSE, "200000", 5, essential=False),
    ])
    result = svc.essential_breakdown(2026, 5)
    assert result.essential_total == Decimal("800000")
    assert result.non_essential_total == Decimal("200000")
    assert result.essential_percentage == 80.0
    assert result.non_essential_percentage == 20.0


def test_annual_expense_lands_in_its_month_only(service_factory, category_by_code):
    """A 1.300.000 annual car insurance falls fully in March; other months are 0."""
    car = category_by_code["CAR"].id
    svc = service_factory([
        _tx(car, TransactionType.EXPENSE, "1300000", 3, essential=True),
    ])
    summary = svc.yearly_summary(2026)
    march = next(m for m in summary.months if m.month == 3)
    april = next(m for m in summary.months if m.month == 4)
    assert march.expense_total == Decimal("1300000")
    assert april.expense_total == Decimal("0")
    assert summary.expense_total == Decimal("1300000")


def test_yearly_summary_income_expense_and_net(service_factory, category_by_code):
    salary = category_by_code["SALARY"].id
    food = category_by_code["FOOD"].id
    svc = service_factory([
        _tx(salary, TransactionType.INCOME, "5000000", 1),
        _tx(food, TransactionType.EXPENSE, "1500000", 1, essential=True),
    ])
    summary = svc.yearly_summary(2026)
    jan = next(m for m in summary.months if m.month == 1)
    assert jan.income_total == Decimal("5000000")
    assert jan.expense_total == Decimal("1500000")
    assert jan.net == Decimal("3500000")
    assert summary.net_total == Decimal("3500000")


def test_top_concepts_aggregates_and_ranks(service_factory, category_by_code):
    """Same concept across months is summed; ranked desc; % over total expenses."""
    car = category_by_code["CAR"].id
    food = category_by_code["FOOD"].id
    ent = category_by_code["ENTERTAINMENT"].id
    svc = service_factory([
        # "Mercado" appears twice -> 300000 + 300000 = 600000
        _tx(food, TransactionType.EXPENSE, "300000", 1, essential=True, name="Mercado"),
        _tx(food, TransactionType.EXPENSE, "300000", 2, essential=True, name="Mercado"),
        _tx(car, TransactionType.EXPENSE, "1300000", 3, essential=True, name="Seguro auto"),
        _tx(ent, TransactionType.EXPENSE, "100000", 3, essential=False, name="Netflix"),
    ])
    result = svc.top_concepts(2026, None, limit=5)
    # total expenses = 2.000.000
    assert result.total_expenses == Decimal("2000000")
    # Top concept is the car insurance (1.300.000 -> 65%)
    assert result.items[0].name == "Seguro auto"
    assert result.items[0].category_code == "CAR"
    assert result.items[0].total == Decimal("1300000")
    assert result.items[0].percentage == 65.0
    # "Mercado" aggregated across both months.
    mercado = next(i for i in result.items if i.name == "Mercado")
    assert mercado.total == Decimal("600000")


def test_top_concepts_respects_limit(service_factory, category_by_code):
    food = category_by_code["FOOD"].id
    svc = service_factory(
        [
            _tx(food, TransactionType.EXPENSE, str(100000 + i), 1, essential=True, name=f"Concepto {i}")
            for i in range(8)
        ]
    )
    result = svc.top_concepts(2026, 1, limit=3)
    assert len(result.items) == 3


def test_savings_by_month(service_factory, category_by_code):
    savings = category_by_code["SAVINGS_INVESTMENT"].id
    food = category_by_code["FOOD"].id
    svc = service_factory([
        _tx(savings, TransactionType.EXPENSE, "600000", 2, essential=True),
        _tx(savings, TransactionType.EXPENSE, "400000", 6, essential=True),
        _tx(food, TransactionType.EXPENSE, "999", 2, essential=True),  # not savings
    ])
    result = svc.savings(2026)
    assert result.total == Decimal("1000000")
    feb = next(m for m in result.months if m.month == 2)
    assert feb.total == Decimal("600000")
