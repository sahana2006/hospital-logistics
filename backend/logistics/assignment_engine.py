"""Automatic porter assignment for logistics requests."""

from __future__ import annotations

from dataclasses import dataclass

from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Case, Count, IntegerField, Q, Value, When

from hospital.services import NoRouteFoundError, build_graph, dijkstra, serialize_route_stops
from logistics.models import Request
from tracking.models import PorterNotification, PorterStatus


PRIORITY_ORDER = Case(
    When(priority=Request.Priority.EMERGENCY, then=Value(0)),
    When(priority=Request.Priority.HIGH, then=Value(1)),
    When(priority=Request.Priority.MEDIUM, then=Value(2)),
    When(priority=Request.Priority.LOW, then=Value(3)),
    default=Value(99),
    output_field=IntegerField(),
)

PORTER_WORKLOAD_STATUSES = (
    Request.Status.ASSIGNED,
    Request.Status.ACCEPTED,
    Request.Status.IN_PROGRESS,
)


@dataclass(frozen=True, slots=True)
class PorterCandidate:
    porter_status: PorterStatus
    travel_time_seconds: int
    distance_meters: int
    workload: int


@dataclass(frozen=True, slots=True)
class AssignmentResult:
    request: Request
    assigned: bool
    porter_status: PorterStatus | None = None


def process_new_request(request_obj: Request) -> AssignmentResult:
    """Compute route details and attempt automatic porter assignment."""
    with transaction.atomic():
        if not request_obj.pk:
            request_obj.save()

        graph = build_graph()
        _apply_request_route(request_obj, graph)
        assigned = _try_assign_porter(request_obj, graph)

        request_obj.save()
        return AssignmentResult(
            request=request_obj,
            assigned=assigned,
            porter_status=request_obj.assigned_porter.porter_status if assigned else None,
        )


def assign_pending_requests() -> list[AssignmentResult]:
    """Attempt to assign pending requests to currently available porters."""
    results: list[AssignmentResult] = []

    with transaction.atomic():
        graph = build_graph()
        pending_requests = (
            Request.objects.select_for_update()
            .filter(status=Request.Status.PENDING, assigned_porter__isnull=True)
            .select_related("pickup_location", "destination_location")
            .annotate(priority_order=PRIORITY_ORDER)
            .order_by("priority_order", "created_at")
        )

        for request_obj in pending_requests:
            if (
                request_obj.route_distance is None
                or request_obj.estimated_travel_time is None
                or not request_obj.shortest_route
            ):
                _apply_request_route(request_obj, graph)

            if _try_assign_porter(request_obj, graph):
                request_obj.save()
                results.append(
                    AssignmentResult(
                        request=request_obj,
                        assigned=True,
                        porter_status=request_obj.assigned_porter.porter_status,
                    )
                )

    return results


def _apply_request_route(request_obj: Request, graph) -> None:
    try:
        route = dijkstra(
            graph,
            request_obj.pickup_location_id,
            request_obj.destination_location_id,
        )
    except NoRouteFoundError as exc:
        raise ValidationError("No route exists between the pickup and destination locations.") from exc

    request_obj.route_distance = route.total_distance_meters
    request_obj.estimated_travel_time = route.total_travel_time_seconds
    request_obj.shortest_route = serialize_route_stops(route.location_ids)


def _try_assign_porter(request_obj: Request, graph) -> bool:
    candidates = _rank_available_porters(request_obj, graph)
    if not candidates:
        request_obj.status = Request.Status.PENDING
        request_obj.assigned_porter = None
        return False

    selected = candidates[0].porter_status
    porter = selected.porter

    request_obj.assigned_porter = porter
    request_obj.status = Request.Status.ASSIGNED

    selected.status = PorterStatus.Status.BUSY
    selected.current_request = request_obj
    selected.save(update_fields=["status", "current_request", "updated_at", "last_status_update"])

    _notify_porter(request_obj, porter)
    return True


def _rank_available_porters(request_obj: Request, graph) -> list[PorterCandidate]:
    available_porters = (
        PorterStatus.objects.select_for_update()
        .filter(
            status=PorterStatus.Status.AVAILABLE,
            current_location__isnull=False,
            current_location__is_active=True,
            porter__is_active=True,
        )
        .select_related("porter", "current_location")
        .annotate(
            workload=Count(
                "porter__assigned_requests",
                filter=Q(porter__assigned_requests__status__in=PORTER_WORKLOAD_STATUSES),
            )
        )
    )

    candidates: list[PorterCandidate] = []

    for porter_status in available_porters:
        try:
            route = dijkstra(
                graph,
                porter_status.current_location_id,
                request_obj.pickup_location_id,
            )
        except NoRouteFoundError:
            continue

        candidates.append(
            PorterCandidate(
                porter_status=porter_status,
                travel_time_seconds=route.total_travel_time_seconds,
                distance_meters=route.total_distance_meters,
                workload=porter_status.workload,
            )
        )

    candidates.sort(key=lambda item: (item.travel_time_seconds, item.workload, item.porter_status.porter_id))
    return candidates


def _notify_porter(request_obj: Request, porter) -> None:
    PorterNotification.objects.create(
        porter=porter,
        request=request_obj,
        title="New request assigned",
        message=(
            f"You have been assigned request {request_obj.request_id} "
            f"({request_obj.get_request_type_display()}). "
            f"Pickup: {request_obj.pickup_location.name}. "
            f"Destination: {request_obj.destination_location.name}. "
            f"Route: {_format_route_for_notification(request_obj)}."
        ),
    )


def _format_route_for_notification(request_obj: Request) -> str:
    if not request_obj.shortest_route:
        return "Route pending"
    return " → ".join(stop.get("name", "Unknown") for stop in request_obj.shortest_route)
