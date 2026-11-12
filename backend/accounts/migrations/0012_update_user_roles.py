from django.db import migrations, models


def map_legacy_admin_role(apps, schema_editor):
    User = apps.get_model("accounts", "User")
    User.objects.using(schema_editor.connection.alias).filter(
        role="ADMIN"
    ).update(role="PLATFORM_ADMIN")


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0011_userverification_kra_api_response_and_more"),
    ]

    operations = [
        migrations.AlterField(
            model_name="user",
            name="role",
            field=models.CharField(
                choices=[
                    ("SUPER_ADMIN", "Super Admin"),
                    ("PLATFORM_ADMIN", "Platform Admin"),
                    ("TENANT", "Tenant"),
                    ("LANDLORD", "Landlord"),
                    ("AGENT", "Agent"),
                    ("POLICE_OFFICER", "Police Officer"),
                    ("DCI_OFFICER", "DCI Officer"),
                    ("ODPC_OFFICER", "ODPC Officer"),
                    ("COUNTY_OFFICER", "County Officer"),
                    (
                        "LAND_ADMINISTRATION_OFFICER",
                        "Land Administration Officer",
                    ),
                    ("AGENCY_ADMINISTRATOR", "Agency Administrator"),
                ],
                default="TENANT",
                max_length=32,
            ),
        ),
        migrations.RunPython(
            map_legacy_admin_role,
            migrations.RunPython.noop,
        ),
    ]
