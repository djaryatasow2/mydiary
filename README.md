# MyDiary

Application web de journaling : journal, notes, chrono / minuteur / alarmes, compagne IA, **Coran complet avec aide à la récitation**, **compteur de Tasbih**, **guide islamique (hadiths, ablutions, tayammum, essentiels et vie de la femme)**, et bientôt dates importantes, lettres et notifications.

```
mydiary_v2/
├── backend/    Django + Django REST Framework + JWT
└── frontend/   React (Vite) + Tailwind + TanStack Query
```

## Lancer le projet

**Terminal 1 : backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows : venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env            # Windows (macOS/Linux : cp .env.example .env)
# Édite .env : DJANGO_SECRET_KEY, et AI_API_KEY si tu veux l'assistante IA.
python manage.py makemigrations accounts journal notes assistant
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

**Terminal 2 : frontend**
```bash
cd frontend
npm install
npm run dev
```

Ouvre http://localhost:5173 (Vite redirige `/api` vers Django sur le port 8000).

## Coran et Tasbih

- **Coran complet** : les 114 sourates et 6 236 versets sont intégrés au backend (`backend/quran/data/quran_fr.json`), sans dépendre d'une API externe pour lire le texte. La récitation audio nécessite une connexion internet.
- **Aide à la récitation** : texte arabe uthmani, translittération latine, traduction française (Muhammad Hamidullah), audio verset par verset avec **20 récitateurs au choix** (Mishary Rashid Alafasy par défaut), répétition 1×/3×/5×, vitesse 0,75×/1×/1,25×, lecture continue et surlignage du verset en cours. Le récitateur choisi est mémorisé sur l’appareil.
- **Tasbih** : compteur tactile avec dhikr prédéfinis (SubhanAllah, Alhamdulillah, Allahu Akbar, Tahlil, Istighfar), objectifs personnalisables, cycles, total du jour et sauvegarde locale.

Accès : onglet **Coran** ou raccourcis de l'accueil, puis `/quran` et `/tasbih`.

Sources : texte Tanzil.net / AlQuran Cloud, traduction Muhammad Hamidullah, récitations via EveryAyah.com (20 récitateurs, dont Mishary Rashid Alafasy).

## Guide islamique

La page `/islam` (raccourci **Islam** sur l'accueil, icône lune dans l'en-tête du Coran) réunit cinq onglets en français :

- **Hadiths** : 16 paroles du Prophète ﷺ parmi les plus connues, en arabe avec traduction, référence (Bukhari, Muslim, Tirmidhi) et une courte leçon pratique.
- **Ablutions (wudu)** : les étapes détaillées, l'invocation après les ablutions, ce qui annule les ablutions et des rappels pratiques.
- **Tayammum** : quand y recourir, les étapes avec une surface propre et ce qui l'annule.
- **Essentiels** : les 5 piliers de l'Islam, les 6 piliers de la foi, les prières obligatoires, le quotidien du musulman, les repères halal/haram et le bon comportement.
- **Vie de la femme** : puberté, règles, ghusl, pudeur et hijab, droits et consentement, soin de soi, avec une FAQ.

Le contenu est stocké côté frontend dans `frontend/src/islamContent.js` et affiché par `frontend/src/pages/IslamGuide.jsx`. Un avertissement rappelle que les détails varient selon l'école juridique et qu'il faut consulter une personne qualifiée pour une situation personnelle.

Détails : `backend/README.md` et `frontend/README.md`.

## Déploiement public (Render)

**Démo en ligne :** <https://djaryatasow2.github.io/mydiary/> (redirige vers le tunnel de démonstration)
**Dépôt :** <https://github.com/djaryatasow2/mydiary>
**Déploiement Render en un clic :** <https://render.com/deploy?repo=https://github.com/djaryatasow2/mydiary>

L'application est prévue pour tourner sur **une seule URL** : Django sert l'API et le build React (`frontend/dist`). Le `Dockerfile` construit React, collecte les fichiers statiques et lance Gunicorn. Le fichier `render.yaml` décrit le service.

### 1. (Optionnel) Créer une base PostgreSQL gratuite (Supabase)

Par défaut, le déploiement utilise SQLite : aucun compte Supabase n'est nécessaire pour la démo. Pour conserver les données entre deux redéploiements, crée une base PostgreSQL et ajoute son URI dans `DATABASE_URL` sur Render.

1. Crée un projet sur [supabase.com](https://supabase.com).
2. Va dans **Project Settings → Database → Connection string**.
3. Choisis **Session pooler** (connexion IPv4, recommandée pour Render).
4. Copie l'URI et remplace `[YOUR-PASSWORD]` par le mot de passe de la base.
5. Garde `?sslmode=require` à la fin de l'URL.

### 2. Code source

Le code est déjà publié sur GitHub : <https://github.com/djaryatasow2/mydiary>.

### 3. Déployer sur Render

1. Ouvre le lien **Deploy to Render** ci-dessus (ou [render.com](https://render.com) → **New → Blueprint**).
2. Connecte-toi avec GitHub et autorise Render à lire le dépôt `djaryatasow2/mydiary`.
3. Render lit `render.yaml`. Aucune variable obligatoire : le service démarre avec SQLite.
4. Lance le déploiement. Le build prend quelques minutes.
5. Ouvre l'URL `https://mydiary-xxxx.onrender.com`.

Pour une base durable, ajoute `DATABASE_URL` dans **Environment** sur Render, puis relance un déploiement.

Le compte de démonstration est créé automatiquement au démarrage :

- **Identifiant :** `demo`
- **Mot de passe :** `Demo1234!`

### 4. Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DJANGO_SECRET_KEY` | Générée automatiquement par Render |
| `DJANGO_DEBUG` | `False` en production |
| `DJANGO_ALLOWED_HOSTS` | `.onrender.com` |
| `DATABASE_URL` | Optionnelle : URI PostgreSQL (Supabase) pour une base durable |
| `AI_API_KEY` | Optionnelle, pour activer la compagne IA |

`AI_API_KEY` peut être ajoutée après le premier déploiement dans **Environment** sur Render, puis **Manual Deploy → Deploy latest commit**.

### 5. Limites de l'offre gratuite

- Render met le service en veille après une période d'inactivité : la première visite peut prendre 30 à 60 secondes.
- Les fichiers envoyés dans `media/` (avatars) ne sont pas persistants sur le disque gratuit.
- Sans `DATABASE_URL`, la base SQLite est réinitialisée à chaque redéploiement ; le compte et les données de démo sont recréés automatiquement.
- Avec Supabase, le projet peut être mis en pause après une longue période sans activité.
- Pour une démo YouTube, ouvre l'URL quelques minutes avant l'enregistrement pour réveiller le service.

### 6. Tester le mode production en local

```bash
cd frontend && npm run build
cd ../backend
DJANGO_DEBUG=False DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1 python manage.py runserver
```

Puis ouvre `http://127.0.0.1:8000/`.
