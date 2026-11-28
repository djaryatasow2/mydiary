#!/bin/sh
set -e

echo "==> Migrations de la base"
python manage.py migrate --noinput

echo "==> Compte de démonstration"
python manage.py seed_demo

echo "==> Démarrage de Gunicorn"
exec gunicorn config.wsgi:application \
  --bind "0.0.0.0:${PORT:-8000}" \
  --workers "${WEB_CONCURRENCY:-2}" \
  --timeout 120
