from types import SimpleNamespace

from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from properties.models import Property
from reports.api.serializers import RegulatoryCaseSerializer
from reports.models import PropertyReport, RegulatoryCase


class RegulatoryCaseAccessTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username="platform-admin",
            email="admin@example.com",
            password="testpass123",
            role=User.Roles.PLATFORM_ADMIN,
            is_verified=True,
        )
        self.police_officer = User.objects.create_user(
            username="police-officer",
            email="police@example.com",
            password="testpass123",
            role=User.Roles.POLICE_OFFICER,
            is_verified=True,
        )
        self.other_officer = User.objects.create_user(
            username="other-officer",
            email="other@example.com",
            password="testpass123",
            role=User.Roles.POLICE_OFFICER,
            is_verified=True,
        )
        self.tenant = User.objects.create_user(
            username="tenant",
            email="tenant@example.com",
            password="testpass123",
            role=User.Roles.TENANT,
            is_verified=True,
        )
        self.assigned_case = RegulatoryCase.objects.create(
            case_type=RegulatoryCase.CaseType.POLICE_INVESTIGATION,
            title="Assigned investigation",
            description="An assigned case.",
            assigned_to=self.police_officer,
            assigned_by=self.admin,
        )
        RegulatoryCase.objects.create(
            case_type=RegulatoryCase.CaseType.POLICE_INVESTIGATION,
            title="Other investigation",
            description="A case assigned to someone else.",
            assigned_to=self.other_officer,
            assigned_by=self.admin,
        )
        RegulatoryCase.objects.create(
            case_type=RegulatoryCase.CaseType.DCI_INVESTIGATION,
            title="Wrong case type",
            description="Not a police-officer case.",
            assigned_to=self.police_officer,
            assigned_by=self.admin,
        )

    def test_officer_sees_only_their_assigned_cases(self):
        self.client.force_authenticate(self.police_officer)

        response = self.client.get("/api/reports/cases/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [case["id"] for case in response.json()],
            [str(self.assigned_case.id)],
        )

    def test_odpc_property_report_summary_omits_report_narrative(self):
        odpc_officer = User.objects.create_user(
            username="odpc-officer",
            email="odpc@example.com",
            password="testpass123",
            role=User.Roles.ODPC_OFFICER,
            is_verified=True,
        )
        property_record = Property.objects.create(
            owner=self.admin,
            title="Example property",
            description="A test property.",
            property_type=Property.PropertyType.STUDIO,
            price=1000,
            county="Nairobi",
            estate="Westlands",
        )
        report = PropertyReport.objects.create(
            property=property_record,
            reporter=self.police_officer,
            reason=PropertyReport.Reason.FRAUD,
            description="Private reporter narrative.",
        )
        case = RegulatoryCase.objects.create(
            case_type=RegulatoryCase.CaseType.PROPERTY_REPORT,
            title="Review property report",
            description="Private reporter narrative.",
            assigned_to=odpc_officer,
            assigned_by=self.admin,
            property_report=report,
        )

        data = RegulatoryCaseSerializer(
            case,
            context={"request": SimpleNamespace(user=odpc_officer)},
        ).data

        self.assertEqual(
            data["description"],
            "Review the assigned property-related information.",
        )
        self.assertNotIn("description", data["source_summary"])

    def test_non_institutional_user_cannot_access_case_workspace(self):
        self.client.force_authenticate(self.tenant)

        response = self.client.get("/api/reports/cases/")

        self.assertEqual(response.status_code, 403)

    def test_unverified_institutional_user_cannot_access_case_workspace(self):
        self.police_officer.is_verified = False
        self.police_officer.save(update_fields=["is_verified"])
        self.client.force_authenticate(self.police_officer)

        response = self.client.get("/api/reports/cases/")

        self.assertEqual(response.status_code, 403)
