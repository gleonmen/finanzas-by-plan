"""Category endpoints (read-only fixed reference data)."""
from __future__ import annotations

from fastapi import APIRouter

from app.application.use_cases.categories import ListCategories
from app.domain.enums import TransactionType
from app.interfaces.api.deps import CategoryRepoDep
from app.interfaces.api.schemas import CategoryOut

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("", response_model=list[CategoryOut])
def list_categories(categories: CategoryRepoDep, type: TransactionType | None = None):
    return ListCategories(categories).execute(type)
