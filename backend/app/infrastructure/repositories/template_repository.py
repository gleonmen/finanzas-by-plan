"""SQLAlchemy implementation of TemplateRepository."""
from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.domain.entities import TransactionTemplate
from app.domain.enums import TransactionType
from app.domain.repositories import TemplateRepository
from app.infrastructure.db.models import TemplateModel
from app.infrastructure.repositories.mappers import to_template


class SqlTemplateRepository(TemplateRepository):
    def __init__(self, session: Session) -> None:
        self._session = session

    def list(
        self,
        transaction_type: TransactionType | None = None,
        include_inactive: bool = False,
    ) -> list[TransactionTemplate]:
        stmt = select(TemplateModel)
        if transaction_type is not None:
            stmt = stmt.where(TemplateModel.transaction_type == transaction_type.value)
        if not include_inactive:
            stmt = stmt.where(TemplateModel.is_active.is_(True))
        stmt = stmt.order_by(TemplateModel.name)
        return [to_template(m) for m in self._session.scalars(stmt).all()]

    def get(self, template_id: UUID) -> TransactionTemplate | None:
        model = self._session.get(TemplateModel, template_id)
        return to_template(model) if model else None

    def add(self, template: TransactionTemplate) -> TransactionTemplate:
        model = TemplateModel(
            transaction_type=template.transaction_type.value,
            category_id=template.category_id,
            name=template.name,
            is_essential=template.is_essential,
            default_amount=template.default_amount,
            frequency=template.frequency.value,
            is_active=template.is_active,
        )
        self._session.add(model)
        self._session.flush()
        return to_template(model)

    def update(self, template: TransactionTemplate) -> TransactionTemplate:
        model = self._session.get(TemplateModel, template.id)
        model.transaction_type = template.transaction_type.value
        model.category_id = template.category_id
        model.name = template.name
        model.is_essential = template.is_essential
        model.default_amount = template.default_amount
        model.frequency = template.frequency.value
        model.is_active = template.is_active
        self._session.flush()
        return to_template(model)

    def deactivate(self, template_id: UUID) -> None:
        model = self._session.get(TemplateModel, template_id)
        if model is not None:
            model.is_active = False
            self._session.flush()
