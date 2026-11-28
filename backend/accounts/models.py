from datetime import time

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    email = models.EmailField(unique=True)
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    timezone = models.CharField(max_length=64, default="UTC")
    # Heure du rappel quotidien "tu n'as pas écrit aujourd'hui"
    reminder_time = models.TimeField(default=time(21, 0))
    reminders_enabled = models.BooleanField(default=True)

    def __str__(self):
        return self.username
