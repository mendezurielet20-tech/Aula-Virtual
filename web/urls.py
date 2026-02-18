from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('cursos/', views.cursos, name='cursos'),
    path('reseñas/', views.reseñas, name='reseñas'),
    path('estadisticas/', views.estadisticas, name='estadisticas'),
    path('nosotros/', views.nosotros, name='nosotros'),
    path('login/', views.login, name='login'),
    path('logout/', views.logout, name='logout'),
    path('registrarse/', views.registrarse, name='registrarse'),
    path('api/cursos/', views.api_cursos, name='api_cursos'),
    path('api/inscribir/<int:id>/', views.api_inscribir, name='api_inscribir'),
    path('api/mis-inscripciones/', views.api_mis_inscripciones, name='api_mis_inscripciones'),
    path('perfil/', views.perfil, name='perfil'),
    path('mis-cursos/', views.mis_cursos, name='mis_cursos'),
]
