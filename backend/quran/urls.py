from django.urls import path

from .views import search_view, surah_detail, surah_list

urlpatterns = [
    path("surahs/", surah_list, name="quran-surahs"),
    path("surahs/<int:number>/", surah_detail, name="quran-surah"),
    path("search/", search_view, name="quran-search"),
]
