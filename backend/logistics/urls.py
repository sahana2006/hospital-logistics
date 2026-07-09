from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import NurseRequestViewSet, PorterRequestViewSet

router = DefaultRouter()
router.register("requests", NurseRequestViewSet, basename="nurse-request")
router.register("porter/requests", PorterRequestViewSet, basename="porter-request")

urlpatterns = [
    path("", include(router.urls)),
]
