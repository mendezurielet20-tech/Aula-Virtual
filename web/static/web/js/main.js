let cursos = [];
let paginaActual = 1;
let cursosFiltrados = [];
let cursosInscritos = []; // IDs de cursos inscritos

const cursosPorPagina = 12;
const STORAGE_KEY = 'cursosInscritos';

// Añadir loader de CSS por página (cargar antes de inicializar la UI)
function loadPageCss() {
    const map = {
        '/': 'index.css',
        '/cursos/': 'cursos.css',
        '/reseñas/': 'resenas.css',
        '/resenas/': 'resenas.css', // por si el sistema usa sin acento
        '/estadisticas/': 'estadisticas.css',
        '/nosotros/': 'nosotros.css',
        '/registrarse/': 'registrarse.css',
        '/login/': 'login.css',
        '/perfil/': 'perfil.css'
    };
    const path = window.location.pathname;
    let cssFile = null;
    // buscar coincidencia exacta o por prefijo
    for (const key in map) {
        if (path === key || path.startsWith(key)) {
            cssFile = map[key];
            break;
        }
    }
    if (!cssFile) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `/static/web/css/${cssFile}`;
    document.head.appendChild(link);
}

function cargarCursosInscritos() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function guardarCursosInscritos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cursosInscritos));
}

document.addEventListener('DOMContentLoaded', () => {
    loadPageCss();
    cursosInscritos = cargarCursosInscritos(); // Cargar estado guardado

    // Verifica que los elementos existen antes de usarlos
    if (document.getElementById('logout-btn')) {
        document.getElementById('logout-btn').addEventListener('click', () => {
            window.location.href = "/logout/";
        });
    }
    if (document.getElementById('search-input')) {
        document.getElementById('search-input').addEventListener('input', filtrarCursos);
    }
    if (document.getElementById('category-filter')) {
        document.getElementById('category-filter').addEventListener('change', filtrarCursos);
    }

    // Nueva lógica: si ya hay tarjetas estáticas en el DOM, usarlas como fuente de datos
    const grid = document.getElementById('courses-grid');
    const staticCards = grid ? Array.from(grid.querySelectorAll('.course-card')) : [];

    if (staticCards.length > 0) {
        // Parsear tarjetas estáticas a objetos curso
        cursos = staticCards.map((card, idx) => {
            const tituloEl = card.querySelector('.course-title');
            const descEl = card.querySelector('.course-desc');
            const durEl = card.querySelector('.course-duration');
            const iconEl = card.querySelector('.course-icon i');
            const btn = card.querySelector('.course-btn');
            return {
                id: btn ? parseInt(btn.dataset.id) || (1000 + idx) : (1000 + idx),
                titulo: tituloEl ? tituloEl.textContent.trim() : `Curso ${idx+1}`,
                descripcion: descEl ? descEl.textContent.trim() : '',
                duracion: durEl ? durEl.textContent.replace(/^\s*|\s*$/g, '') : '',
                icono: iconEl ? iconEl.className : 'fa-solid fa-book',
                categoria: card.dataset.categoria || 'General'
            };
        });
        cursosFiltrados = [...cursos];
        // conservar el array de cursosInscritos ya cargado (desde localStorage o API)
        // cursosInscritos ya fue inicializado más arriba con cargarCursosInscritos()
        renderCategorias();
        renderCursos();
        renderPaginacion();
        return; // no hacer fetch al API para evitar sobreescribir las tarjetas estáticas
    }

    // Si no hay tarjetas estáticas, mantener la lógica existente de fetch
    Promise.all([
        fetch('/api/cursos/')  // Verifica que la URL sea correcta
            .then(res => {
                if (!res.ok) {
                    throw new Error(`Error ${res.status}: No se pudo cargar la lista de cursos.`);
                }
                return res.json();
            }),
        fetch('/api/mis-inscripciones/')
            .then(res => {
                if (!res.ok) {
                    throw new Error(`Error ${res.status}: No se pudo cargar las inscripciones.`);
                }
                return res.json();
            })
    ]).then(([cursosData, inscripcionesData]) => {
        cursos = cursosData;
        cursosFiltrados = [...cursos];
        cursosInscritos = inscripcionesData.map(curso => curso.id);
        renderCategorias();
        renderCursos();
        renderPaginacion();
    }).catch(error => {
        console.error("Error al cargar los datos:", error);
        mostrarFeedback(error.message, "danger");
    });
});

// Renderiza las categorías en el filtro
function renderCategorias() {
    const select = document.getElementById('category-filter');
    if (!select) return; // proteger si no existe en la página
    const categorias = [...new Set(cursos.map(c => c.categoria))];
    categorias.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        select.appendChild(opt);
    });
}

