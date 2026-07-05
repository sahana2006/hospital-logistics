from rest_framework.permissions import BasePermission


class HasRole(BasePermission):
    allowed_roles = ()

    def has_permission(self, request, view):
        user = getattr(request, "user", None)
        return bool(user and user.is_authenticated and user.role in self.allowed_roles)


class IsAdminRole(HasRole):
    allowed_roles = ("ADMIN",)


class IsNurseRole(HasRole):
    allowed_roles = ("NURSE",)


class IsPorterRole(HasRole):
    allowed_roles = ("PORTER",)


class IsAdminOrReadOnlyRole(HasRole):
    allowed_roles = ("ADMIN",)

    def has_permission(self, request, view):
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return bool(request.user and request.user.is_authenticated)
        return super().has_permission(request, view)
