def usuario_context(request):
    """
    Context processor para agregar el usuario autenticado al contexto de todas las vistas.
    """
    return {
        'usuario': request.user.username if request.user.is_authenticated else None
    }
