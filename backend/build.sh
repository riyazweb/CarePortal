#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --noinput
python -c "import os, django; os.environ.setdefault('DJANGO_SETTINGS_MODULE','healthcare.settings'); django.setup(); from doctors.models import Doctor; from django.core.management import call_command; call_command('import_doctors', 'doctors/data/healthcare_professional_dataset.csv') if Doctor.objects.count() == 0 else None"
