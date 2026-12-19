import csv
import re
from pathlib import Path
from django.core.management.base import BaseCommand, CommandError

from doctors.models import Doctor


class Command(BaseCommand):
    help = "Import doctors from healthcare_professional_dataset.csv"

    def add_arguments(self, parser):
        parser.add_argument("csv_path", type=str, help="Absolute path to the CSV dataset")

    def handle(self, *args, **options):
        csv_path = Path(options["csv_path"])
        if not csv_path.exists():
            raise CommandError(f"CSV file not found: {csv_path}")

        created_count = 0
        updated_count = 0

        with csv_path.open("r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for idx, row in enumerate(reader, start=1):
                raw_name = (row.get("doctor_name") or "").strip()
                clean_name = re.sub(r"^Dr\.?\s*", "", raw_name, flags=re.IGNORECASE).strip()
                if not clean_name:
                    continue

                specialization = (row.get("doctor_type") or "General Physician").strip()
                exp = int(float(row.get("experience_years") or 0))
                location = re.sub(r"\s*,\s*", ", ", (row.get("location") or "").strip())
                hospital = (row.get("hospital") or "").strip()
                city = (row.get("city") or "Bangalore").strip()
                fees = float(row.get("fees") or 0)

                slug = re.sub(r"[^a-z0-9]+", ".", clean_name.lower()).strip(".")
                email = f"{slug}.{idx}@careportal.clinic"

                _, created = Doctor.objects.update_or_create(
                    email=email,
                    defaults={
                        "name": clean_name,
                        "specialization": specialization,
                        "experience_years": exp,
                        "location": location,
                        "hospital": hospital,
                        "city": city,
                        "fees": fees,
                        "phone": f"+91-80-4000-{1000 + idx:04d}",
                        "bio": f"{specialization} at {hospital}, {location}." if hospital else "",
                    },
                )
                if created:
                    created_count += 1
                else:
                    updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(f"Imported {created_count} doctors (updated {updated_count}).")
        )
