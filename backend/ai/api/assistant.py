import logging

from openai import OpenAIError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from ai.services.assistant import AIAssistantService
from ai.services.parser import PropertySearchParser
from ai.services.recommendation import AIRecommendationService


logger = logging.getLogger(__name__)


def _is_listing_search(message, filters):
    text = message.lower().strip()
    explicit_search_phrases = (
        "find me",
        "show me",
        "looking for",
        "search for",
        "recommend",
        "list properties",
    )

    if any(phrase in text for phrase in explicit_search_phrases):
        return True

    question_prefixes = (
        "how ",
        "what ",
        "why ",
        "where do i ",
        "can i ",
        "tell me about ",
        "explain ",
    )
    if text.startswith(question_prefixes):
        return False

    return any(value is not None for value in filters.values())


class AIAssistantAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        message = request.data.get("message", "")
        if not isinstance(message, str):
            message = ""
        message = message.strip()

        if not message:
            return Response(
                {
                    "success": False,
                    "message": "Please enter a message.",
                },
                status=400,
            )

        filters = PropertySearchParser.parse(message)
        search_performed = _is_listing_search(message, filters)

        if search_performed:
            properties = AIRecommendationService.search_properties(
                **filters
            )

            results = []
            for property in properties:
                images = list(property.images.all())
                cover_image = next(
                    (image for image in images if image.is_cover),
                    images[0] if images else None,
                )
                image_url = None
                if cover_image and cover_image.image:
                    image_url = request.build_absolute_uri(
                        cover_image.image.url
                    )

                results.append(
                    {
                        "id": str(property.id),
                        "title": property.title,
                        "price": str(property.price),
                        "county": property.county,
                        "estate": property.estate,
                        "bedrooms": property.bedrooms,
                        "bathrooms": property.bathrooms,
                        "property_type": property.property_type,
                        "purpose": property.purpose,
                        "cover_image": image_url,
                    }
                )

            answer = f"I found {len(results)} approved listing(s) matching your search."
            return Response(
                {
                    "success": True,
                    "message": message,
                    "answer": answer,
                    "search_performed": True,
                    "filters": filters,
                    "count": len(results),
                    "properties": results,
                }
            )

        try:
            answer = AIAssistantService.answer(message)
        except OpenAIError:
            logger.exception("HomeLink AI provider request failed")
            return Response(
                {
                    "success": False,
                    "message": "The AI assistant is temporarily unavailable.",
                },
                status=503,
            )

        return Response(
            {
                "success": True,
                "message": message,
                "answer": answer,
                "search_performed": False,
                "count": 0,
                "properties": [],
            }
        )