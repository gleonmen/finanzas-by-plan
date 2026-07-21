"""Unit tests for template business rules."""
from __future__ import annotations

from decimal import Decimal

import pytest

from app.application.dtos import TemplateCommand
from app.application.use_cases.templates import CreateTemplate
from app.domain.enums import Frequency, TransactionType
from app.domain.exceptions import ValidationError
from tests.fakes import FakeCategoryRepository, FakeTemplateRepository


def _create(categories):
    return CreateTemplate(FakeTemplateRepository(), FakeCategoryRepository(categories))


def test_create_expense_template_ok(categories, category_by_code):
    use_case = _create(categories)
    result = use_case.execute(
        TemplateCommand(
            transaction_type=TransactionType.EXPENSE,
            category_id=category_by_code["ENTERTAINMENT"].id,
            name="Netflix",
            default_amount=Decimal("45000"),
            frequency=Frequency.MONTHLY,
            is_essential=False,
        )
    )
    assert result.id is not None
    assert result.is_essential is False


def test_expense_requires_essential_flag(categories, category_by_code):
    use_case = _create(categories)
    with pytest.raises(ValidationError):
        use_case.execute(
            TemplateCommand(
                transaction_type=TransactionType.EXPENSE,
                category_id=category_by_code["FOOD"].id,
                name="Mercado",
                default_amount=Decimal("500000"),
                frequency=Frequency.MONTHLY,
                is_essential=None,
            )
        )


def test_category_type_mismatch_rejected(categories, category_by_code):
    use_case = _create(categories)
    with pytest.raises(ValidationError):
        # SALARY is an INCOME category, not valid for an EXPENSE template.
        use_case.execute(
            TemplateCommand(
                transaction_type=TransactionType.EXPENSE,
                category_id=category_by_code["SALARY"].id,
                name="Sueldo mal clasificado",
                default_amount=Decimal("1000"),
                frequency=Frequency.MONTHLY,
                is_essential=True,
            )
        )


def test_income_must_not_have_essential(categories, category_by_code):
    use_case = _create(categories)
    with pytest.raises(ValidationError):
        use_case.execute(
            TemplateCommand(
                transaction_type=TransactionType.INCOME,
                category_id=category_by_code["SALARY"].id,
                name="Salario",
                default_amount=Decimal("5000000"),
                frequency=Frequency.MONTHLY,
                is_essential=True,
            )
        )
