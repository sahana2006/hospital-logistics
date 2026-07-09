from django.contrib import admin
from django.urls import include, path


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("authentication.urls")),
    path("api/hospital/", include("hospital.urls")),
    path("api/logistics/", include("logistics.urls")),
]
