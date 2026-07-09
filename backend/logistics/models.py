from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models, transaction
from django.utils import timezone

from authentication.models import User
from hospital.models import HospitalLocation


class Request(models.Model):
    class RequestType(models.TextChoices):
        PATIENT_TRANSFER = "PATIENT_TRANSFER", "Patient Transfer"
        BLOOD_SAMPLE = "BLOOD_SAMPLE", "Blood Sample"
        MEDICINE_DELIVERY = "MEDICINE_DELIVERY", "Medicine Delivery"
        EQUIPMENT_MOVEMENT = "EQUIPMENT_MOVEMENT", "Equipment Movement"
        WHEELCHAIR_REQUEST = "WHEELCHAIR_REQUEST", "Wheelchair Request"
        OXYGEN_CYLINDER = "OXYGEN_CYLINDER", "Oxygen Cylinder"

    class Priority(models.TextChoices):
        LOW = "LOW", "Low"
        MEDIUM = "MEDIUM", "Medium"
        HIGH = "HIGH", "High"
        EMERGENCY = "EMERGENCY", "Emergency"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        ASSIGNED = "ASSIGNED", "Assigned"
        ACCEPTED = "ACCEPTED", "Accepted"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    ACTIVE_STATUSES = (
        Status.PENDING,
        Status.ASSIGNED,
        Status.ACCEPTED,
        Status.IN_PROGRESS,
    )

    CANCELLABLE_STATUSES = (
        Status.PENDING,
        Status.ASSIGNED,
    )

    request_id = models.CharField(max_length=20, unique=True, editable=False, blank=True)
    request_type = models.CharField(max_length=32, choices=RequestType.choices)
    pickup_location = models.ForeignKey(
        HospitalLocation,
        on_delete=models.PROTECT,
        related_name="pickup_requests",
    )
    destination_location = models.ForeignKey(
        HospitalLocation,
        on_delete=models.PROTECT,
        related_name="destination_requests",
    )
    priority = models.CharField(max_length=16, choices=Priority.choices, default=Priority.MEDIUM)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_requests",
        limit_choices_to={"role": User.Role.NURSE},
    )
    assigned_porter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="assigned_requests",
        limit_choices_to={"role": User.Role.PORTER},
        null=True,
        blank=True,
    )
    route_distance = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Total route distance in meters. Populated by the routing engine.",
    )
    estimated_travel_time = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Estimated travel time in seconds. Populated by the routing engine.",
    )
    shortest_route = models.JSONField(
        default=list,
        blank=True,
        help_text="Ordered list of route stops with location id and name.",
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["priority"]),
            models.Index(fields=["created_by"]),
            models.Index(fields=["assigned_porter"]),
            models.Index(fields=["pickup_location"]),
            models.Index(fields=["destination_location"]),
            models.Index(fields=["-created_at"]),
        ]

    def __str__(self):
        return f"{self.request_id} ({self.get_status_display()})"

    def clean(self):
        super().clean()

        if self.created_by_id and self.created_by.role != User.Role.NURSE:
            raise ValidationError({"created_by": "Only users with the Nurse role can create requests."})

        if self.assigned_porter_id and self.assigned_porter.role != User.Role.PORTER:
            raise ValidationError({"assigned_porter": "Only users with the Porter role can be assigned."})

        if self.pickup_location_id and self.destination_location_id:
            if self.pickup_location_id == self.destination_location_id:
                raise ValidationError("Pickup and destination locations must be different.")

        for field_name in ("pickup_location", "destination_location"):
            location = getattr(self, field_name, None)
            if location is not None and not location.is_active:
                raise ValidationError({field_name: "Location must be active."})

        if self.status == self.Status.COMPLETED and self.completed_at is None:
            self.completed_at = timezone.now()

    def save(self, *args, **kwargs):
        if not self.request_id:
            self.request_id = self._generate_request_id()

        if self.status == self.Status.COMPLETED and self.completed_at is None:
            self.completed_at = timezone.now()

        self.full_clean()
        super().save(*args, **kwargs)

    @classmethod
    def _generate_request_id(cls) -> str:
        with transaction.atomic():
            latest = cls.objects.select_for_update().order_by("-id").first()
            if latest and latest.request_id.startswith("REQ-"):
                try:
                    sequence = int(latest.request_id.split("-", 1)[1]) + 1
                except (IndexError, ValueError):
                    sequence = cls.objects.count() + 1
            else:
                sequence = 1
            return f"REQ-{sequence:04d}"
