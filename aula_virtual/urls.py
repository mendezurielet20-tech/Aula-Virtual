from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    # Registrar las URLs de autenticación de Django (provee password_change, login, logout, etc.)
    path('accounts/', include('django.contrib.auth.urls')),
    path('', include('web.urls')),
]

# Servir archivos media en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
