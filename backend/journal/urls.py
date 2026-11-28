from rest_framework.routers import DefaultRouter

from .views import JournalEntryViewSet, TagViewSet

router = DefaultRouter()
router.register("entries", JournalEntryViewSet, basename="entry")
router.register("tags", TagViewSet, basename="tag")

urlpatterns = router.urls
