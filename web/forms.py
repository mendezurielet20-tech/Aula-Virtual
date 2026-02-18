from django import forms
from django.contrib.auth.models import User
from .models import Profile

# 2 MB máximo
MAX_AVATAR_SIZE = 2 * 1024 * 1024
ALLOWED_CONTENT_PREFIX = 'image/'

class UserForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ['username', 'email']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Añadir clases bootstrap a todos los widgets
        for field in self.fields.values():
            field.widget.attrs.update({'class': 'form-control'})

    def clean_username(self):
        username = self.cleaned_data.get('username', '').strip()
        if username == '':
            raise forms.ValidationError('El nombre de usuario no puede estar vacío.')
        qs = User.objects.filter(username=username).exclude(pk=self.instance.pk)
        if qs.exists():
            raise forms.ValidationError('El nombre de usuario ya está en uso.')
        return username

class ProfileForm(forms.ModelForm):
    avatar = forms.ImageField(required=False)

    class Meta:
        model = Profile
        fields = ['avatar', 'bio']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # widget classes
        for name, field in self.fields.items():
            field.widget.attrs.update({'class': 'form-control' if name != 'avatar' else 'form-control'})

    def clean_avatar(self):
        avatar = self.cleaned_data.get('avatar')
        if not avatar:
            return avatar
        # Validar tamaño
        if avatar.size > MAX_AVATAR_SIZE:
            raise forms.ValidationError('El archivo es demasiado grande (máx. 2 MB).')
        # Validar tipo básico
        content_type = getattr(avatar, 'content_type', '')
        if content_type and not content_type.startswith(ALLOWED_CONTENT_PREFIX):
            raise forms.ValidationError('Tipo de archivo no permitido. Solo imágenes.')
        return avatar
