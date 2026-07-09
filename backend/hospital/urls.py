from django.urls import path

from .views import HospitalLocationListView

urlpatterns = [
    path("locations/", HospitalLocationListView.as_view(), name="hospital-locations"),
]
