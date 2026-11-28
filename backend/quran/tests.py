from django.test import TestCase
from rest_framework.test import APIClient


class QuranAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_surahs_list_contains_114_surahs(self):
        response = self.client.get("/api/quran/surahs/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 114)
        self.assertEqual(len(response.data["surahs"]), 114)
        self.assertEqual(response.data["surahs"][0]["number"], 1)
        self.assertEqual(response.data["surahs"][-1]["number"], 114)

    def test_surah_detail_has_text_translation_and_audio(self):
        response = self.client.get("/api/quran/surahs/1/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["number"], 1)
        self.assertEqual(response.data["numberOfAyahs"], 7)
        self.assertEqual(len(response.data["ayahs"]), 7)
        first = response.data["ayahs"][0]
        self.assertTrue(first["text"])
        self.assertTrue(first["transliteration"])
        self.assertTrue(first["translation"])
        self.assertTrue(first["audio"].startswith("https://everyayah.com/"))

    def test_basmillah_is_separate_for_other_surahs(self):
        response = self.client.get("/api/quran/surahs/2/")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["bismillah"])
        self.assertNotIn("بِسْمِ", response.data["ayahs"][0]["text"])

    def test_total_ayahs_is_6236(self):
        response = self.client.get("/api/quran/surahs/")
        total = sum(surah["numberOfAyahs"] for surah in response.data["surahs"])
        self.assertEqual(total, 6236)

    def test_search_finds_a_verse(self):
        response = self.client.get("/api/quran/search/", {"q": "misericordieux"})
        self.assertEqual(response.status_code, 200)
        self.assertGreater(response.data["count"], 0)
        self.assertTrue(response.data["results"][0]["translation"])

    def test_unknown_surah_returns_404(self):
        response = self.client.get("/api/quran/surahs/115/")
        self.assertEqual(response.status_code, 404)
