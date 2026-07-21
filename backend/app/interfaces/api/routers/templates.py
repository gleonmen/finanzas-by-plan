"""Template (the configurable "types") endpoints."""
from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, status

from app.application.dtos import TemplateCommand
from app.application.use_cases.templates import (
    CreateTemplate,
    DeactivateTemplate,
    GetTemplate,
    ListTemplates,
    UpdateTemplate,
)
from app.domain.enums import TransactionType
from app.interfaces.api.deps import CategoryRepoDep, TemplateRepoDep
from app.interfaces.api.schemas import TemplateIn, TemplateOut

router = APIRouter(prefix="/templates", tags=["templates"])


def _to_command(payload: TemplateIn) -> TemplateCommand:
    return TemplateCommand(
        transaction_type=payload.transaction_type,
        category_id=payload.category_id,
        name=payload.name,
        default_amount=payload.default_amount,
        frequency=payload.frequency,
        is_essential=payload.is_essential,
    )


@router.get("", response_model=list[TemplateOut])
def list_templates(
    templates: TemplateRepoDep,
    type: TransactionType | None = None,
    include_inactive: bool = False,
):
    return ListTemplates(templates).execute(type, include_inactive)


@router.get("/{template_id}", response_model=TemplateOut)
def get_template(template_id: UUID, templates: TemplateRepoDep):
    return GetTemplate(templates).execute(template_id)


@router.post("", response_model=TemplateOut, status_code=status.HTTP_201_CREATED)
def create_template(payload: TemplateIn, templates: TemplateRepoDep, categories: CategoryRepoDep):
    return CreateTemplate(templates, categories).execute(_to_command(payload))


@router.put("/{template_id}", response_model=TemplateOut)
def update_template(
    template_id: UUID,
    payload: TemplateIn,
    templates: TemplateRepoDep,
    categories: CategoryRepoDep,
):
    return UpdateTemplate(templates, categories).execute(template_id, _to_command(payload))


@router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
def deactivate_template(template_id: UUID, templates: TemplateRepoDep):
    DeactivateTemplate(templates).execute(template_id)
