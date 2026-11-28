from django.contrib import admin

from .models import JournalEntry, Tag

admin.site.register(Tag)


@admin.register(JournalEntry)
class JournalEntryAdmin(admin.ModelAdmin):
    list_display = ("user", "date", "title", "mood")
    list_filter = ("mood", "is_private")
