from django.db.models import Count
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import JournalEntry, Tag
from .serializers import JournalEntrySerializer, TagSerializer
from .utils import compute_streak, user_today


class JournalEntryViewSet(viewsets.ModelViewSet):
    serializer_class = JournalEntrySerializer
    filterset_fields = {
        "date": ["exact", "gte", "lte"],
        "mood": ["exact"],
        "is_private": ["exact"],
        "tags__name": ["exact"],
    }
    search_fields = ["title", "content", "tags__name"]
    ordering_fields = ["date", "created_at"]

    def get_queryset(self):
        return (
            JournalEntry.objects.filter(user=self.request.user)
            .prefetch_related("tags")
            .distinct()
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["get"])
    def today(self, request):
        """Entrées d'aujourd'hui (fuseau de l'utilisateur)."""
        qs = self.get_queryset().filter(date=user_today(request.user))
        return Response(self.get_serializer(qs, many=True).data)

    @action(detail=False, methods=["get"])
    def stats(self, request):
        """Série (streak), total, humeurs, et a-t-elle écrit aujourd'hui ?"""
        qs = JournalEntry.objects.filter(user=request.user)
        today = user_today(request.user)
        dates = set(qs.values_list("date", flat=True))
        moods = qs.exclude(mood="").values("mood").annotate(count=Count("id"))
        return Response({
            "total_entries": qs.count(),
            "streak": compute_streak(dates, today),
            "wrote_today": today in dates,
            "moods": {m["mood"]: m["count"] for m in moods},
        })


class TagViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TagSerializer
    pagination_class = None

    def get_queryset(self):
        return Tag.objects.filter(user=self.request.user)
