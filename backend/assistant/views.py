from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .llm import LLMNotConfigured, LLMRateLimited, LLMError, chat_completion
from .models import Conversation, Message
from .prompts import build_system_prompt
from .serializers import ChatRequestSerializer, MessageSerializer

MAX_HISTORY = 20  # nombre de messages renvoyés à l'IA comme mémoire


class ChatView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "ai"

    def post(self, request):
        ser = ChatRequestSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        text = ser.validated_data["message"]
        conv_id = ser.validated_data.get("conversation_id")

        if conv_id:
            conv = get_object_or_404(Conversation, pk=conv_id, user=request.user)
        else:
            conv = Conversation(user=request.user, title=text[:60])  # créée après succès

        history = []
        if conv.pk:
            recent = list(conv.messages.order_by("-id")[:MAX_HISTORY])[::-1]
            history = [{"role": m.role, "content": m.content} for m in recent]

        messages = (
            [{"role": "system", "content": build_system_prompt(
                request.user, ser.validated_data["include_journal"])}]
            + history
            + [{"role": "user", "content": text}]
        )

        try:
            reply = chat_completion(messages)
        except LLMNotConfigured:
            return Response(
                {"detail": "L'IA n'est pas encore configurée : ajoute AI_API_KEY dans backend/.env."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except LLMRateLimited:
            return Response(
                {"detail": "La limite gratuite de l'IA est atteinte. Réessaie dans quelques minutes."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )
        except LLMError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)

        if not conv.pk:
            conv.save()
        Message.objects.create(conversation=conv, role=Message.Role.USER, content=text)
        saved = Message.objects.create(conversation=conv, role=Message.Role.ASSISTANT, content=reply)
        conv.save(update_fields=["updated_at"])

        return Response({"conversation_id": conv.pk, "reply": MessageSerializer(saved).data})


class LatestConversationView(APIView):
    """Reprend la dernière conversation (ou renvoie une conversation vide)."""

    def get(self, request):
        conv = Conversation.objects.filter(user=request.user).first()
        if not conv:
            return Response({"id": None, "messages": []})
        return Response({"id": conv.pk, "messages": MessageSerializer(conv.messages.all(), many=True).data})

    def delete(self, request):
        Conversation.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
