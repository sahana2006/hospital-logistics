from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from authentication.permissions import IsNurseRole, IsPorterRole
from tracking.models import PorterStatus

from .models import Request
from .porter_services import accept_request, complete_request, start_request
from .serializers import RequestCreateSerializer, RequestSerializer


PORTER_OPEN_STATUSES = (
    Request.Status.ASSIGNED,
    Request.Status.ACCEPTED,
    Request.Status.IN_PROGRESS,
)


class NurseRequestViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    """Endpoints for nurses to create and view their logistics requests."""

    permission_classes = [IsNurseRole]

    def get_queryset(self):
        queryset = (
            Request.objects.filter(created_by=self.request.user)
            .select_related(
                "pickup_location",
                "destination_location",
                "created_by",
                "assigned_porter",
            )
            .order_by("-created_at")
        )

        status_filter = self.request.query_params.get("status")
        if status_filter == "active":
            queryset = queryset.filter(status__in=Request.ACTIVE_STATUSES)
        elif status_filter == "completed":
            queryset = queryset.filter(status=Request.Status.COMPLETED)
        elif status_filter:
            queryset = queryset.filter(status=status_filter)

        return queryset

    def get_serializer_class(self):
        if self.action == "create":
            return RequestCreateSerializer
        return RequestSerializer

    @action(detail=False, methods=["get"])
    def dashboard(self, request):
        queryset = self.get_queryset()
        today = timezone.localdate()

        return Response(
            {
                "total_requests": queryset.count(),
                "active_requests": queryset.filter(status__in=Request.ACTIVE_STATUSES).count(),
                "completed_requests": queryset.filter(status=Request.Status.COMPLETED).count(),
                "completed_today": queryset.filter(
                    status=Request.Status.COMPLETED,
                    completed_at__date=today,
                ).count(),
                "recent_requests": RequestSerializer(queryset[:10], many=True).data,
            }
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        request_obj = serializer.save()
        output = RequestSerializer(request_obj)

        if request_obj.status == Request.Status.ASSIGNED:
            message = "Request created and assigned to an available porter."
        else:
            message = "Request created successfully. Waiting for an available porter."

        return Response(
            {
                "message": message,
                "request": output.data,
            },
            status=status.HTTP_201_CREATED,
        )


class PorterRequestViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    """Endpoints for porters to view and progress assigned logistics requests."""

    permission_classes = [IsPorterRole]
    serializer_class = RequestSerializer

    def get_queryset(self):
        queryset = (
            Request.objects.filter(assigned_porter=self.request.user)
            .select_related(
                "pickup_location",
                "destination_location",
                "created_by",
                "assigned_porter",
            )
            .order_by("-created_at")
        )

        status_filter = self.request.query_params.get("status")
        if status_filter == "open":
            queryset = queryset.filter(status__in=PORTER_OPEN_STATUSES)
        elif status_filter == "assigned":
            queryset = queryset.filter(status=Request.Status.ASSIGNED)
        elif status_filter == "active":
            queryset = queryset.filter(
                status__in=(Request.Status.ACCEPTED, Request.Status.IN_PROGRESS)
            )
        elif status_filter == "completed":
            queryset = queryset.filter(status=Request.Status.COMPLETED)
        elif status_filter:
            queryset = queryset.filter(status=status_filter)
        else:
            queryset = queryset.filter(status__in=PORTER_OPEN_STATUSES)

        return queryset

    @action(detail=False, methods=["get"])
    def dashboard(self, request):
        queryset = Request.objects.filter(assigned_porter=request.user)
        today = timezone.localdate()
        porter_status = PorterStatus.objects.select_related("current_location").filter(
            porter=request.user
        ).first()

        open_tasks = queryset.filter(status__in=PORTER_OPEN_STATUSES).order_by("-updated_at")
        active_task = open_tasks.filter(
            status__in=(Request.Status.ACCEPTED, Request.Status.IN_PROGRESS)
        ).first()

        return Response(
            {
                "assigned_tasks": queryset.filter(status=Request.Status.ASSIGNED).count(),
                "active_tasks": queryset.filter(
                    status__in=(Request.Status.ACCEPTED, Request.Status.IN_PROGRESS)
                ).count(),
                "open_tasks": open_tasks.count(),
                "completed_today": queryset.filter(
                    status=Request.Status.COMPLETED,
                    completed_at__date=today,
                ).count(),
                "current_location": (
                    porter_status.current_location.name
                    if porter_status and porter_status.current_location
                    else None
                ),
                "current_status": porter_status.status if porter_status else PorterStatus.Status.OFFLINE,
                "current_status_display": (
                    porter_status.get_status_display() if porter_status else "Offline"
                ),
                "active_task": RequestSerializer(active_task).data if active_task else None,
                "recent_tasks": RequestSerializer(open_tasks[:5], many=True).data,
            }
        )

    def _perform_action(self, request_obj, handler):
        try:
            updated = handler(request_obj, self.request.user)
        except DjangoValidationError as exc:
            raise ValidationError(exc.messages) from exc
        return Response(
            {
                "message": "Request updated successfully.",
                "request": RequestSerializer(updated).data,
            }
        )

    @action(detail=True, methods=["post"])
    def accept(self, request, pk=None):
        return self._perform_action(self.get_object(), accept_request)

    @action(detail=True, methods=["post"])
    def start(self, request, pk=None):
        return self._perform_action(self.get_object(), start_request)

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        return self._perform_action(self.get_object(), complete_request)
