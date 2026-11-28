"""Appel à n'importe quel fournisseur compatible OpenAI (Gemini, Groq, OpenRouter, Ollama...).
Le fournisseur se change dans le fichier .env, sans toucher au code."""
import requests
from django.conf import settings


class LLMError(Exception):
    """Erreur générique du fournisseur d'IA."""


class LLMNotConfigured(LLMError):
    pass


class LLMRateLimited(LLMError):
    pass


def _is_local(url):
    return "localhost" in url or "127.0.0.1" in url


def chat_completion(messages):
    base = settings.AI_BASE_URL.rstrip("/")
    key = settings.AI_API_KEY
    if not key and not _is_local(base):
        raise LLMNotConfigured("Clé API manquante.")

    headers = {"Content-Type": "application/json"}
    if key:
        headers["Authorization"] = f"Bearer {key}"

    try:
        res = requests.post(
            f"{base}/chat/completions",
            headers=headers,
            json={
                "model": settings.AI_MODEL,
                "messages": messages,
                "temperature": 0.8,
                "max_tokens": 1024,
            },
            timeout=45,
        )
    except requests.RequestException as exc:
        raise LLMError("Le fournisseur d'IA est injoignable.") from exc

    if res.status_code == 429:
        raise LLMRateLimited("Limite gratuite atteinte.")
    if res.status_code in (401, 403):
        raise LLMError("Clé API refusée par le fournisseur.")
    if not res.ok:
        raise LLMError(f"Erreur du fournisseur ({res.status_code}).")

    try:
        text = res.json()["choices"][0]["message"]["content"]
    except (KeyError, IndexError, ValueError, TypeError) as exc:
        raise LLMError("Réponse inattendue du fournisseur.") from exc

    if not text or not text.strip():
        raise LLMError("Réponse vide du fournisseur.")
    return text.strip()
