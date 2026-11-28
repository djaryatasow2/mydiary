from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from journal.models import JournalEntry, Tag
from notes.models import Folder, Note


class Command(BaseCommand):
    help = "Crée le compte de démonstration et quelques contenus pour la vitrine."

    def handle(self, *args, **options):
        User = get_user_model()
        user, created = User.objects.get_or_create(
            username="demo",
            defaults={
                "email": "demo@mydiary.app",
                "first_name": "Demo",
                "timezone": "Europe/Paris",
            },
        )
        if created:
            user.set_password("Demo1234!")
            user.save(update_fields=["password"])
            self.stdout.write(self.style.SUCCESS("Compte demo créé."))
        else:
            self.stdout.write("Compte demo déjà présent.")

        self._seed_journal(user)
        self._seed_notes(user)

    def _seed_journal(self, user):
        if user.journal_entries.exists():
            return

        tags = {}
        for name in ("famille", "gratitude", "projets"):
            tags[name], _ = Tag.objects.get_or_create(user=user, name=name)

        today = timezone.localdate()
        entries = [
            {
                "date": today,
                "title": "Une journée douce",
                "content": (
                    "Ce matin, j'ai pris le temps de respirer avant de commencer "
                    "la journée. Un thé chaud, la lumière sur le balcon, et cette "
                    "impression que les petites choses suffisent parfois à rendre "
                    "la journée belle."
                ),
                "mood": JournalEntry.Mood.CALM,
                "tags": ["gratitude"],
                "is_private": False,
            },
            {
                "date": today - timedelta(days=1),
                "title": "Petite victoire",
                "content": (
                    "J'ai enfin avancé sur le projet qui me tenait à cœur. Ce n'est "
                    "pas parfait, mais c'est un vrai début. Je veux me souvenir de "
                    "cette sensation : avancer, même à petits pas."
                ),
                "mood": JournalEntry.Mood.HAPPY,
                "tags": ["projets"],
                "is_private": False,
            },
            {
                "date": today - timedelta(days=3),
                "title": "Moment pour moi",
                "content": (
                    "Un après-midi sans notifications, avec un livre et de la "
                    "musique douce. J'avais besoin de ce silence pour me retrouver."
                ),
                "mood": JournalEntry.Mood.LOVED,
                "tags": ["famille"],
                "is_private": True,
            },
        ]

        for data in entries:
            tag_names = data.pop("tags")
            entry = JournalEntry.objects.create(user=user, **data)
            entry.tags.set([tags[name] for name in tag_names])

        self.stdout.write(self.style.SUCCESS("Entrées de démonstration créées."))

    def _seed_notes(self, user):
        if user.notes.exists():
            return

        ideas, _ = Folder.objects.get_or_create(
            user=user, name="Idées", defaults={"color": "#F9C6D9"}
        )
        reading, _ = Folder.objects.get_or_create(
            user=user, name="Lecture", defaults={"color": "#D9C7F5"}
        )

        Note.objects.create(
            user=user,
            folder=ideas,
            title="Idées pour la semaine",
            content=(
                "• Écrire 10 minutes chaque matin\n"
                "• Tester une nouvelle recette\n"
                "• Appeler quelqu'un qui me fait du bien\n"
                "• Marcher sans téléphone"
            ),
            color="#FFF4E0",
            is_pinned=True,
        )
        Note.objects.create(
            user=user,
            folder=reading,
            title="À lire",
            content="Un roman doux, un essai inspirant, et un peu de poésie.",
            color="#E8F4EA",
        )

        self.stdout.write(self.style.SUCCESS("Notes de démonstration créées."))
