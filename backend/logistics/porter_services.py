"""Porter task lifecycle helpers."""

from __future__ import annotations

from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from logistics.models import Request
from tracking.models import PorterStatus


def _ensure_assigned_porter(request_obj: Request, porter) -> None:
    if request_obj.assigned_porter_id != porter.id:
        raise ValidationError("This request is not assigned to you.")


@transaction.atomic
def accept_request(request_obj: Request, porter) -> Request:
    _ensure_assigned_porter(request_obj, porter)
    if request_obj.status != Request.Status.ASSIGNED:
        raise ValidationError("Only assigned requests can be accepted.")

    request_obj.status = Request.Status.ACCEPTED
    request_obj.save()
    return request_obj


@transaction.atomic
def start_request(request_obj: Request, porter) -> Request:
    _ensure_assigned_porter(request_obj, porter)
    if request_obj.status != Request.Status.ACCEPTED:
        raise ValidationError("Only accepted requests can be started.")

    request_obj.status = Request.Status.IN_PROGRESS
    request_obj.save()
    return request_obj


@transaction.atomic
def complete_request(request_obj: Request, porter) -> Request:
    _ensure_assigned_porter(request_obj, porter)
    if request_obj.status != Request.Status.IN_PROGRESS:
        raise ValidationError("Only in-progress requests can be completed.")

    request_obj.status = Request.Status.COMPLETED
    request_obj.completed_at = timezone.now()
    request_obj.save()

    porter_status = PorterStatus.objects.select_for_update().get(porter=porter)
    porter_status.status = PorterStatus.Status.AVAILABLE
    porter_status.current_request = None
    porter_status.current_location = request_obj.destination_location
    porter_status.save()
    return request_obj
