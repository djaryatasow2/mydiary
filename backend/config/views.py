from django.conf import settings
from django.http import FileResponse, Http404, JsonResponse


def health(request):
    """Point de contrôle léger pour Render."""
    return JsonResponse({"status": "ok"})


def spa(request):
    """Renvoie l'application React pour toutes les routes du frontend."""
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        raise Http404(
            "Frontend non compilé. Lance `npm run build` dans le dossier frontend/."
        )
    return FileResponse(index.open("rb"), content_type="text/html")
