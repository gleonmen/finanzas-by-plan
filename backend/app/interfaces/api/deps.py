"""Dependency wiring: build repositories and use cases from a DB session.

This is the composition root that connects the interface layer to concrete
infrastructure adapters while use cases depend only on domain ports.
"""
from __future__ import annotations

from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.application.use_cases.reports import ReportService
from app.infrastructure.db.session import get_session
from app.infrastructure.repositories.category_repository import SqlCategoryRepository
from app.infrastructure.repositories.template_repository import SqlTemplateRepository
from app.infrastructure.repositories.transaction_repository import SqlTransactionRepository

SessionDep = Annotated[Session, Depends(get_session)]


def get_category_repository(session: SessionDep) -> SqlCategoryRepository:
    return SqlCategoryRepository(session)


def get_template_repository(session: SessionDep) -> SqlTemplateRepository:
    return SqlTemplateRepository(session)


def get_transaction_repository(session: SessionDep) -> SqlTransactionRepository:
    return SqlTransactionRepository(session)


def get_report_service(session: SessionDep) -> ReportService:
    return ReportService(
        SqlTransactionRepository(session),
        SqlCategoryRepository(session),
    )


CategoryRepoDep = Annotated[SqlCategoryRepository, Depends(get_category_repository)]
TemplateRepoDep = Annotated[SqlTemplateRepository, Depends(get_template_repository)]
TransactionRepoDep = Annotated[SqlTransactionRepository, Depends(get_transaction_repository)]
ReportServiceDep = Annotated[ReportService, Depends(get_report_service)]
