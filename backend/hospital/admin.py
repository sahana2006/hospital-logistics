from django.contrib import admin

from .models import HospitalEdge, HospitalLocation


@admin.register(HospitalLocation)
class HospitalLocationAdmin(admin.ModelAdmin):
    ordering = ("floor", "name")
    list_display = ("name", "floor", "building", "location_type", "is_active", "updated_at")
    list_filter = ("location_type", "building", "floor", "is_active")
    search_fields = ("name", "building", "description")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        (None, {"fields": ("name", "floor", "building", "location_type", "description", "is_active")}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )


@admin.register(HospitalEdge)
class HospitalEdgeAdmin(admin.ModelAdmin):
    ordering = ("from_location", "to_location")
    list_display = (
        "from_location",
        "to_location",
        "distance_meters",
        "travel_time_seconds",
        "is_bidirectional",
        "updated_at",
    )
    list_filter = ("is_bidirectional", "from_location__building", "to_location__building")
    search_fields = (
        "from_location__name",
        "to_location__name",
        "from_location__building",
        "to_location__building",
    )
    autocomplete_fields = ("from_location", "to_location")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        (
            None,
            {
                "fields": (
                    "from_location",
                    "to_location",
                    "distance_meters",
                    "travel_time_seconds",
                    "is_bidirectional",
                )
            },
        ),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )
