from rest_framework.routers import DefaultRouter

from .views import FolderViewSet, NoteViewSet

router = DefaultRouter()
router.register("folders", FolderViewSet, basename="folder")
router.register("items", NoteViewSet, basename="note")

urlpatterns = router.urls
