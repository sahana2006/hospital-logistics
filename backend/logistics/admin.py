from django.contrib import admin

from .models import Request


@admin.register(Request)
class RequestAdmin(admin.ModelAdmin):
    ordering = ("-created_at",)
    list_display = (
        "request_id",
        "request_type",
        "pickup_location",
        "destination_location",
        "priority",
        "status",
        "created_by",
        "assigned_porter",
        "created_at",
    )
    list_filter = (
        "status",
        "priority",
        "request_type",
        "pickup_location__building",
        "destination_location__building",
    )
    search_fields = (
        "request_id",
        "created_by__email",
        "created_by__first_name",
        "created_by__last_name",
        "assigned_porter__email",
        "notes",
        "pickup_location__name",
        "destination_location__name",
    )
    autocomplete_fields = (
        "pickup_location",
        "destination_location",
        "created_by",
        "assigned_porter",
    )
    readonly_fields = (
        "request_id",
        "route_distance",
        "estimated_travel_time",
        "shortest_route",
        "created_at",
        "updated_at",
        "completed_at",
    )
    fieldsets = (
        (
            None,
            {
                "fields": (
                    "request_id",
                    "request_type",
                    "pickup_location",
                    "destination_location",
                    "priority",
                    "status",
                )
            },
        ),
        (
            "Routing",
            {
                "fields": (
                    "route_distance",
                    "estimated_travel_time",
                    "shortest_route",
                )
            },
        ),
        (
            "Assignment",
            {
                "fields": (
                    "created_by",
                    "assigned_porter",
                )
            },
        ),
        ("Details", {"fields": ("notes",)}),
        ("Timestamps", {"fields": ("created_at", "updated_at", "completed_at")}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            "pickup_location",
            "destination_location",
            "created_by",
            "assigned_porter",
        )

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        from authentication.models import User

        if db_field.name == "created_by":
            kwargs["queryset"] = User.objects.filter(role=User.Role.NURSE).order_by("email")
        if db_field.name == "assigned_porter":
            kwargs["queryset"] = User.objects.filter(role=User.Role.PORTER).order_by("email")
        return super().formfield_for_foreignkey(db_field, request, **kwargs)
