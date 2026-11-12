import secrets

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import User


TEST_USERS = (
    ("police.officer@example.test", "Test Police Officer", User.Roles.POLICE_OFFICER),
    ("dci.officer@example.test", "Test DCI Officer", User.Roles.DCI_OFFICER),
    ("odpc.officer@example.test", "Test ODPC Officer", User.Roles.ODPC_OFFICER),
    ("county.officer@example.test", "Test County Officer", User.Roles.COUNTY_OFFICER),
    (
        "land.officer@example.test",
        "Test Land Administration Officer",
        User.Roles.LAND_ADMINISTRATION_OFFICER,
    ),
    (
        "agency.admin@example.test",
        "Test Agency Administrator",
        User.Roles.AGENCY_ADMINISTRATOR,
    ),
)


class Command(BaseCommand):
    help = "Create verified, local test accounts for all regulatory roles."

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError(
                "Test accounts can only be created when DEBUG=True."
            )

        emails = [email for email, _, _ in TEST_USERS]
        existing_emails = list(
            User.objects.filter(email__in=emails).values_list("email", flat=True)
        )
        if existing_emails:
            raise CommandError(
                "Test accounts already exist; no accounts were changed: "
                + ", ".join(sorted(existing_emails))
            )

        credentials = []
        with transaction.atomic():
            for email, name, role in TEST_USERS:
                username = email.split("@", maxsplit=1)[0].replace(".", "_")
                password = secrets.token_urlsafe(24)
                first_name, _, last_name = name.partition(" ")

                user = User.objects.create_user(
                    email=email,
                    username=username,
                    first_name=first_name,
                    last_name=last_name,
                    role=role,
                    password=password,
                    is_active=True,
                    is_verified=True,
                    email_verified=True,
                    phone_verified=True,
                    is_staff=False,
                    is_superuser=False,
                )
                credentials.append((user.email, user.get_role_display(), password))

        self.stdout.write(
            self.style.WARNING(
                "Local regulatory test accounts created. Save these temporary "
                "passwords now; they will not be shown again."
            )
        )
        for email, role_label, password in credentials:
            self.stdout.write(f"{role_label}: {email} / {password}")
