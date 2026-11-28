from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from .llm import LLMNotConfigured
from .models import Conversation


class ChatTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user("lina", "lina@example.com", "pass12345!")
        self.other = User.objects.create_user("sam", "sam@example.com", "pass12345!")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    @patch("assistant.views.chat_completion", return_value="Bonjour toi 🌷")
    def test_chat_saves_messages(self, _mock):
        res = self.client.post("/api/ai/chat/", {"message": "Salut"}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["reply"]["content"], "Bonjour toi 🌷")
        conv = Conversation.objects.get(pk=res.data["conversation_id"])
        self.assertEqual(conv.messages.count(), 2)

    @patch("assistant.views.chat_completion", side_effect=LLMNotConfigured())
    def test_not_configured_returns_503(self, _mock):
        res = self.client.post("/api/ai/chat/", {"message": "Salut"}, format="json")
        self.assertEqual(res.status_code, 503)
        self.assertEqual(Conversation.objects.count(), 0)

    @patch("assistant.views.chat_completion", return_value="ok")
    def test_cannot_use_other_users_conversation(self, _mock):
        conv = Conversation.objects.create(user=self.other, title="x")
        res = self.client.post(
            "/api/ai/chat/", {"message": "hey", "conversation_id": conv.pk}, format="json"
        )
        self.assertEqual(res.status_code, 404)
