from django.contrib import admin
from .models import Curso, Inscripcion, Profile

@admin.register(Curso)
class CursoAdmin(admin.ModelAdmin):
    list_display = ('id', 'titulo', 'categoria', 'duracion')  # Columnas visibles en la lista
    search_fields = ('titulo', 'categoria')  # Campos de búsqueda
    list_filter = ('categoria',)  # Filtros laterales

@admin.register(Inscripcion)
class InscripcionAdmin(admin.ModelAdmin):
    list_display = ('id', 'usuario', 'curso', 'fecha')  # Columnas visibles en la lista
    search_fields = ('usuario__username', 'curso__titulo')  # Campos de búsqueda
    list_filter = ('fecha',)  # Filtros laterales

# Registrar Profile
@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'avatar')
    search_fields = ('user__username',)