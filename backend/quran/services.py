"""Chargement et recherche du texte coranique complet.

Le fichier `data/quran_fr.json` contient les 114 sourates et 6 236 versets.
Il est chargé une seule fois en mémoire, puis mis en cache.
"""
from __future__ import annotations

import json
import re
import unicodedata
from functools import lru_cache
from pathlib import Path

DATA_FILE = Path(__file__).resolve().parent / "data" / "quran_fr.json"

# Noms français des sourates (traduction usuelle du sens du titre).
FRENCH_NAMES = (
    "L'Ouverture", "La Vache", "La Famille d'Imran", "Les Femmes",
    "La Table servie", "Les Bestiaux", "Les Murailles", "Le Butin",
    "Le Repentir", "Jonas", "Hud", "Joseph", "Le Tonnerre", "Abraham",
    "Al-Hijr", "Les Abeilles", "Le Voyage nocturne", "La Caverne", "Marie",
    "Ta-Ha", "Les Prophètes", "Le Pèlerinage", "Les Croyants", "La Lumière",
    "Le Discernement", "Les Poètes", "Les Fourmis", "Le Récit", "L'Araignée",
    "Les Romains", "Louqman", "La Prosternation", "Les Coalisés", "Saba",
    "Le Créateur", "Ya-Sin", "Les Rangés", "Sad", "Les Groupes",
    "Le Pardonneur", "Les Versets détaillés", "La Consultation", "L'Ornement",
    "La Fumée", "L'Agenouillée", "Les Dunes", "Mohammed",
    "La Victoire éclatante", "Les Appartements", "Qaf",
    "Les Vents qui dispersent", "La Montagne", "L'Étoile", "La Lune",
    "Le Tout Miséricordieux", "L'Événement", "Le Fer", "La Discussion",
    "L'Exode", "L'Éprouvée", "Le Rang", "Le Vendredi", "Les Hypocrites",
    "La Grande Perte", "Le Divorce", "L'Interdiction", "La Royauté",
    "La Plume", "Celle qui se réalise", "Les Voies d'ascension", "Noé",
    "Les Djinns", "L'Enveloppé", "Le Revêtu d'un manteau", "La Résurrection",
    "L'Homme", "Les Envoyés", "La Nouvelle", "Les Anges qui arrachent",
    "Il s'est renfrogné", "L'Obscurcissement", "La Rupture", "Les Fraudeurs",
    "La Déchirure", "Les Constellations", "L'Astre nocturne", "Le Très-Haut",
    "L'Enveloppante", "L'Aube", "La Cité", "Le Soleil", "La Nuit",
    "Le Jour montant", "L'Ouverture", "Le Figuier", "L'Adhésion",
    "La Destinée", "La Preuve", "Le Tremblement", "Les Coursiers",
    "Le Fracas", "La Course aux richesses", "Le Temps", "Le Calomniateur",
    "L'Éléphant", "Quraysh", "L'Ustensile", "L'Abondance", "Les Infidèles",
    "Le Secours", "Les Fibres", "Le Monothéisme", "L'Aube naissante",
    "Les Hommes",
)

_ARABIC_MARKS = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
_ARABIC_FOLD = str.maketrans({
    "ٱ": "ا", "أ": "ا", "إ": "ا", "آ": "ا",
    "ى": "ي", "ة": "ه", "ؤ": "و", "ئ": "ي",
})


@lru_cache(maxsize=1)
def load_quran() -> dict:
    with DATA_FILE.open(encoding="utf-8") as handle:
        return json.load(handle)


@lru_cache(maxsize=1)
def _surahs() -> tuple[dict, ...]:
    return tuple(load_quran()["surahs"])


@lru_cache(maxsize=1)
def _bismillah() -> str:
    return _surahs()[0]["ayahs"][0]["text"]


def surah_summary(surah: dict) -> dict:
    number = surah["number"]
    french_name = FRENCH_NAMES[number - 1] if 1 <= number <= len(FRENCH_NAMES) else surah["englishNameTranslation"]
    return {
        "number": number,
        "name": surah["name"],
        "englishName": surah["englishName"],
        "englishNameTranslation": surah["englishNameTranslation"],
        "frenchName": french_name,
        "revelationType": surah["revelationType"],
        "numberOfAyahs": surah["numberOfAyahs"],
    }


def list_surahs() -> list[dict]:
    return [surah_summary(surah) for surah in _surahs()]


def get_surah(number: int) -> dict | None:
    if not 1 <= number <= len(_surahs()):
        return None
    surah = _surahs()[number - 1]
    return {
        **surah_summary(surah),
        "bismillah": _bismillah() if number not in (1, 9) else None,
        "ayahs": surah["ayahs"],
    }


def normalize(value: str) -> str:
    """Normalise arabe, translittération et français pour la recherche."""
    value = unicodedata.normalize("NFKD", value)
    value = "".join(char for char in value if not unicodedata.combining(char))
    value = value.casefold()
    value = _ARABIC_MARKS.sub("", value)
    value = value.translate(_ARABIC_FOLD)
    return re.sub(r"\s+", " ", value).strip()


@lru_cache(maxsize=1)
def _search_index() -> tuple[tuple[dict, dict, str], ...]:
    rows = []
    for surah in _surahs():
        for ayah in surah["ayahs"]:
            haystack = normalize(
                f"{ayah['text']} {ayah['transliteration']} {ayah['translation']}"
            )
            rows.append((surah, ayah, haystack))
    return tuple(rows)


def search(query: str, limit: int = 30) -> list[dict]:
    needle = normalize(query)
    if len(needle) < 2:
        return []

    results = []
    for surah, ayah, haystack in _search_index():
        if needle in haystack:
            results.append({
                "surah": surah_summary(surah),
                "number": ayah["number"],
                "numberInSurah": ayah["numberInSurah"],
                "text": ayah["text"],
                "transliteration": ayah["transliteration"],
                "translation": ayah["translation"],
                "audio": ayah["audio"],
            })
            if len(results) >= limit:
                break
    return results
