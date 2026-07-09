from django.contrib import admin
from django.utils import timezone

from authentication.models import User

from .models import PorterNotification, PorterStatus


@admin.register(PorterStatus)
class PorterStatusAdmin(admin.ModelAdmin):
    ordering = ("status", "porter__email")
    list_display = (
        "porter",
        "status",
        "current_location",
        "current_request",
        "last_status_update",
        "updated_at",
    )
    list_filter = (
        "status",
        "current_location__building",
        "current_location__floor",
        "current_location__location_type",
    )
    search_fields = (
        "porter__email",
        "porter__first_name",
        "porter__last_name",
        "current_location__name",
        "current_location__building",
        "current_request__request_id",
    )
    autocomplete_fields = ("porter", "current_location", "current_request")
    readonly_fields = ("created_at", "updated_at", "last_status_update")
    fieldsets = (
        (None, {"fields": ("porter", "status", "current_location", "current_request")}),
        ("Timestamps", {"fields": ("last_status_update", "created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            "porter",
            "current_location",
            "current_request",
        )

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "porter":
            kwargs["queryset"] = User.objects.filter(role=User.Role.PORTER).order_by("email")
        if db_field.name == "current_location":
            kwargs["queryset"] = kwargs.get("queryset", db_field.remote_field.model.objects.all()).filter(
                is_active=True
            )
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

    def save_model(self, request, obj, form, change):
        if change and "status" in form.changed_data:
            obj.last_status_update = timezone.now()
        elif not change:
            obj.last_status_update = timezone.now()
        super().save_model(request, obj, form, change)


@admin.register(PorterNotification)
class PorterNotificationAdmin(admin.ModelAdmin):
    ordering = ("-created_at",)
    list_display = ("porter", "title", "request", "is_read", "created_at")
    list_filter = ("is_read", "created_at")
    search_fields = ("porter__email", "title", "message", "request__request_id")
    autocomplete_fields = ("porter", "request")
    readonly_fields = ("created_at",)
