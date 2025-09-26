/**
 * Módulo de Navegación
 * Maneja la navegación y el comportamiento del menú
 */

import { DOMUtils } from '../utils/dom.utils.js';
import { AuthService } from '../services/auth.service.js';

export class NavigationModule {
    constructor() {
        this.authService = new AuthService();
        this.mobileMenuToggle = null;
        this.navbarCollapse = null;
        this.init();
    }

    /**
     * Inicializa el módulo de navegación
     */
    init() {
        this.setupElements();
        this.setupEventListeners();
        this.updateNavigation();
    }

    /**
     * Configura los elementos DOM
     */
    setupElements() {
        this.mobileMenuToggle = DOMUtils.$('.navbar-toggler');
        this.navbarCollapse = DOMUtils.$('.navbar-collapse');
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Toggle del menú móvil
        if (this.mobileMenuToggle) {
            this.mobileMenuToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMobileMenu();
            });
        }

        // Cerrar menú al hacer click en un enlace (móvil)
        const navLinks = DOMUtils.$$('.navbar-nav .nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 768) {
                    this.closeMobileMenu();
                }
            });
        });

        // Cerrar menú al hacer click fuera (móvil)
        document.addEventListener('click', (e) => {
            if (window.innerWidth < 768 && 
                this.navbarCollapse && 
                this.navbarCollapse.classList.contains('show') &&
                !this.navbarCollapse.contains(e.target) &&
                !this.mobileMenuToggle.contains(e.target)) {
                this.closeMobileMenu();
            }
        });

        // Manejar cambios de tamaño de ventana
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 768) {
                this.closeMobileMenu();
            }
        });

        // Botón de logout
        const logoutBtn = DOMUtils.$('#logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleLogout();
            });
        }
    }

    /**
     * Alterna el menú móvil
     */
    toggleMobileMenu() {
        if (!this.navbarCollapse) return;

        const isShown = this.navbarCollapse.classList.contains('show');
        
        if (isShown) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    }

    /**
     * Abre el menú móvil
     */
    openMobileMenu() {
        if (!this.navbarCollapse) return;

        this.navbarCollapse.classList.add('show');
        this.mobileMenuToggle?.setAttribute('aria-expanded', 'true');
        
        // Añadir clase al body para evitar scroll
        document.body.classList.add('mobile-menu-open');
    }

    /**
     * Cierra el menú móvil
     */
    closeMobileMenu() {
        if (!this.navbarCollapse) return;

        this.navbarCollapse.classList.remove('show');
        this.mobileMenuToggle?.setAttribute('aria-expanded', 'false');
        
        // Remover clase del body
        document.body.classList.remove('mobile-menu-open');
    }

    /**
     * Actualiza la navegación según el usuario
     */
    updateNavigation() {
        const user = this.authService.getCurrentUser();
        
        if (user) {
            this.showUserNavigation(user);
        } else {
            this.showGuestNavigation();
        }
    }

    /**
     * Muestra navegación para usuario autenticado
     * @param {Object} user - Usuario actual
     */
    showUserNavigation(user) {
        // Actualizar nombre de usuario
        const userNameElement = DOMUtils.$('#userName');
        if (userNameElement) {
            userNameElement.textContent = user.name;
        }

        // Mostrar/ocultar elementos según rol
        this.updateNavigationByRole(user.role);

        // Mostrar elementos de usuario autenticado
        const authElements = DOMUtils.$$('.auth-required');
        authElements.forEach(element => {
            element.style.display = 'block';
        });

        // Ocultar elementos de invitado
        const guestElements = DOMUtils.$$('.guest-only');
        guestElements.forEach(element => {
            element.style.display = 'none';
        });
    }

    /**
     * Muestra navegación para invitado
     */
    showGuestNavigation() {
        // Ocultar elementos de usuario autenticado
        const authElements = DOMUtils.$$('.auth-required');
        authElements.forEach(element => {
            element.style.display = 'none';
        });

        // Mostrar elementos de invitado
        const guestElements = DOMUtils.$$('.guest-only');
        guestElements.forEach(element => {
            element.style.display = 'block';
        });
    }

    /**
     * Actualiza navegación según el rol
     * @param {string} role - Rol del usuario
     */
    updateNavigationByRole(role) {
        // Elementos específicos por rol
        const roleElements = {
            admin: DOMUtils.$$('.admin-only'),
            patient: DOMUtils.$$('.patient-only'),
            doctor: DOMUtils.$$('.doctor-only')
        };

        // Ocultar todos los elementos específicos de rol
        Object.values(roleElements).forEach(elements => {
            elements.forEach(element => {
                element.style.display = 'none';
            });
        });

        // Mostrar elementos del rol actual
        const currentRoleElements = roleElements[role];
        if (currentRoleElements) {
            currentRoleElements.forEach(element => {
                element.style.display = 'block';
            });
        }
    }

    /**
     * Maneja el logout
     */
    async handleLogout() {
        const confirmed = confirm('¿Estás seguro de que quieres cerrar sesión?');
        if (confirmed) {
            this.authService.logout();
        }
    }

    /**
     * Resalta el enlace activo
     * @param {string} currentPath - Ruta actual
     */
    highlightActiveLink(currentPath) {
        const navLinks = DOMUtils.$$('.navbar-nav .nav-link');
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            
            const href = link.getAttribute('href');
            if (href && (currentPath.includes(href) || 
                        (href === '/' && currentPath === '/') ||
                        currentPath.endsWith(href))) {
                link.classList.add('active');
            }
        });
    }

    /**
     * Configura breadcrumbs
     * @param {Array} breadcrumbs - Array de objetos con texto y enlace
     */
    setBreadcrumbs(breadcrumbs) {
        const breadcrumbContainer = DOMUtils.$('.breadcrumb');
        if (!breadcrumbContainer) return;

        breadcrumbContainer.innerHTML = '';

        breadcrumbs.forEach((crumb, index) => {
            const li = DOMUtils.createElement('li', {
                className: 'breadcrumb-item'
            });

            if (index === breadcrumbs.length - 1) {
                // Último elemento (activo)
                li.classList.add('active');
                li.textContent = crumb.text;
            } else {
                // Elementos con enlace
                const a = DOMUtils.createElement('a', {
                    href: crumb.href || '#'
                }, crumb.text);
                li.appendChild(a);
            }

            breadcrumbContainer.appendChild(li);
        });
    }

    /**
     * Añade indicador de loading a un enlace
     * @param {Element} link - Enlace
     */
    addLoadingToLink(link) {
        if (!link) return;

        const originalText = link.textContent;
        link.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>${originalText}`;
        link.disabled = true;
    }

    /**
     * Remueve indicador de loading de un enlace
     * @param {Element} link - Enlace
     * @param {string} originalText - Texto original
     */
    removeLoadingFromLink(link, originalText) {
        if (!link) return;

        link.textContent = originalText;
        link.disabled = false;
    }
}