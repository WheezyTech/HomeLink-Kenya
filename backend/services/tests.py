from django.test import TestCase
from django.urls import reverse

from accounts.models import User
from services.models import ServiceProvider


class ServiceProviderLoginTests(TestCase):
    def setUp(self):
        self.provider_user = User.objects.create_user(
            username="provider-user",
            email="provider@example.com",
            phone="254700000301",
            password="StrongProviderPass123!",
            role=User.Roles.TENANT,
            email_verified=True,
            phone_verified=True,
            is_verified=True,
        )
        self.provider = ServiceProvider.objects.create(
            user=self.provider_user,
            business_name="Reliable Home Services",
            phone="254700000302",
            county="Nairobi",
        )

    def test_login_identifies_service_provider_account(self):
        response = self.client.post(
            reverse("login"),
            {
                "email": self.provider_user.email,
                "password": "StrongProviderPass123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        user_data = response.json()["data"]["user"]
        self.assertTrue(user_data["is_service_provider"])
        self.assertEqual(user_data["service_provider_id"], str(self.provider.id))

    def test_regular_customer_login_is_not_marked_as_service_provider(self):
        customer = User.objects.create_user(
            username="regular-customer",
            email="customer@example.com",
            phone="254700000303",
            password="StrongCustomerPass123!",
            role=User.Roles.TENANT,
            email_verified=True,
            phone_verified=True,
            is_verified=True,
        )

        response = self.client.post(
            reverse("login"),
            {
                "email": customer.email,
                "password": "StrongCustomerPass123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()["data"]["user"]["is_service_provider"])
