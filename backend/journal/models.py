from django.conf import settings
from django.db import models
from django.utils import timezone


class Tag(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="tags")
    name = models.CharField(max_length=30)

    class Meta:
        unique_together = ("user", "name")
        ordering = ["name"]

    def __str__(self):
        return self.name


class JournalEntry(models.Model):
    class Mood(models.TextChoices):
        HAPPY = "happy", "Heureuse"
        CALM = "calm", "Calme"
        EXCITED = "excited", "Enthousiaste"
        LOVED = "loved", "Aimée"
        TIRED = "tired", "Fatiguée"
        SAD = "sad", "Triste"
        ANXIOUS = "anxious", "Anxieuse"
        ANGRY = "angry", "En colère"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="journal_entries")
    date = models.DateField(default=timezone.localdate)
    title = models.CharField(max_length=200, blank=True)
    content = models.TextField()
    mood = models.CharField(max_length=20, choices=Mood.choices, blank=True)
    tags = models.ManyToManyField(Tag, blank=True, related_name="entries")
    is_private = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-created_at"]
        verbose_name_plural = "journal entries"

    def __str__(self):
        return f"{self.user} - {self.date}"
