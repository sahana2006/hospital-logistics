from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from authentication.permissions import IsNurseRole, IsPorterRole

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
        elif status_filter:
            queryset = queryset.filter(status=status_filter)

        return queryset

    def get_serializer_class(self):
        if self.action == "create":
            return RequestCreateSerializer
        return RequestSerializer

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
