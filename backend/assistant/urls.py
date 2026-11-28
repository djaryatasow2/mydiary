from django.urls import path

from .views import ChatView, LatestConversationView

urlpatterns = [
    path("chat/", ChatView.as_view(), name="ai-chat"),
    path("conversations/latest/", LatestConversationView.as_view(), name="ai-latest"),
]
