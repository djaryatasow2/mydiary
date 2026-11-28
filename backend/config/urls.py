from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

from config.views import health, spa

urlpatterns = [
    path("health/", health, name="health"),
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/journal/", include("journal.urls")),
    path("api/notes/", include("notes.urls")),
    path("api/ai/", include("assistant.urls")),
    path("api/quran/", include("quran.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    # En production, les avatars restent servis par Django (volume simple).
    urlpatterns += [
        re_path(
            r"^media/(?P<path>.*)$",
            serve,
            {"document_root": settings.MEDIA_ROOT},
        )
    ]

# Le frontend React (React Router) doit recevoir index.html sur ses routes.
urlpatterns += [
    re_path(r"^(?!api/|admin/|static/|media/|assets/|health/).*$", spa),
]
