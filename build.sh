#!/usr/bin/env bash
# Construction utilisée par Render (image Docker).
set -o errexit

echo "==> Installation des dépendances Python"
pip install --no-cache-dir -r backend/requirements.txt

echo "==> Build du frontend React"
cd frontend
npm ci
npm run build
cd ..

echo "==> Fichiers statiques Django"
cd backend
python manage.py collectstatic --noinput

echo "==> Build terminé"
