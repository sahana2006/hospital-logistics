"""Hospital routing services.

Builds a weighted graph from persisted ``HospitalEdge`` records and computes
shortest routes between ``HospitalLocation`` instances using Dijkstra's
algorithm with ``travel_time_seconds`` as the optimization weight.
"""

from __future__ import annotations

import heapq
from collections import defaultdict
from dataclasses import dataclass
from datetime import timedelta
from typing import DefaultDict

from django.core.exceptions import ObjectDoesNotExist

from .models import HospitalEdge, HospitalLocation


class HospitalRoutingError(Exception):
    """Base exception for hospital routing failures."""


class LocationNotFoundError(HospitalRoutingError):
    """Raised when a requested location ID does not exist."""


class InactiveLocationError(HospitalRoutingError):
    """Raised when routing is requested through an inactive location."""


class NoRouteFoundError(HospitalRoutingError):
    """Raised when no path exists between the requested locations."""


@dataclass(frozen=True, slots=True)
class GraphEdge:
    """A directed edge in the in-memory routing graph."""

    location_id: int
    travel_time_seconds: int
    distance_meters: int


@dataclass(frozen=True, slots=True)
class ShortestRoute:
    """Result of a shortest-path query."""

    location_ids: list[int]
    total_travel_time_seconds: int
    total_distance_meters: int


Graph = dict[int, list[GraphEdge]]


def build_graph(*, active_only: bool = True) -> Graph:
    """Build an adjacency-list graph from all ``HospitalEdge`` records.

    Every ``HospitalEdge`` row is read from the database. Edges are added in
    the ``from_location -> to_location`` direction. When ``is_bidirectional``
    is ``True``, a reverse edge with the same weight and distance is also
    added.

    When ``active_only`` is ``True`` (default), only edges whose endpoints
    are active locations are included. All active locations are present as
    graph keys even if they have no connections.

    If multiple edges exist between the same ordered pair of locations, the
    edge with the lowest ``travel_time_seconds`` is kept.

    Args:
        active_only: Exclude edges touching inactive locations when ``True``.

    Returns:
        An adjacency list keyed by location ID.
    """
    graph: DefaultDict[int, dict[int, GraphEdge]] = defaultdict(dict)

    locations = HospitalLocation.objects.all()
    if active_only:
        locations = locations.filter(is_active=True)

    for location in locations.only("id"):
        graph[location.id]

    edges = HospitalEdge.objects.select_related("from_location", "to_location").all()

    for edge in edges:
        if active_only and (
            not edge.from_location.is_active or not edge.to_location.is_active
        ):
            continue

        _add_edge_to_graph(
            graph,
            from_location_id=edge.from_location_id,
            to_location_id=edge.to_location_id,
            travel_time_seconds=edge.travel_time_seconds,
            distance_meters=edge.distance_meters,
        )

        if edge.is_bidirectional:
            _add_edge_to_graph(
                graph,
                from_location_id=edge.to_location_id,
                to_location_id=edge.from_location_id,
                travel_time_seconds=edge.travel_time_seconds,
                distance_meters=edge.distance_meters,
            )

    return {
        location_id: list(neighbors.values())
        for location_id, neighbors in graph.items()
    }


def dijkstra(graph: Graph, start_id: int, end_id: int) -> ShortestRoute:
    """Compute the shortest route between two location IDs.

    Uses Dijkstra's algorithm with ``travel_time_seconds`` as the edge weight.
    The returned ``total_distance_meters`` is the sum of ``distance_meters``
    along the time-optimal path, not a separately minimized distance.

    Args:
        graph: Adjacency list produced by :func:`build_graph`.
        start_id: Origin location ID.
        end_id: Destination location ID.

    Returns:
        The shortest route, including ordered location IDs and totals.

    Raises:
        NoRouteFoundError: If ``end_id`` is unreachable from ``start_id``.
    """
    if start_id == end_id:
        return ShortestRoute(
            location_ids=[start_id],
            total_travel_time_seconds=0,
            total_distance_meters=0,
        )

    if start_id not in graph:
        raise NoRouteFoundError(
            f"Start location {start_id} is not present in the routing graph."
        )

    travel_times: dict[int, int] = {start_id: 0}
    distances: dict[int, int] = {start_id: 0}
    previous: dict[int, int | None] = {start_id: None}
    priority_queue: list[tuple[int, int]] = [(0, start_id)]
    visited: set[int] = set()

    while priority_queue:
        current_time, current_id = heapq.heappop(priority_queue)

        if current_id in visited:
            continue

        visited.add(current_id)

        if current_id == end_id:
            break

        for edge in graph.get(current_id, []):
            neighbor_id = edge.location_id
            candidate_time = current_time + edge.travel_time_seconds

            if neighbor_id not in travel_times or candidate_time < travel_times[neighbor_id]:
                travel_times[neighbor_id] = candidate_time
                distances[neighbor_id] = distances[current_id] + edge.distance_meters
                previous[neighbor_id] = current_id
                heapq.heappush(priority_queue, (candidate_time, neighbor_id))

    if end_id not in travel_times:
        raise NoRouteFoundError(
            f"No route found from location {start_id} to location {end_id}."
        )

    location_ids: list[int] = []
    node: int | None = end_id
    while node is not None:
        location_ids.append(node)
        node = previous[node]
    location_ids.reverse()

    return ShortestRoute(
        location_ids=location_ids,
        total_travel_time_seconds=travel_times[end_id],
        total_distance_meters=distances[end_id],
    )


