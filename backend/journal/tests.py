from datetime import date, timedelta

from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from accounts.models import User
from .utils import compute_streak


class StreakTests(SimpleTestCase):
    def test_streak_counts_consecutive_days(self):
        today = date(2026, 1, 10)
        dates = {today, today - timedelta(days=1), today - timedelta(days=2)}
        self.assertEqual(compute_streak(dates, today), 3)

    def test_streak_continues_from_yesterday(self):
        today = date(2026, 1, 10)
        dates = {today - timedelta(days=1), today - timedelta(days=2)}
        self.assertEqual(compute_streak(dates, today), 2)

    def test_streak_broken(self):
        today = date(2026, 1, 10)
        self.assertEqual(compute_streak({today - timedelta(days=3)}, today), 0)


class JournalAPITests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user("lina", "lina@example.com", "pass12345!")
        self.other = User.objects.create_user("sam", "sam@example.com", "pass12345!")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_create_entry_with_tags(self):
        res = self.client.post(
            reverse("entry-list"),
            {"content": "Belle journée", "mood": "happy", "tag_names": ["Famille", "voyage"]},
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(sorted(res.data["tags"]), ["famille", "voyage"])

    def test_cannot_see_other_users_entries(self):
        from .models import JournalEntry
        JournalEntry.objects.create(user=self.other, content="secret")
        res = self.client.get(reverse("entry-list"))
        self.assertEqual(res.data["count"], 0)
