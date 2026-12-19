FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends libpq-dev gcc && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && python -c \"import os, django; os.environ.setdefault('DJANGO_SETTINGS_MODULE','healthcare.settings'); django.setup(); from doctors.models import Doctor; from django.core.management import call_command; call_command('import_doctors', 'doctors/data/healthcare_professional_dataset.csv') if Doctor.objects.count() == 0 else None\" && python manage.py runserver 0.0.0.0:8000"]
