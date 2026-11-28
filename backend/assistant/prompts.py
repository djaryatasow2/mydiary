from datetime import timedelta

from journal.models import JournalEntry
from journal.utils import user_today

BASE_PROMPT = """Tu es la compagne de journaling de l'application MyDiary.
Ton rôle : aider la personne à mettre des mots sur ses pensées, reformuler, prendre du recul, \
trouver des idées positives, et préparer ses prochaines entrées de journal.

Style : douce, chaleureuse, simple. Réponds en français (ou dans la langue de la personne), \
en 2 à 5 phrases courtes, sans jargon. Pose au maximum UNE question à la fois. \
Pas de longues listes, pas de leçons de morale.

Limites : tu n'es pas thérapeute ni médecin et tu ne poses pas de diagnostic. \
Si la personne parle d'idées suicidaires, de se faire du mal ou d'un danger immédiat, \
réponds avec beaucoup de douceur, dis-lui qu'elle compte, encourage-la à parler tout de suite \
à une personne de confiance ou aux services d'urgence de son pays, et reste présente dans la conversation.
"""


def build_system_prompt(user, include_journal=False):
    prompt = BASE_PROMPT
    name = user.first_name or user.username
    prompt += f"\nLa personne s'appelle {name}.\n"

    if include_journal:
        since = user_today(user) - timedelta(days=14)
        entries = (
            JournalEntry.objects.filter(user=user, is_private=False, date__gte=since)
            .order_by("-date")[:5]
        )
        lines = []
        for e in entries:
            mood = f" ({e.get_mood_display().lower()})" if e.mood else ""
            lines.append(f"- {e.date}{mood} : {e.content[:300]}")
        if lines:
            prompt += (
                "\nVoici ses dernières entrées de journal NON privées, pour comprendre le contexte "
                "(ne les récite pas, utilise-les avec tact) :\n" + "\n".join(lines) + "\n"
            )
    return prompt
