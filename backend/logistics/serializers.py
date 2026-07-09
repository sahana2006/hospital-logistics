from rest_framework import serializers

from hospital.services import format_eta, format_route_display

from .assignment_engine import process_new_request
from .models import Request


class RequestSerializer(serializers.ModelSerializer):
    pickup_location_name = serializers.CharField(source="pickup_location.name", read_only=True)
    destination_location_name = serializers.CharField(source="destination_location.name", read_only=True)
    created_by_name = serializers.CharField(source="created_by.full_name", read_only=True)
    assigned_porter_name = serializers.CharField(
        source="assigned_porter.full_name",
        read_only=True,
        allow_null=True,
    )
    request_type_display = serializers.CharField(source="get_request_type_display", read_only=True)
    priority_display = serializers.CharField(source="get_priority_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    eta_display = serializers.SerializerMethodField()
    route_display = serializers.SerializerMethodField()

    class Meta:
        model = Request
        fields = (
            "id",
            "request_id",
            "request_type",
            "request_type_display",
            "pickup_location",
            "pickup_location_name",
            "destination_location",
            "destination_location_name",
            "priority",
            "priority_display",
            "status",
            "status_display",
            "created_by",
            "created_by_name",
            "assigned_porter",
            "assigned_porter_name",
            "route_distance",
            "estimated_travel_time",
            "shortest_route",
            "route_display",
            "eta_display",
            "notes",
            "created_at",
            "updated_at",
            "completed_at",
        )
        read_only_fields = fields

    def get_eta_display(self, obj):
        if obj.estimated_travel_time is None:
            return None
        return format_eta(obj.estimated_travel_time)

    def get_route_display(self, obj):
        return format_route_display(obj.shortest_route or [])


class RequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Request
        fields = (
            "request_type",
            "pickup_location",
            "destination_location",
            "priority",
            "notes",
        )

    def validate(self, attrs):
        pickup = attrs.get("pickup_location")
        destination = attrs.get("destination_location")

        if pickup and destination and pickup.id == destination.id:
            raise serializers.ValidationError("Pickup and destination locations must be different.")

        for location in (pickup, destination):
            if location is not None and not location.is_active:
                raise serializers.ValidationError("Selected locations must be active.")

        return attrs

    def create(self, validated_data):
        from django.core.exceptions import ValidationError as DjangoValidationError

        validated_data["created_by"] = self.context["request"].user
        request_obj = Request(**validated_data)
        try:
            result = process_new_request(request_obj)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from exc
        return result.request
