from django.conf import settings
from openai import OpenAI

from ai.services.knowledge import HOMELINK_PRODUCT_GUIDE


class AIAssistantService:

    @staticmethod
    def answer(user_message):
        client = OpenAI(
            api_key=settings.OPENAI_API_KEY
        )

        response = client.responses.create(
            model="gpt-5-mini",
            input=[
                {
                    "role": "system",
                    "content": (
                        "You are HomeLink Kenya's product help assistant. "
                        "Answer using only the product guide below. If the "
                        "guide does not contain the answer, say that you "
                        "don't know and direct the user to HomeLink support. "
                        "Do not claim to access private account data or "
                        "perform actions. Never request passwords, M-Pesa "
                        "PINs, one-time codes, or identity document numbers.\n\n"
                        f"{HOMELINK_PRODUCT_GUIDE}"
                    ),
                },
                {
                    "role": "user",
                    "content": user_message,
                },
            ],
        )

        return response.output_text