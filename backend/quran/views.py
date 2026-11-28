from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .services import get_surah, list_surahs, load_quran, search


@api_view(["GET"])
@permission_classes([AllowAny])
def surah_list(request):
    data = load_quran()
    return Response({
        "count": len(data["surahs"]),
        "surahs": list_surahs(),
        "source": data["source"],
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def surah_detail(request, number: int):
    surah = get_surah(number)
    if surah is None:
        return Response(
            {"detail": "Sourate introuvable."},
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response(surah)


@api_view(["GET"])
@permission_classes([AllowAny])
def search_view(request):
    query = (request.query_params.get("q") or "").strip()
    try:
        limit = int(request.query_params.get("limit", 30))
    except (TypeError, ValueError):
        limit = 30
    limit = max(1, min(limit, 100))

    if len(query) < 2:
        return Response({"query": query, "count": 0, "results": []})

    results = search(query, limit=limit)
    return Response({"query": query, "count": len(results), "results": results})
