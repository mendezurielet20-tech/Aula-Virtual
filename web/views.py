from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib import messages  # Importar el framework de mensajes
from .models import Curso, Inscripcion, Profile
from .forms import UserForm, ProfileForm
from django.core.paginator import Paginator, EmptyPage
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.db import OperationalError

def index(request):
    return render(request, 'web/index.html', {'usuario': request.user.username if request.user.is_authenticated else None})

@login_required
def cursos(request):
    # Pasamos la lista de cursos para renderizado del lado del servidor.
    cursos_qs = Curso.objects.all()
    return render(request, 'web/cursos.html', {
        'usuario': request.user.username,
        'cursos': cursos_qs,
    })

def reseñas(request):
    return render(request, 'web/reseñas.html')

def estadisticas(request):
    return render(request, 'web/estadisticas.html')

def nosotros(request):
    return render(request, 'web/nosotros.html')

def mis_cursos(request):
    # Obtener los cursos en los que está inscrito el usuario y pasarlos a la plantilla
    inscripciones = Inscripcion.objects.filter(usuario=request.user).select_related('curso')
    cursos_inscritos = [inscripcion.curso for inscripcion in inscripciones]
    return render(request, 'web/mis_cursos.html', {
        'usuario': request.user.username if request.user.is_authenticated else None,
        'cursos_inscritos': cursos_inscritos,
    })

def registrarse(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        email = request.POST.get('email')
        password = request.POST.get('password')
        if User.objects.filter(username=username).exists():
            return render(request, 'web/registrarse.html', {'error': 'El usuario ya existe.'})
        user = User.objects.create_user(username=username, email=email, password=password)
        user.save()
        return render(request, 'web/registrarse.html', {'success': 'Usuario registrado correctamente. Ahora puedes iniciar sesión.'})
    return render(request, 'web/registrarse.html')

def no_autenticado(user):
    """Función para verificar que el usuario no esté autenticado."""
    return not user.is_authenticated

@user_passes_test(no_autenticado, login_url='cursos')
def login(request):
    # Si el usuario ya está autenticado, redirige a la página de cursos con un mensaje
    if request.user.is_authenticated:
        messages.info(request, 'Ya has iniciado sesión.')
        return redirect('cursos')

    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        if user is not None:
            auth_login(request, user)
            request.session.set_expiry(1209600)  # 2 semanas
            return redirect('cursos')  # Redirige a cursos.html
        else:
            return render(request, 'web/login.html', {'error': 'Usuario o contraseña incorrectos.'})
    return render(request, 'web/login.html')

def logout(request):
    auth_logout(request)
    messages.success(request, 'Has cerrado sesión correctamente.')  
    return redirect('index')  
@login_required
def api_cursos(request):
    try:
        cursos = Curso.objects.all()  
        data = [
            {
                "id": curso.id,
                "titulo": curso.titulo,
                "descripcion": curso.descripcion,
                "duracion": curso.duracion,
                "categoria": curso.categoria,
                "icono": curso.icono
            }
            for curso in cursos
        ]
        return JsonResponse(data, safe=False)  
    except Exception as e:
        return JsonResponse({"success": False, "error": "Error al cargar los cursos."}, status=500)

@login_required
def api_inscribir(request, id):
    if request.method == "POST":  
        try:
            curso = Curso.objects.get(pk=id)
            insc, created = Inscripcion.objects.get_or_create(usuario=request.user, curso=curso)
            if created:
                return JsonResponse({"success": True})
            else:
                return JsonResponse({"success": False, "error": "Ya inscrito"}, status=400)
        except Curso.DoesNotExist:
            return JsonResponse({"success": False, "error": "Curso no existe"}, status=404)
        except Exception as e:
            return JsonResponse({"success": False, "error": "Error inesperado. Inténtalo más tarde."}, status=500)
    return JsonResponse({"success": False, "error": "Método no permitido"}, status=405)

@login_required
def api_mis_inscripciones(request):
    try:
        inscripciones = Inscripcion.objects.filter(usuario=request.user).select_related('curso')
        data = [
            {
                "id": inscripcion.curso.id,
                "titulo": inscripcion.curso.titulo,
                "descripcion": inscripcion.curso.descripcion,
                "duracion": inscripcion.curso.duracion,
                "categoria": inscripcion.curso.categoria,
                "icono": inscripcion.curso.icono
            }
            for inscripcion in inscripciones
        ]
        return JsonResponse(data, safe=False)
    except Exception as e:
        return JsonResponse({"success": False, "error": "Error al cargar las inscripciones."}, status=500)

# Agregar vista de perfil (ver y editar) -> ahora con ModelForm y validación de avatar
@login_required
def perfil(request):
    """
    Mostrar y permitir editar el perfil del usuario autenticado.
    """
    user = request.user
    try:
        profile, _ = Profile.objects.get_or_create(user=user)
    except OperationalError:
        # La tabla Profile no existe todavía: avisar al admin / desarrollador y renderizar un fallback
        messages.error(request, 'La tabla de perfiles no existe todavía. Ejecutá: python manage.py makemigrations && python manage.py migrate')
        # Preparar formularios mínimos para renderizar la plantilla sin crash
        user_form = None
        profile_form = None
        return render(request, 'web/perfil.html', {
            'usuario': user.username,
            'user_obj': user,
            'user_profile': None,
            'user_form': user_form,
            'profile_form': profile_form,
        })

    if request.method == 'POST':
        user_form = UserForm(request.POST, instance=user)
        profile_form = ProfileForm(request.POST, request.FILES, instance=profile)

        if user_form.is_valid() and profile_form.is_valid():
            user_form.save()
            profile_form.save()
            messages.success(request, 'Perfil actualizado correctamente.')
            return redirect('perfil')
        else:
            messages.error(request, 'Corrige los errores del formulario.')
            # caerá a render con los formularios que contienen errores

    else:
        user_form = UserForm(instance=user)
        profile_form = ProfileForm(instance=profile)

    return render(request, 'web/perfil.html', {
        'usuario': user.username,
        'user_obj': user,
        'user_profile': profile,
        'user_form': user_form,
        'profile_form': profile_form,
    })