import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0012_update_user_roles"),
        ("reports", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="RegulatoryCase",
            fields=[
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "case_type",
                    models.CharField(
                        choices=[
                            ("PROPERTY_REPORT", "Property Report"),
                            ("USER_VERIFICATION", "User Verification"),
                            ("POLICE_INVESTIGATION", "Police Investigation"),
                            ("DCI_INVESTIGATION", "DCI Investigation"),
                            ("DATA_PROTECTION", "Data Protection"),
                            ("COUNTY_COMPLIANCE", "County Compliance"),
                            ("LAND_ADMINISTRATION", "Land Administration"),
                            ("AGENCY_OPERATIONS", "Agency Operations"),
                        ],
                        max_length=32,
                    ),
                ),
                ("title", models.CharField(max_length=200)),
                ("description", models.TextField()),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("ASSIGNED", "Assigned"),
                            ("IN_REVIEW", "In Review"),
                            ("RESOLVED", "Resolved"),
                            ("REJECTED", "Rejected"),
                        ],
                        default="ASSIGNED",
                        max_length=20,
                    ),
                ),
                ("notes", models.TextField(blank=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "assigned_by",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="created_regulatory_cases",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "assigned_to",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="assigned_regulatory_cases",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "property_report",
                    models.OneToOneField(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="regulatory_case",
                        to="reports.propertyreport",
                    ),
                ),
                (
                    "user_verification",
                    models.OneToOneField(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="regulatory_case",
                        to="accounts.userverification",
                    ),
                ),
            ],
            options={
                "ordering": ["-updated_at"],
                "constraints": [
                    models.CheckConstraint(
                        condition=(
                            models.Q(property_report__isnull=True)
                            | models.Q(user_verification__isnull=True)
                        ),
                        name="regulatory_case_single_source",
                    ),
                ],
            },
        ),
    ]
