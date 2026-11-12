from rest_framework.permissions import BasePermission

from accounts.models import User


class IsPlatformAdministrator(BasePermission):
    message = "Only verified Super Admins and Platform Admins may perform this action."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_verified
            and user.role
            in (User.Roles.SUPER_ADMIN, User.Roles.PLATFORM_ADMIN)
        )


def can_assign_role(actor, role):
    if role == User.Roles.SUPER_ADMIN:
        return actor.role == User.Roles.SUPER_ADMIN
    return actor.role in (
        User.Roles.SUPER_ADMIN,
        User.Roles.PLATFORM_ADMIN,
    )