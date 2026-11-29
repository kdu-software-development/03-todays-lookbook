"""Server-only client factory. Importing this module makes no API request."""
import os
from google import genai


def create_gemini_client():
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not configured on the server")
    return genai.Client(api_key=key)
