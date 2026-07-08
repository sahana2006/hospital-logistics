from django.core.exceptions import ValidationError
from django.db import models


class HospitalLocation(models.Model):
    class LocationType(models.TextChoices):
        RECEPTION = "RECEPTION", "Reception"
        EMERGENCY = "EMERGENCY", "Emergency"
        WARD = "WARD", "Ward"
        ICU = "ICU", "ICU"
        LABORATORY = "LABORATORY", "Laboratory"
        MRI = "MRI", "MRI"
        CT_SCAN = "CT_SCAN", "CT Scan"
        PHARMACY = "PHARMACY", "Pharmacy"
        OPERATION_THEATRE = "OPERATION_THEATRE", "Operation Theatre"
        CORRIDOR = "CORRIDOR", "Corridor"
        ELEVATOR = "ELEVATOR", "Elevator"
        OTHER = "OTHER", "Other"

    name = models.CharField(max_length=255, unique=True)
    floor = models.IntegerField()
    building = models.CharField(max_length=100)
    location_type = models.CharField(max_length=32, choices=LocationType.choices)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["floor", "name"]
        indexes = [
            models.Index(fields=["floor", "name"]),
            models.Index(fields=["location_type"]),
            models.Index(fields=["building"]),
            models.Index(fields=["is_active"]),
        ]

    def __str__(self):
        return f"{self.name} (Floor {self.floor})"


class HospitalEdge(models.Model):
    from_location = models.ForeignKey(
        HospitalLocation,
        on_delete=models.CASCADE,
        related_name="outgoing_edges",
    )
    to_location = models.ForeignKey(
        HospitalLocation,
        on_delete=models.CASCADE,
        related_name="incoming_edges",
    )
    distance_meters = models.PositiveIntegerField()
    travel_time_seconds = models.PositiveIntegerField()
    is_bidirectional = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["from_location", "to_location"]
        constraints = [
            models.UniqueConstraint(
                fields=["from_location", "to_location"],
                name="unique_hospital_edge",
            ),
            models.CheckConstraint(
                condition=~models.Q(from_location=models.F("to_location")),
                name="hospital_edge_distinct_locations",
            ),
        ]
        indexes = [
            models.Index(fields=["from_location", "to_location"]),
            models.Index(fields=["is_bidirectional"]),
        ]

    def __str__(self):
        return f"{self.from_location} -> {self.to_location}"

    def clean(self):
        super().clean()
        if self.from_location_id and self.to_location_id and self.from_location_id == self.to_location_id:
            raise ValidationError("A location cannot connect to itself.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
