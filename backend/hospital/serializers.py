from rest_framework import generics, serializers

from hospital.models import HospitalLocation


class HospitalLocationSerializer(serializers.ModelSerializer):
    location_type_display = serializers.CharField(source="get_location_type_display", read_only=True)

    class Meta:
        model = HospitalLocation
        fields = (
            "id",
            "name",
            "floor",
            "building",
            "location_type",
            "location_type_display",
        )