def find_shortest_route(
    start_id: int,
    end_id: int,
    *,
    graph: Graph | None = None,
    active_only: bool = True,
) -> ShortestRoute:
    """Find the shortest route between two hospital locations.

    Validates that both locations exist (and are active when ``active_only`` is
    ``True``), builds a graph when one is not supplied, and delegates to
    :func:`dijkstra`.

    Args:
        start_id: Origin location ID.
        end_id: Destination location ID.
        graph: Optional pre-built graph. When omitted, :func:`build_graph`
            is called.
        active_only: Whether inactive locations should be excluded.

    Returns:
        The shortest route between the locations.

    Raises:
        LocationNotFoundError: If either location does not exist.
        InactiveLocationError: If either location is inactive and
            ``active_only`` is ``True``.
        NoRouteFoundError: If no connecting path exists.
    """
    _validate_location(start_id, active_only=active_only)
    _validate_location(end_id, active_only=active_only)

    routing_graph = graph if graph is not None else build_graph(active_only=active_only)
    return dijkstra(routing_graph, start_id, end_id)


def calculate_eta(
    start_id: int,
    end_id: int,
    *,
    graph: Graph | None = None,
    active_only: bool = True,
) -> int:
    """Calculate estimated travel time in seconds for the shortest route.

    Args:
        start_id: Origin location ID.
        end_id: Destination location ID.
        graph: Optional pre-built graph.
        active_only: Whether inactive locations should be excluded.

    Returns:
        Estimated travel time in seconds.

    Raises:
        LocationNotFoundError: If either location does not exist.
        InactiveLocationError: If either location is inactive and
            ``active_only`` is ``True``.
        NoRouteFoundError: If no connecting path exists.
    """
    route = find_shortest_route(
        start_id,
        end_id,
        graph=graph,
        active_only=active_only,
    )
    return route.total_travel_time_seconds


def format_eta(seconds: int) -> str:
    """Format a travel-time estimate for display.

    Args:
        seconds: Non-negative travel time in seconds.

    Returns:
        A human-readable duration string.
    """
    if seconds < 0:
        raise ValueError("ETA seconds must be non-negative.")

    duration = timedelta(seconds=seconds)
    total_seconds = int(duration.total_seconds())

    if total_seconds == 0:
        return "0 min"

    minutes, remaining_seconds = divmod(total_seconds, 60)
    if remaining_seconds == 0:
        return f"{minutes} min"
    if minutes == 0:
        return f"{remaining_seconds} sec"
    return f"{minutes} min {remaining_seconds} sec"


def format_route_display(route_stops: list[dict]) -> str:
    """Format stored route stops as a human-readable path string."""
    if not route_stops:
        return ""
    return " → ".join(stop.get("name", "Unknown") for stop in route_stops)


def serialize_route_stops(location_ids: list[int]) -> list[dict]:
    """Convert ordered location IDs into route stop payloads."""
    if not location_ids:
        return []

    locations = HospitalLocation.objects.in_bulk(location_ids)
    return [
        {
            "id": location_id,
            "name": locations[location_id].name if location_id in locations else f"Location {location_id}",
        }
        for location_id in location_ids
    ]


def _add_edge_to_graph(
    graph: DefaultDict[int, dict[int, GraphEdge]],
    *,
    from_location_id: int,
    to_location_id: int,
    travel_time_seconds: int,
    distance_meters: int,
) -> None:
    """Insert or replace an edge, keeping the lowest travel-time connection."""
    candidate = GraphEdge(
        location_id=to_location_id,
        travel_time_seconds=travel_time_seconds,
        distance_meters=distance_meters,
    )
    existing = graph[from_location_id].get(to_location_id)

    if existing is None or candidate.travel_time_seconds < existing.travel_time_seconds:
        graph[from_location_id][to_location_id] = candidate


def _validate_location(location_id: int, *, active_only: bool) -> HospitalLocation:
    """Ensure a location exists and is eligible for routing."""
    try:
        location = HospitalLocation.objects.get(pk=location_id)
    except ObjectDoesNotExist as exc:
        raise LocationNotFoundError(f"Hospital location {location_id} does not exist.") from exc

    if active_only and not location.is_active:
        raise InactiveLocationError(f"Hospital location {location_id} is inactive.")

    return location
