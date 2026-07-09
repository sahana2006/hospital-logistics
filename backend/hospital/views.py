from rest_framework import generics

from authentication.permissions import IsNurseRole
from hospital.models import HospitalLocation

from .serializers import HospitalLocationSerializer


class HospitalLocationListView(generics.ListAPIView):
    permission_classes = [IsNurseRole]
    serializer_class = HospitalLocationSerializer

    def get_queryset(self):
        return HospitalLocation.objects.filter(is_active=True).order_by("floor", "name")
