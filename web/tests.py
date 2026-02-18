from django.test import TestCase, Client
from django.contrib.auth.models import User
from .models import Curso, Inscripcion

class APITests(TestCase):
    def setUp(self):
        # Crear un usuario de prueba
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client = Client()
        
        # Crear cursos de prueba
        self.curso1 = Curso.objects.create(
            titulo="Curso de Python",
            descripcion="Aprende Python desde cero",
            duracion="10 horas",
            categoria="Programación",
            icono="fa-python"
        )
        self.curso2 = Curso.objects.create(
            titulo="Curso de Historia",
            descripcion="Historia universal",
            duracion="8 horas",
            categoria="Historia",
            icono="fa-history"
        )

    def test_api_cursos(self):
        # Verificar que la API de cursos devuelve los cursos correctamente
        response = self.client.get('/api/cursos/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 2)
        self.assertEqual(response.json()[0]['titulo'], "Curso de Python")

    def test_api_inscribir(self):
        # Verificar que un usuario puede inscribirse en un curso
        self.client.login(username='testuser', password='testpassword')
        response = self.client.post(f'/api/inscribir/{self.curso1.id}/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(Inscripcion.objects.filter(usuario=self.user, curso=self.curso1).exists())

    def test_api_inscribir_duplicado(self):
        # Verificar que no se permite inscribirse dos veces al mismo curso
        self.client.login(username='testuser', password='testpassword')
        self.client.post(f'/api/inscribir/{self.curso1.id}/')  # Primera inscripción
        response = self.client.post(f'/api/inscribir/{self.curso1.id}/')  # Segunda inscripción
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Inscripcion.objects.filter(usuario=self.user, curso=self.curso1).count(), 1)

    def test_api_inscribir_sin_autenticacion(self):
        # Verificar que no se puede inscribir sin autenticación
        response = self.client.post(f'/api/inscribir/{self.curso1.id}/')
        self.assertEqual(response.status_code, 302)  # Redirige al login
        self.assertFalse(Inscripcion.objects.filter(usuario=self.user, curso=self.curso1).exists())