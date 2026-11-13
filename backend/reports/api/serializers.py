from rest_framework import serializers

from accounts.models import User
from reports.models import PropertyReport
from reports.models import RegulatoryCase


class PropertyReportSerializer(serializers.ModelSerializer):

    reporter_name = serializers.CharField(
        source="reporter.get_full_name",
        read_only=True,
    )

    property_title = serializers.CharField(
        source="property.title",
        read_only=True,
    )

    class Meta:
        model = PropertyReport
        fields = (
            "id",
            "property",
            "property_title",
            "reason",
            "description",
            "status",
            "reporter_name",
            "created_at",
        )

        read_only_fields = (
            "id",
            "status",
            "reporter_name",
            "created_at",
        )


CASE_TYPE_ROLES = {
    RegulatoryCase.CaseType.PROPERTY_REPORT: {
        User.Roles.POLICE_OFFICER,
        User.Roles.DCI_OFFICER,
        User.Roles.ODPC_OFFICER,
        User.Roles.COUNTY_OFFICER,
        User.Roles.LAND_ADMINISTRATION_OFFICER,
        User.Roles.AGENCY_ADMINISTRATOR,
    },
    RegulatoryCase.CaseType.USER_VERIFICATION: {
        User.Roles.PLATFORM_ADMIN,
    },
    RegulatoryCase.CaseType.POLICE_INVESTIGATION: {
        User.Roles.POLICE_OFFICER,
    },
    RegulatoryCase.CaseType.DCI_INVESTIGATION: {
        User.Roles.DCI_OFFICER,
    },
    RegulatoryCase.CaseType.DATA_PROTECTION: {
        User.Roles.ODPC_OFFICER,
    },
    RegulatoryCase.CaseType.COUNTY_COMPLIANCE: {
        User.Roles.COUNTY_OFFICER,
    },
    RegulatoryCase.CaseType.LAND_ADMINISTRATION: {
        User.Roles.LAND_ADMINISTRATION_OFFICER,
    },
    RegulatoryCase.CaseType.AGENCY_OPERATIONS: {
        User.Roles.AGENCY_ADMINISTRATOR,
    },
}


class RegulatoryCaseSerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.CharField(
        source="assigned_to.get_full_name",
        read_only=True,
    )
    assigned_to_role = serializers.CharField(
        source="assigned_to.role",
        read_only=True,
    )
    description = serializers.SerializerMethodField()
    source_summary = serializers.SerializerMethodField()

    class Meta:
        model = RegulatoryCase
        fields = (
            "id",
            "case_type",
            "title",
            "description",
            "status",
            "notes",
            "assigned_to",
            "assigned_to_name",
            "assigned_to_role",
            "assigned_by",
            "property_report",
            "user_verification",
            "source_summary",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "assigned_by",
            "source_summary",
            "created_at",
            "updated_at",
        )

    def get_description(self, obj):
        request = self.context.get("request")
        if (
            (not request or request.user.role == User.Roles.ODPC_OFFICER)
            and obj.property_report_id
        ):
            return "Review the assigned property-related information."
        return obj.description

    def get_source_summary(self, obj):
        if obj.property_report_id:
            report = obj.property_report
            summary = {
                "type": "PROPERTY_REPORT",
                "property_title": report.property.title,
                "reason": report.get_reason_display(),
            }
            request = self.context.get("request")
            if request and request.user.role != User.Roles.ODPC_OFFICER:
                summary["description"] = report.description
            return summary

        if obj.user_verification_id:
            verification = obj.user_verification
            return {
                "type": "USER_VERIFICATION",
                "name": verification.user.get_full_name(),
                "status": verification.get_status_display(),
            }

        return None

    def validate(self, attrs):
        case_type = attrs.get(
            "case_type",
            getattr(self.instance, "case_type", None),
        )
        assignee = attrs.get(
            "assigned_to",
            getattr(self.instance, "assigned_to", None),
        )
        property_report = attrs.get(
            "property_report",
            getattr(self.instance, "property_report", None),
        )
        user_verification = attrs.get(
            "user_verification",
            getattr(self.instance, "user_verification", None),
        )

        if assignee and assignee.role not in CASE_TYPE_ROLES[case_type]:
            raise serializers.ValidationError(
                {
                    "assigned_to": (
                        f"This case type cannot be assigned to "
                        f"{assignee.get_role_display()}."
                    )
                }
            )

        if property_report and case_type != RegulatoryCase.CaseType.PROPERTY_REPORT:
            raise serializers.ValidationError(
                {"property_report": "Property reports require the Property Report case type."}
            )

        if user_verification and case_type != RegulatoryCase.CaseType.USER_VERIFICATION:
            raise serializers.ValidationError(
                {"user_verification": "Verification records require the User Verification case type."}
            )

        if property_report and user_verification:
            raise serializers.ValidationError(
                "A case can be linked to only one source record."
            )

        if not self.instance and property_report:
            attrs.setdefault("title", f"Review property report: {property_report.property.title}")
            attrs.setdefault("description", property_report.description)

        if not self.instance and user_verification:
            attrs.setdefault(
                "title",
                f"Review account verification: {user_verification.user.get_full_name()}",
            )
            attrs.setdefault(
                "description",
                "Review the assigned account verification record.",
            )

        if not self.instance and (property_report or user_verification):
            if RegulatoryCase.objects.filter(
                property_report=property_report,
                user_verification=user_verification,
            ).exists():
                raise serializers.ValidationError(
                    "A case is already assigned for this source record."
                )

        return attrs


class RegulatoryCaseProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegulatoryCase
        fields = ("status", "notes")


class AdminDashboardSerializer(serializers.Serializer):
    total_users = serializers.IntegerField()
    users_by_role = serializers.DictField(child=serializers.IntegerField())
    verified_users = serializers.IntegerField()
    total_properties = serializers.IntegerField()
    pending_properties = serializers.IntegerField()
    total_reports = serializers.IntegerField()
    pending_reports = serializers.IntegerField()
    pending_verifications = serializers.IntegerField()
    open_regulatory_cases = serializers.IntegerField()