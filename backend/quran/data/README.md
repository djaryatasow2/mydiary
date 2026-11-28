# Données du Coran

`quran_fr.json` contient les 114 sourates et 6 236 versets :

- texte arabe : édition `quran-uthmani` (Tanzil.net), via l’API AlQuran Cloud ;
- translittération latine : `en.transliteration`, via AlQuran Cloud ;
- traduction française : Muhammad Hamidullah (`fr.hamidullah`), via AlQuran Cloud ;
- audio : 20 récitateurs au choix (Mishary Rashid Alafasy par défaut, `Alafasy_128kbps`), via EveryAyah.com. Le champ `audio` de chaque verset pointe vers Alafasy ; le frontend reconstruit l’URL selon le récitateur sélectionné. La liste des récitateurs se trouve dans `frontend/src/quranReciters.js`.

La basmala a été retirée du premier verset des sourates où elle est utilisée comme ouverture, afin de l’afficher séparément. Elle reste le premier verset d’Al-Fâtiha et est absente d’At-Tawba.

Pour régénérer le fichier, utiliser l’API AlQuran Cloud puis fusionner les trois éditions. Le format attendu est :

```json
{
  "source": {},
  "surahs": [
    {
      "number": 1,
      "name": "…",
      "englishName": "Al-Faatiha",
      "englishNameTranslation": "The Opening",
      "revelationType": "Meccan",
      "numberOfAyahs": 7,
      "ayahs": [
        {
          "number": 1,
          "numberInSurah": 1,
          "text": "…",
          "transliteration": "…",
          "translation": "…",
          "audio": "https://everyayah.com/data/Alafasy_128kbps/001001.mp3",
          "juz": 1,
          "page": 1,
          "sajda": false
        }
      ]
    }
  ]
}
```
