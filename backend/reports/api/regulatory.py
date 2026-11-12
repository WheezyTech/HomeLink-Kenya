from django.db import transaction
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.api.permissions import IsPlatformAdministrator
from accounts.models import User, UserVerification
from reports.api.serializers import (
    RegulatoryCaseProgressSerializer,
    RegulatoryCaseSerializer,
)
from reports.models import PropertyReport, RegulatoryCase


ADMIN_ROLES = (User.Roles.SUPER_ADMIN, User.Roles.PLATFORM_ADMIN)


class RegulatoryCaseViewSet(viewsets.ModelViewSet):
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_permissions(self):
        if self.action == "create":
            return [IsPlatformAdministrator()]
        return [IsAuthenticated()]

    def get_queryset(self):
        queryset = RegulatoryCase.objects.select_related(
            "assigned_to",
            "assigned_by",
            "property_report__property",
            "user_verification__user",
        )
        user = self.request.user

        if (
            user.is_authenticated
            and user.is_active
            and user.is_verified
            and user.role in ADMIN_ROLES
        ):
            return queryset

        return queryset.filter(assigned_to=user)

    def get_serializer_class(self):
        user = self.request.user
        if (
            self.action in ("update", "partial_update")
            and user.role not in ADMIN_ROLES
        ):
            return RegulatoryCaseProgressSerializer
        return RegulatoryCaseSerializer

    def perform_create(self, serializer):
        serializer.save(assigned_by=self.request.user)

    @transaction.atomic
    def perform_update(self, serializer):
        user = self.request.user
        if user.role not in ADMIN_ROLES and not user.is_verified:
            raise PermissionDenied("A verified account is required.")

        case = serializer.save()
        if case.property_report_id:
            self._sync_property_report(case, user)
        elif case.user_verification_id:
            self._sync_user_verification(case, user)

    @staticmethod
    def _sync_property_report(case, actor):
        report_status = {
            RegulatoryCase.Status.ASSIGNED: PropertyReport.Status.PENDING,
            RegulatoryCase.Status.IN_REVIEW: PropertyReport.Status.UNDER_REVIEW,
            RegulatoryCase.Status.RESOLVED: PropertyReport.Status.RESOLVED,
            RegulatoryCase.Status.REJECTED: PropertyReport.Status.REJECTED,
        }[case.status]
        report = case.property_report
        report.status = report_status
        report.moderator_notes = case.notes
        if case.status in (
            RegulatoryCase.Status.RESOLVED,
            RegulatoryCase.Status.REJECTED,
        ):
            report.reviewed_by = actor
            report.reviewed_at = timezone.now()
        report.save(
            update_fields=[
                "status",
                "moderator_notes",
                "reviewed_by",
                "reviewed_at",
                "updated_at",
            ]
        )

    @staticmethod
    def _sync_user_verification(case, actor):
        verification_status = {
            RegulatoryCase.Status.ASSIGNED: UserVerification.Status.PENDING,
            RegulatoryCase.Status.IN_REVIEW: UserVerification.Status.UNDER_REVIEW,
            RegulatoryCase.Status.RESOLVED: UserVerification.Status.APPROVED,
            RegulatoryCase.Status.REJECTED: UserVerification.Status.REJECTED,
        }[case.status]
        verification = case.user_verification
        verification.status = verification_status
        verification.rejection_reason = (
            case.notes if case.status == RegulatoryCase.Status.REJECTED else ""
        )
        if case.status in (
            RegulatoryCase.Status.RESOLVED,
            RegulatoryCase.Status.REJECTED,
        ):
            verification.verified_by = actor
            verification.verified_at = timezone.now()
        verification.save(
            update_fields=[
                "status",
                "rejection_reason",
                "verified_by",
                "verified_at",
            ]
        )

    def update(self, request, *args, **kwargs):
        if request.method == "PUT":
            return Response(
                {"detail": "Use PATCH to update a case."},
                status=status.HTTP_405_METHOD_NOT_ALLOWED,
            )
        return super().update(request, *args, **kwargs)
