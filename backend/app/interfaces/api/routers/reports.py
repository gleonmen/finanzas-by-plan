"""Report/dashboard endpoints."""
from __future__ import annotations

from fastapi import APIRouter, Query

from app.interfaces.api.deps import ReportServiceDep
from app.interfaces.api.schemas import (
    EssentialBreakdownOut,
    ExpensesByCategoryOut,
    SavingsOut,
    TopConceptsOut,
    YearlySummaryOut,
)

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/expenses-by-category", response_model=ExpensesByCategoryOut)
def expenses_by_category(
    reports: ReportServiceDep,
    year: int = Query(ge=2000, le=2100),
    month: int | None = Query(default=None, ge=1, le=12),
):
    return reports.expenses_by_category(year, month)


@router.get("/essential-breakdown", response_model=EssentialBreakdownOut)
def essential_breakdown(
    reports: ReportServiceDep,
    year: int = Query(ge=2000, le=2100),
    month: int | None = Query(default=None, ge=1, le=12),
):
    return reports.essential_breakdown(year, month)


@router.get("/top-concepts", response_model=TopConceptsOut)
def top_concepts(
    reports: ReportServiceDep,
    year: int = Query(ge=2000, le=2100),
    month: int | None = Query(default=None, ge=1, le=12),
    limit: int = Query(default=5, ge=1, le=20),
):
    return reports.top_concepts(year, month, limit)


@router.get("/yearly-summary", response_model=YearlySummaryOut)
def yearly_summary(reports: ReportServiceDep, year: int = Query(ge=2000, le=2100)):
    return reports.yearly_summary(year)


@router.get("/savings", response_model=SavingsOut)
def savings(reports: ReportServiceDep, year: int = Query(ge=2000, le=2100)):
    return reports.savings(year)
