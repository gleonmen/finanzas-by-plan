"""Template (the configurable "types") use cases with business validation."""
from __future__ import annotations

from uuid import UUID

from app.application.dtos import TemplateCommand
from app.domain.entities import TransactionTemplate
from app.domain.enums import TransactionType
from app.domain.exceptions import NotFoundError, ValidationError
from app.domain.repositories import CategoryRepository, TemplateRepository
from app.domain.services import format_concept


def _validate(command: TemplateCommand, categories: CategoryRepository) -> None:
    """Enforce cross-field business rules before persisting a template."""
    if not command.name.strip() or len(command.name.strip()) > 159:
        raise ValidationError("El nombre es obligatorio y admite máximo 159 caracteres.")
    if command.default_amount <= 0:
        raise ValidationError("El valor debe ser mayor que cero.")

    category = categories.get(command.category_id)
    if category is None:
        raise ValidationError("La categoría seleccionada no existe.")
    if category.transaction_type != command.transaction_type:
        raise ValidationError("La categoría no corresponde al tipo (ingreso/egreso).")

    if command.transaction_type == TransactionType.EXPENSE and command.is_essential is None:
        raise ValidationError("Debe indicar si el egreso es esencial o no esencial.")
    if command.transaction_type == TransactionType.INCOME and command.is_essential is not None:
        raise ValidationError("Los ingresos no llevan la marca de esencial.")


class ListTemplates:
    def __init__(self, templates: TemplateRepository) -> None:
        self._templates = templates

    def execute(
        self,
        transaction_type: TransactionType | None = None,
        include_inactive: bool = False,
    ) -> list[TransactionTemplate]:
        return self._templates.list(transaction_type, include_inactive)


class GetTemplate:
    def __init__(self, templates: TemplateRepository) -> None:
        self._templates = templates

    def execute(self, template_id: UUID) -> TransactionTemplate:
        template = self._templates.get(template_id)
        if template is None:
            raise NotFoundError("La plantilla no existe.")
        return template


class CreateTemplate:
    def __init__(self, templates: TemplateRepository, categories: CategoryRepository) -> None:
        self._templates = templates
        self._categories = categories

    def execute(self, command: TemplateCommand) -> TransactionTemplate:
        _validate(command, self._categories)
        template = TransactionTemplate(
            id=None,
            transaction_type=command.transaction_type,
            category_id=command.category_id,
            name=format_concept(command.name),
            default_amount=command.default_amount,
            frequency=command.frequency,
            is_essential=command.is_essential,
            is_active=True,
        )
        return self._templates.add(template)


class UpdateTemplate:
    def __init__(self, templates: TemplateRepository, categories: CategoryRepository) -> None:
        self._templates = templates
        self._categories = categories

    def execute(self, template_id: UUID, command: TemplateCommand) -> TransactionTemplate:
        existing = self._templates.get(template_id)
        if existing is None:
            raise NotFoundError("La plantilla no existe.")
        _validate(command, self._categories)
        existing.transaction_type = command.transaction_type
        existing.category_id = command.category_id
        existing.name = format_concept(command.name)
        existing.default_amount = command.default_amount
        existing.frequency = command.frequency
        existing.is_essential = command.is_essential
        return self._templates.update(existing)


class DeactivateTemplate:
    def __init__(self, templates: TemplateRepository) -> None:
        self._templates = templates

    def execute(self, template_id: UUID) -> None:
        existing = self._templates.get(template_id)
        if existing is None:
            raise NotFoundError("La plantilla no existe.")
        self._templates.deactivate(template_id)
