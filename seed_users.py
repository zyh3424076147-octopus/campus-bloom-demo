"""Create local demo accounts and print their password only when first created."""
import os
import secrets

import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "campus_forum.settings")
django.setup()

from django.contrib.auth.models import User
from django.db import transaction

for username in ("A", "B"):
    with transaction.atomic():
        user, created = User.objects.get_or_create(username=username)
        if created:
            password = secrets.token_urlsafe(16)
            user.set_password(password)
            user.save(update_fields=["password"])
    if created:
        print(f"{username}: {password}")
