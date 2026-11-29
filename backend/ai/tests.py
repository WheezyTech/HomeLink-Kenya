from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import patch
from uuid import uuid4

from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory

from ai.api.assistant import AIAssistantAPIView
from ai.services.assistant import AIAssistantService
from ai.services.knowledge import HOMELINK_PRODUCT_GUIDE


class AIAssistantServiceTest(SimpleTestCase):

    @patch("ai.services.assistant.OpenAI")
    def test_answer_uses_product_guide_without_live_record_context(
        self,
        openai_class,
    ):
        client = openai_class.return_value
        client.responses.create.return_value.output_text = (
            "Choose a date and time when requesting a viewing."
        )

        answer = AIAssistantService.answer(
            "How do I request a viewing?"
        )

        self.assertIn("Choose a date", answer)
        call_input = client.responses.create.call_args.kwargs["input"]
        system_message = call_input[0]["content"]
        self.assertIn(HOMELINK_PRODUCT_GUIDE, system_message)
        self.assertEqual(
            call_input[1],
            {
                "role": "user",
                "content": "How do I request a viewing?",
            },
        )
        self.assertEqual(len(call_input), 2)


class AIAssistantAPIViewTest(SimpleTestCase):

    def setUp(self):
        self.factory = APIRequestFactory()

    @patch("ai.api.assistant.AIAssistantService.answer")
    def test_product_question_uses_guide_without_searching_listings(
        self,
        answer,
    ):
        answer.return_value = "Request a viewing from a listing."
        request = self.factory.post(
            "/api/ai/assistant/",
            {"message": "How do I request a viewing?"},
            format="json",
        )

        response = AIAssistantAPIView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["search_performed"])
        self.assertEqual(response.data["answer"], answer.return_value)
        self.assertEqual(response.data["properties"], [])

    @patch("ai.api.assistant.AIAssistantService.answer")
    @patch("ai.api.assistant.AIRecommendationService.search_properties")
    def test_listing_search_returns_approved_listing_fields_only(
        self,
        search_properties,
        answer,
    ):
        image_manager = SimpleNamespace(
            all=lambda: [],
        )
        property_record = SimpleNamespace(
            id=uuid4(),
            title="Westlands Apartment",
            price=Decimal("30000"),
            county="Nairobi",
            estate="Westlands",
            bedrooms=2,
            bathrooms=1,
            property_type="APARTMENT",
            purpose="RENT",
            images=image_manager,
        )
        search_properties.return_value = [property_record]

        request = self.factory.post(
            "/api/ai/assistant/",
            {
                "message": (
                    "Find me a 2 bedroom apartment under "
                    "KSh 30,000 in Nairobi"
                )
            },
            format="json",
        )

        response = AIAssistantAPIView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["search_performed"])
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["properties"][0]["title"],
            property_record.title,
        )
        self.assertNotIn("owner_phone", response.data["properties"][0])
        self.assertNotIn("description", response.data["properties"][0])
        search_properties.assert_called_once()
        answer.assert_not_called()
