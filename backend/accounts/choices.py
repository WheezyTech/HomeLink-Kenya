from django.db import models


class UserRole(models.TextChoices):
    SUPER_ADMIN = "SUPER_ADMIN", "Super Admin"
    PLATFORM_ADMIN = "PLATFORM_ADMIN", "Platform Admin"
    TENANT = "TENANT", "Tenant"
    LANDLORD = "LANDLORD", "Landlord"
    AGENT = "AGENT", "Agent"
    POLICE_OFFICER = "POLICE_OFFICER", "Police Officer"
    DCI_OFFICER = "DCI_OFFICER", "DCI Officer"
    ODPC_OFFICER = "ODPC_OFFICER", "ODPC Officer"
    COUNTY_OFFICER = "COUNTY_OFFICER", "County Officer"
    LAND_ADMINISTRATION_OFFICER = (
        "LAND_ADMINISTRATION_OFFICER",
        "Land Administration Officer",
    )
    AGENCY_ADMINISTRATOR = "AGENCY_ADMINISTRATOR", "Agency Administrator"