// Renderiza los cursos en cards, según filtros y paginación
function renderCursos() {
    const grid = document.getElementById('courses-grid');
    grid.innerHTML = "";

    // Paginación
    const inicio = (paginaActual - 1) * cursosPorPagina;
    const fin = inicio + cursosPorPagina;
    const cursosPagina = cursosFiltrados.slice(inicio, fin);

    if (cursosPagina.length === 0) {
        grid.innerHTML = `<div class="col-12 text-center text-muted">No se encontraron cursos.</div>`;
        return;
    }

    cursosPagina.forEach(curso => {
        const estaInscrito = cursosInscritos.includes(curso.id);
        const col = document.createElement('div');
        col.className = "col-sm-6 col-md-4 col-lg-3";
        col.innerHTML = `
            <div class="card course-card h-100 d-flex flex-column">
                <div class="card-body d-flex flex-column">
                    <div class="course-icon text-center mb-2">
                        <i class="${curso.icono}"></i>
                    </div>
                    <div class="course-title mb-1">${curso.titulo}</div>
                    <div class="course-desc mb-2">${curso.descripcion}</div>
                    <div class="course-duration mb-2"><i class="fa-regular fa-clock"></i> ${curso.duracion}</div>
                    <button class="btn ${estaInscrito ? 'btn-success' : 'btn-primary'} course-btn mt-auto"
                        data-id="${curso.id}">
                        ${estaInscrito ? 'Ya inscrito' : 'Inscribirme'}
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(col);
    });

    // Eventos de inscripción/ir al curso
    // Usamos el array cursosInscritos para decidir acción al click
    document.querySelectorAll('.course-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            if (cursosInscritos.includes(id)) {
                // Si ya está inscrito mostramos un mensaje informativo
                mostrarFeedback("Ya estás inscrito en este curso.", "info");
                return;
            }
            // Si no está inscrito, intentamos inscribir mediante la API
            inscribirCurso(id);
        });
    });
}


// Añadir función para leer cookie CSRF (standard Django)
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

// Reemplazar la función inscribirCurso
function inscribirCurso(id) {
    const csrftoken = getCookie('csrftoken');
    fetch(`/api/inscribir/${id}/`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            'X-CSRFToken': csrftoken,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({}) // enviar objeto vacío si el backend lo requiere
    })
    .then(res => {
        if (!res.ok) throw new Error('Error en la inscripción');
        return res.text().then(text => text ? JSON.parse(text) : {success: true});
    })
    .then(resp => {
        if (resp.success) {
            cursosInscritos.push(id);
            guardarCursosInscritos(); // Guardar el nuevo estado
            mostrarFeedback("Te has inscrito exitosamente al curso", "success");
            
            // Actualizar el botón específico sin re-renderizar todo
            const btn = document.querySelector(`.course-btn[data-id="${id}"]`);
            if (btn) {
                btn.textContent = 'Ya inscrito';
                btn.classList.remove('btn-primary');
                btn.classList.add('btn-success');
            }
        } else {
            throw new Error(resp.error || 'No se pudo completar la inscripción');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        mostrarFeedback(error.message, "danger");
    });
}

// Renderiza la paginación
function renderPaginacion() {
    const totalPaginas = Math.ceil(cursosFiltrados.length / cursosPorPagina);
    const pag = document.getElementById('pagination');
    pag.innerHTML = "";

    if (totalPaginas <= 1) return;

    for (let i = 1; i <= totalPaginas; i++) {
        const li = document.createElement('li');
        li.className = `page-item${i === paginaActual ? ' active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
        li.addEventListener('click', (e) => {
            e.preventDefault();
            paginaActual = i;
            renderCursos();
            renderPaginacion();
        });
        pag.appendChild(li);
    }
}

// Muestra mensajes de feedback al usuario
function mostrarFeedback(mensaje, tipo) {
    const msg = document.getElementById('feedback-message');
    msg.textContent = mensaje;
    msg.className = `alert alert-${tipo}`;
    msg.classList.remove('d-none');
    setTimeout(() => {
        msg.classList.add('d-none');
    }, 2200);
}

// Filtrado y búsqueda
// NOTA: los listeners se registran dentro de DOMContentLoaded con comprobaciones
// y aquí protegemos el acceso a los elementos para evitar errores si no existen.
function filtrarCursos() {
    const searchEl = document.getElementById('search-input');
    const categoryEl = document.getElementById('category-filter');
    const texto = searchEl ? searchEl.value.toLowerCase() : '';
    const categoria = categoryEl ? categoryEl.value : '';
    cursosFiltrados = cursos.filter(curso => {
        const coincideTexto = curso.titulo.toLowerCase().includes(texto);
        const coincideCategoria = !categoria || curso.categoria === categoria;
        return coincideTexto && coincideCategoria;
    });
    paginaActual = 1;
    renderCursos();
    renderPaginacion();
}


