from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from web.models import Profile

User = get_user_model()

class Command(BaseCommand):
    help = 'Crea perfiles Profile para todos los usuarios que no los tengan.'

    def handle(self, *args, **options):
        users = User.objects.all()
        created = 0
        for u in users:
            profile, was_created = Profile.objects.get_or_create(user=u)
            if was_created:
                created += 1
        self.stdout.write(self.style.SUCCESS(f'Perfiles creados: {created}'))
