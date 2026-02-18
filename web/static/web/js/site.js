document.addEventListener('DOMContentLoaded', function() {
    // ========== MENÚ DESPLEGABLE DE USUARIO EN MÓVIL ==========
    var topbarToggle = document.getElementById('topbar-toggle');
    var topbarMenu = document.getElementById('topbar-menu');

    if (topbarToggle && topbarMenu) {
        topbarToggle.addEventListener('click', function() {
            topbarMenu.classList.toggle('active');
            var isOpen = topbarMenu.classList.contains('active');
            topbarToggle.setAttribute('aria-expanded', isOpen);
            topbarMenu.setAttribute('aria-hidden', !isOpen);
        });

        // Cerrar menú cuando se hace click en un enlace
        topbarMenu.querySelectorAll('a, button').forEach(function(link) {
            link.addEventListener('click', function() {
                topbarMenu.classList.remove('active');
                topbarToggle.setAttribute('aria-expanded', false);
                topbarMenu.setAttribute('aria-hidden', true);
            });
        });

        // Cerrar menú cuando se hace click fuera
        document.addEventListener('click', function(event) {
            var isClickInsideToggle = topbarToggle.contains(event.target);
            var isClickInsideMenu = topbarMenu.contains(event.target);

            if (!isClickInsideToggle && !isClickInsideMenu && topbarMenu.classList.contains('active')) {
                topbarMenu.classList.remove('active');
                topbarToggle.setAttribute('aria-expanded', false);
                topbarMenu.setAttribute('aria-hidden', true);
            }
        });
    }

    // Smooth scroll para enlaces internos del nav
    document.querySelectorAll('nav#nav a[href^="#"]').forEach(function(link) {
        link.addEventListener('click', function(e) {
            var target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
                document.querySelectorAll('nav#nav a').forEach(a => a.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });

    // IntersectionObserver para fade-in
    var elements = document.querySelectorAll('.main, #header, #footer');
    if (elements.length) {
        var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        elements.forEach(function(el) { observer.observe(el); });
    }

    // Manejo botones login/admin (usa data-attributes o defaults)
    var loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        var loginUrl = loginBtn.dataset.loginUrl || '/accounts/login/';
        loginBtn.addEventListener('click', function() {
            window.location.href = loginUrl;
        });
    }
    var adminBtn = document.getElementById('admin-btn');
    if (adminBtn) {
        var adminUrl = adminBtn.dataset.adminUrl || '/admin/';
        adminBtn.addEventListener('click', function() {
            window.location.href = adminUrl;
        });
    }

    // Nav: activar enlaces por scroll/click
    var navLinks = Array.from(document.querySelectorAll('nav#nav a'));
    if (navLinks.length) {
        var sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));

        navLinks.forEach(function(link) {
            link.addEventListener('click', function(e) {
                var target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth' });
                    navLinks.forEach(a => a.classList.remove('active'));
                    this.classList.add('active');
                }
            });
        });

        window.addEventListener('scroll', function() {
            var current = '';
            sections.forEach(function(section) {
                if (section && window.scrollY >= section.offsetTop - 80) {
                    current = section.id;
                }
            });
            navLinks.forEach(function(link) {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + current) {
                    link.classList.add('active');
                }
            });
        });
    }

    // Cookie banner: mostrar/aceptar y guardar en localStorage
    var cookieBanner = document.getElementById('cookie-banner');
    var acceptBtn = document.getElementById('accept-cookies');
    if (cookieBanner && acceptBtn) {
        if (!localStorage.getItem('cookiesAccepted')) {
            cookieBanner.style.display = 'block';
        }
        acceptBtn.onclick = function() {
            localStorage.setItem('cookiesAccepted', 'true');
            cookieBanner.style.display = 'none';
        };
    }

    // Topbar toggle (mobile)
    const topbarToggle = document.getElementById('topbar-toggle');
    const topbarMenu = document.getElementById('topbar-menu');
    if (topbarToggle && topbarMenu) {
        topbarToggle.addEventListener('click', function() {
            const expanded = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', String(!expanded));
            // topbarMenu uses aria-hidden to control visible state (CSS checks attribute)
            topbarMenu.setAttribute('aria-hidden', String(expanded));
        });
        // close menu when clicking outside (mobile)
        document.addEventListener('click', function(e) {
            if (!topbarMenu.contains(e.target) && !topbarToggle.contains(e.target) && window.getComputedStyle(topbarToggle).display !== 'none') {
                topbarToggle.setAttribute('aria-expanded', 'false');
                topbarMenu.setAttribute('aria-hidden', 'true');
            }
        });
    }
});
