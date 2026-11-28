# MyDiary : backend Django (étape 1)

## Installation

```bash
python -m venv venv
source venv/bin/activate        # Windows : venv\Scripts\activate
pip install -r requirements.txt

python manage.py makemigrations accounts journal notes assistant
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API : http://127.0.0.1:8000/api/ · Admin : http://127.0.0.1:8000/admin/

Tests : `python manage.py test`

## Endpoints

| Méthode | URL | Description |
|---|---|---|
| POST | `/api/auth/register/` | Créer un compte |
| POST | `/api/auth/login/` | Connexion → `access` + `refresh` |
| POST | `/api/auth/refresh/` | Renouveler le token |
| GET/PATCH | `/api/auth/me/` | Mon profil (fuseau, heure de rappel…) |
| GET | `/health/` | Contrôle de disponibilité (Render) |
| CRUD | `/api/journal/entries/` | Journal (`?search=`, `?mood=`, `?date__gte=`, `?tags__name=`) |
| GET | `/api/journal/entries/today/` | Entrées d'aujourd'hui |
| GET | `/api/journal/entries/stats/` | Série (streak), total, humeurs, a écrit aujourd'hui |
| GET | `/api/journal/tags/` | Mes tags |
| CRUD | `/api/notes/folders/` | Dossiers |
| CRUD | `/api/notes/items/` | Notes (`?folder=`, `?is_pinned=true`, `?search=`) |
| GET | `/api/quran/surahs/` | Les 114 sourates (résumé + source) |
| GET | `/api/quran/surahs/<numéro>/` | Une sourate : arabe, translittération, traduction, audio |
| GET | `/api/quran/search/?q=...&limit=30` | Recherche dans les versets (arabe, latin, français) |

Les requêtes protégées demandent l'en-tête `Authorization: Bearer <access>`. Les endpoints du Coran sont publics.

## Production

En production, Django sert aussi le build React (`frontend/dist`) et les fichiers statiques via WhiteNoise. Le fichier `render.yaml` à la racine décrit le service Render, et `entrypoint.sh` lance les migrations, crée le compte démo (`demo` / `Demo1234!`) puis démarre Gunicorn.

Variables principales : `DJANGO_DEBUG=False`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `DATABASE_URL` (PostgreSQL Supabase), `AI_API_KEY` (optionnelle). Voir le README principal pour la procédure complète.

## Coran

Le texte complet est stocké dans `quran/data/quran_fr.json` (114 sourates, 6 236 versets) et chargé en mémoire au premier appel. Il contient :

- l'arabe uthmani (Tanzil.net / AlQuran Cloud) ;
- la translittération latine (AlQuran Cloud) ;
- la traduction française de Muhammad Hamidullah ;
- l'audio verset par verset avec choix parmi 20 récitateurs, Mishary Rashid Alafasy par défaut (EveryAyah.com).

La basmala est affichée séparément du premier verset (sauf pour Al-Fâtiha, où elle est le verset 1, et At-Tawba, qui n'en a pas). Voir `quran/data/README.md` pour le format et la régénération des données.

## Exemple

```bash
curl -X POST http://127.0.0.1:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"lina","email":"lina@example.com","password":"MotDePasse123!","timezone":"Africa/Nouakchott"}'

curl -X POST http://127.0.0.1:8000/api/journal/entries/ \
  -H "Authorization: Bearer <access>" -H "Content-Type: application/json" \
  -d '{"content":"Belle journée","mood":"happy","tag_names":["famille"]}'
```

## Assistante IA (gratuite)

1. Crée une clé gratuite sur https://aistudio.google.com/apikey
2. Copie `.env.example` en `.env` et colle la clé dans `AI_API_KEY`
3. `pip install -r requirements.txt`, puis :
   `python manage.py makemigrations assistant` et `python manage.py migrate`
4. Relance `python manage.py runserver`

| Méthode | URL | Description |
|---|---|---|
| POST | `/api/ai/chat/` | `{"message": "...", "conversation_id": 1, "include_journal": false}` → `{"conversation_id", "reply"}` |
| GET | `/api/ai/conversations/latest/` | Reprend la dernière conversation |
| DELETE | `/api/ai/conversations/latest/` | Efface les conversations |

**Confidentialité** : les entrées marquées *privées* ne sont jamais envoyées à l'IA. L'option `include_journal` (désactivée par défaut) n'envoie que les 5 dernières entrées non privées. Sur l'offre gratuite de Google, les messages peuvent servir à améliorer leurs modèles : ne partage rien de très sensible.

Pour changer de fournisseur : modifie seulement `AI_BASE_URL`, `AI_MODEL` et `AI_API_KEY` dans `.env`.
