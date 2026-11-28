# MyDiary : frontend React (étape 2)

Vite + React + React Router + TanStack Query + Tailwind, basé sur le design system « Cozy Paper & Pastel » (Caveat + Nunito, mode sombre inclus).

## Lancer

Terminal 1 (backend) :
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows : venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Terminal 2 (frontend) :
```bash
cd frontend
npm install
npm run dev
```
Ouvre http://localhost:5173 (les appels `/api` sont redirigés vers Django par Vite).

Pour la production : crée un `.env` avec `VITE_API_URL=https://ton-api.com/api`.

## Écrans prêts
Compagne IA (chat), connexion, inscription, accueil (série + dernières entrées), journal (liste, recherche, filtre humeur, éditeur), notes (dossiers, couleurs, épinglage), minuteur / chronomètre / alarmes, profil, **Coran** (liste des 114 sourates avec recherche, lecteur avec audio, 20 récitateurs au choix, translittération, traduction, répétition et vitesse), **Tasbih** (compteur tactile, dhikr prédéfinis, objectifs et sauvegarde locale), **Guide islamique** (`/islam` : hadiths, ablutions, tayammum, essentiels et vie de la femme).

## À venir
Dates importantes, lettres, notifications (pages « Bientôt » en attendant le backend).
