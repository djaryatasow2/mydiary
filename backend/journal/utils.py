from datetime import datetime, timedelta
from zoneinfo import ZoneInfo


def user_today(user):
    """Date d'aujourd'hui dans le fuseau horaire de l'utilisateur."""
    try:
        tz = ZoneInfo(user.timezone)
    except Exception:
        tz = ZoneInfo("UTC")
    return datetime.now(tz).date()


def compute_streak(dates, today):
    """Nombre de jours consécutifs avec au moins une entrée.
    Si rien n'est écrit aujourd'hui, la série continue depuis hier."""
    day = today if today in dates else today - timedelta(days=1)
    streak = 0
    while day in dates:
        streak += 1
        day -= timedelta(days=1)
    return streak
