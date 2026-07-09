from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from authentication.models import User
from hospital.models import HospitalLocation


class PorterStatus(models.Model):
    class Status(models.TextChoices):
        AVAILABLE = "AVAILABLE", "Available"
        BUSY = "BUSY", "Busy"
        OFFLINE = "OFFLINE", "Offline"

    porter = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="porter_status",
        limit_choices_to={"role": User.Role.PORTER},
    )
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.OFFLINE,
    )
    current_location = models.ForeignKey(
        HospitalLocation,
        on_delete=models.SET_NULL,
        related_name="porters_present",
        null=True,
        blank=True,
    )
    current_request = models.ForeignKey(
        "logistics.Request",
        on_delete=models.SET_NULL,
        related_name="active_porter_statuses",
        null=True,
        blank=True,
    )
    last_status_update = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "porter status"
        verbose_name_plural = "porter statuses"
        ordering = ["status", "porter__email"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["current_location"]),
            models.Index(fields=["current_request"]),
        ]

    def __str__(self):
        porter_label = self.porter.full_name if self.porter_id else "Unknown porter"
        return f"{porter_label} ({self.get_status_display()})"

    def clean(self):
        super().clean()

        if self.porter_id and self.porter.role != User.Role.PORTER:
            raise ValidationError({"porter": "Only users with the Porter role can be assigned."})

        if self.current_location_id and not self.current_location.is_active:
            raise ValidationError({"current_location": "Current location must be an active hospital location."})

        if self.status == self.Status.BUSY and not self.current_request_id:
            raise ValidationError({"current_request": "Busy porters must have a current request."})

        if self.status != self.Status.BUSY and self.current_request_id:
            raise ValidationError({"current_request": "Current request must be cleared when porter is not busy."})

    def save(self, *args, **kwargs):
        previous_status = None
        if self.pk:
            previous_status = (
                type(self).objects.filter(pk=self.pk).values_list("status", flat=True).first()
            )
            if previous_status is not None and previous_status != self.status:
                self.last_status_update = timezone.now()
        else:
            self.last_status_update = timezone.now()

        self.full_clean()
        super().save(*args, **kwargs)

        if self.status == self.Status.AVAILABLE and previous_status != self.Status.AVAILABLE:
            from logistics.assignment_engine import assign_pending_requests

            assign_pending_requests()


class PorterNotification(models.Model):
    porter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="porter_notifications",
        limit_choices_to={"role": User.Role.PORTER},
    )
    request = models.ForeignKey(
        "logistics.Request",
        on_delete=models.CASCADE,
        related_name="porter_notifications",
        null=True,
        blank=True,
    )
    title = models.CharField(max_length=120)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["porter", "is_read"]),
            models.Index(fields=["-created_at"]),
        ]

    def __str__(self):
        return f"{self.title} -> {self.porter.email}"
