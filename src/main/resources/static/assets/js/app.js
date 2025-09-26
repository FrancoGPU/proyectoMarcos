/**
 * Aplicación Principal - Clínica UTP
 * Punto de entrada principal que inicializa todos los módulos y servicios
 * @version 1.0.0
 */

// Importar configuración
import AppConfig from './config/app.config.js';

// Importar utilidades
import { DOMUtils } from './utils/dom.utils.js';
import { Utils } from './utils/general.utils.js';

// Importar servicios
import { AuthService } from './services/auth.service.js';
import { NotificationService } from './services/notification.service.js';

// Importar módulos
import { NavigationModule } from './modules/navigation.module.js';
import { FormModule } from './modules/form.module.js';

/**
 * Clase principal de la aplicación
 */
class ClinicaUTPApp {
    constructor() {
        this.config = AppConfig;
        this.services = {};
        this.modules = {};
        this.isInitialized = false;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.onDOMContentLoaded = this.onDOMContentLoaded.bind(this);
        this.onWindowLoad = this.onWindowLoad.bind(this);
    }

    /**
     * Inicializa la aplicación
     */
    async init() {
        try {
            console.log('🏥 Inicializando Clínica UTP App...', this.config.app);

            // Mostrar loader si existe
            this.showGlobalLoader();

            // Inicializar servicios core
            await this.initializeServices();

            // Inicializar módulos
            await this.initializeModules();

            // Configurar eventos globales
            this.setupGlobalEvents();

            // Verificar autenticación
            this.checkAuthentication();

            // Configurar página específica
            await this.initializePage();

            // Ocultar loader
            this.hideGlobalLoader();

            this.isInitialized = true;
            console.log('✅ Clínica UTP App inicializada correctamente');

            // Disparar evento personalizado
            this.dispatchEvent('app-initialized');

        } catch (error) {
            console.error('❌ Error al inicializar la aplicación:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Inicializa los servicios principales
     */
    async initializeServices() {
        console.log('🔧 Inicializando servicios...');

        // Servicio de autenticación
        this.services.auth = new AuthService();
        
        // Servicio de notificaciones
        this.services.notification = new NotificationService();

        // Hacer servicios disponibles globalmente
        window.App = window.App || {};
        window.App.services = this.services;

        console.log('✅ Servicios inicializados');
    }

    /**
     * Inicializa los módulos principales
     */
    async initializeModules() {
        console.log('📦 Inicializando módulos...');

        // Módulo de navegación
        this.modules.navigation = new NavigationModule();
        
        // Módulo de formularios
        this.modules.form = new FormModule();

        // Hacer módulos disponibles globalmente
        window.App.modules = this.modules;

        console.log('✅ Módulos inicializados');
    }

    /**
     * Configura eventos globales
     */
    setupGlobalEvents() {
        // Manejar errores no capturados
        window.addEventListener('error', (event) => {
            console.error('Error no capturado:', event.error);
            this.services.notification?.error('Ha ocurrido un error inesperado');
        });

        // Manejar promesas rechazadas
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Promesa rechazada:', event.reason);
            this.services.notification?.error('Ha ocurrido un error en la aplicación');
        });

        // Manejar cambios de conectividad
        window.addEventListener('online', () => {
            this.services.notification?.success('Conexión restablecida');
        });

        window.addEventListener('offline', () => {
            this.services.notification?.warning('Sin conexión a internet');
        });

        // Manejar cambios de tamaño de ventana
        window.addEventListener('resize', Utils.debounce(() => {
            this.handleResize();
        }, 250));

        // Prevenir zoom en inputs en iOS
        if (this.isMobile()) {
            const inputs = DOMUtils.$$('input[type="text"], input[type="email"], input[type="password"], select, textarea');
            inputs.forEach(input => {
                if (input.style.fontSize < '16px') {
                    input.style.fontSize = '16px';
                }
            });
        }
    }

    /**
     * Verifica el estado de autenticación
     */
    checkAuthentication() {
        const currentPath = window.location.pathname;
        const isLoginPage = currentPath.includes('index.html') || currentPath === '/';
        
        if (!isLoginPage) {
            // Verificar si el usuario está autenticado
            if (!this.services.auth.isAuthenticated()) {
                this.services.notification?.warning('Sesión expirada, redirigiendo al login...');
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 2000);
                return;
            }

            // Verificar permisos específicos de página
            this.checkPagePermissions();
        }
    }

    /**
     * Verifica permisos específicos de la página actual
     */
    checkPagePermissions() {
        const currentPath = window.location.pathname;
        const user = this.services.auth.getCurrentUser();
        
        if (!user) return;

        // Definir permisos por página
        const pagePermissions = {
            '/pages/admin.html': ['admin'],
            '/pages/cliente.html': ['patient', 'admin'],
            '/pages/citas.html': ['patient', 'admin'],
            '/pages/historial.html': ['patient', 'admin'],
            '/pages/contacto.html': ['patient', 'admin']
        };

        const requiredRoles = pagePermissions[currentPath];
        if (requiredRoles && !requiredRoles.includes(user.role)) {
            this.services.notification?.error('No tienes permisos para acceder a esta página');
            setTimeout(() => {
                window.location.href = this.services.auth.getRedirectUrl(user.role);
            }, 2000);
        }
    }

    /**
     * Inicializa configuraciones específicas de la página
     */
    async initializePage() {
        const currentPath = window.location.pathname;
        
        // Resaltar enlace activo en navegación
        this.modules.navigation?.highlightActiveLink(currentPath);

        // Configurar breadcrumbs según la página
        this.setupPageBreadcrumbs(currentPath);

        // Inicializar funcionalidades específicas de página
        await this.initializePageSpecific(currentPath);
    }

    /**
     * Configura breadcrumbs según la página actual
     */
    setupPageBreadcrumbs(currentPath) {
        const breadcrumbsConfig = {
            '/pages/cliente.html': [
                { text: 'Inicio', href: '/pages/cliente.html' },
                { text: 'Panel de Cliente' }
            ],
            '/pages/admin.html': [
                { text: 'Inicio', href: '/pages/admin.html' },
                { text: 'Panel de Administración' }
            ],
            '/pages/citas.html': [
                { text: 'Inicio', href: '/pages/cliente.html' },
                { text: 'Mis Citas' }
            ],
            '/pages/historial.html': [
                { text: 'Inicio', href: '/pages/cliente.html' },
                { text: 'Historial Médico' }
            ],
            '/pages/contacto.html': [
                { text: 'Inicio', href: '/pages/cliente.html' },
                { text: 'Contactar Médico' }
            ]
        };

        const breadcrumbs = breadcrumbsConfig[currentPath];
        if (breadcrumbs) {
            this.modules.navigation?.setBreadcrumbs(breadcrumbs);
        }
    }

    /**
     * Inicializa funcionalidades específicas de cada página
     */
    async initializePageSpecific(currentPath) {
        const pageInitializers = {
            '/index.html': () => this.initializeLoginPage(),
            '/pages/cliente.html': () => this.initializeClientPage(),
            '/pages/admin.html': () => this.initializeAdminPage(),
            '/pages/citas.html': () => this.initializeCitasPage(),
            '/pages/historial.html': () => this.initializeHistorialPage(),
            '/pages/contacto.html': () => this.initializeContactoPage()
        };

        const initializer = pageInitializers[currentPath];
        if (initializer) {
            await initializer();
        }
    }

    /**
     * Inicializa la página de login
     */
    initializeLoginPage() {
        console.log('🔐 Inicializando página de login');
        
        // Si ya está autenticado, redirigir
        if (this.services.auth.isAuthenticated()) {
            const user = this.services.auth.getCurrentUser();
            window.location.href = this.services.auth.getRedirectUrl(user.role);
            return;
        }

        // Configurar formulario de login
        const loginForm = DOMUtils.$('#loginForm');
        if (loginForm) {
            this.modules.form.registerForm(loginForm, {
                onSubmit: async (data) => await this.handleLogin(data)
            });
        }
    }

    /**
     * Maneja el proceso de login
     */
    async handleLogin(data) {
        const result = await this.services.auth.login(data.email, data.password);
        
        if (result.success) {
            this.services.notification.success(`¡Bienvenido, ${result.user.name}!`);
            setTimeout(() => {
                window.location.href = result.redirectUrl;
            }, 1500);
        } else {
            this.services.notification.error(result.error);
        }
    }

    /**
     * Inicializa páginas específicas (placeholder para extensión futura)
     */
    initializeClientPage() {
        console.log('👤 Inicializando página de cliente');
    }

    async initializeAdminPage() {
        console.log('⚙️ Inicializando página de administración');
        
        try {
            const AdminDashboard = (await import('./pages/admin-dashboard.js')).default;
            this.currentPageModule = new AdminDashboard();
        } catch (error) {
            console.error('Error al cargar el módulo de administración:', error);
            this.services.notification?.error('Error al cargar el panel de administración');
        }
    }

    async initializeCitasPage() {
        console.log('📅 Inicializando página de citas');
        
        try {
            const AppointmentsManager = (await import('./pages/appointments-manager.js')).default;
            this.currentPageModule = new AppointmentsManager();
        } catch (error) {
            console.error('Error al cargar el módulo de citas:', error);
            this.services.notification?.error('Error al cargar el sistema de citas');
        }
    }

    async initializeHistorialPage() {
        console.log('📋 Inicializando página de historial');
        
        try {
            const MedicalHistory = (await import('./pages/medical-history.js')).default;
            this.currentPageModule = new MedicalHistory();
        } catch (error) {
            console.error('Error al cargar el módulo de historial:', error);
            this.services.notification?.error('Error al cargar el historial médico');
        }
    }

    async initializeContactoPage() {
        console.log('💬 Inicializando página de contacto');
        
        try {
            const MedicalContact = (await import('./pages/medical-contact.js')).default;
            this.currentPageModule = new MedicalContact();
        } catch (error) {
            console.error('Error al cargar el módulo de contacto:', error);
            this.services.notification?.error('Error al cargar el sistema de contacto');
        }
    }

    /**
     * Maneja errores de inicialización
     */
    handleInitializationError(error) {
        console.error('Error crítico de inicialización:', error);
        
        // Mostrar mensaje de error al usuario
        const errorMessage = DOMUtils.createElement('div', {
            className: 'alert alert-danger text-center',
            style: 'position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; max-width: 500px;'
        });
        
        errorMessage.innerHTML = `
            <h5>Error de Inicialización</h5>
            <p>Ha ocurrido un error al cargar la aplicación. Por favor, recarga la página.</p>
            <button class="btn btn-outline-danger btn-sm" onclick="window.location.reload()">
                Recargar Página
            </button>
        `;
        
        document.body.appendChild(errorMessage);
        
        // Auto-remover después de 10 segundos
        setTimeout(() => {
            if (errorMessage.parentNode) {
                errorMessage.parentNode.removeChild(errorMessage);
            }
        }, 10000);
    }

    /**
     * Muestra loader global
     */
    showGlobalLoader() {
        const loader = DOMUtils.$('.global-loader');
        if (loader) {
            loader.classList.remove('hidden');
        }
    }

    /**
     * Oculta loader global
     */
    hideGlobalLoader() {
        const loader = DOMUtils.$('.global-loader');
        if (loader) {
            setTimeout(() => {
                loader.classList.add('hidden');
            }, 500);
        }
    }

    /**
     * Maneja cambios de tamaño de ventana
     */
    handleResize() {
        // Actualizar variables CSS si es necesario
        document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
        
        // Disparar evento personalizado
        this.dispatchEvent('app-resize', {
            width: window.innerWidth,
            height: window.innerHeight
        });
    }

    /**
     * Detecta si es un dispositivo móvil
     */
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    /**
     * Dispara eventos personalizados de la aplicación
     */
    dispatchEvent(eventName, data = {}) {
        const event = new CustomEvent(`clinica-utp:${eventName}`, {
            detail: data
        });
        window.dispatchEvent(event);
    }

    /**
     * Obtiene información del sistema
     */
    getSystemInfo() {
        return {
            app: this.config.app,
            userAgent: navigator.userAgent,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            isOnline: navigator.onLine,
            isMobile: this.isMobile(),
            currentUser: this.services.auth?.getCurrentUser(),
            timestamp: new Date().toISOString()
        };
    }
}

// Función de inicialización global
let appInstance = null;

async function initializeApp() {
    if (appInstance) {
        console.warn('La aplicación ya está inicializada');
        return appInstance;
    }

    appInstance = new ClinicaUTPApp();
    await appInstance.init();
    return appInstance;
}

// Auto-inicialización cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Hacer la aplicación disponible globalmente
window.ClinicaUTP = {
    app: appInstance,
    init: initializeApp,
    version: AppConfig.app.version
};

// Exportar para módulos ES6
export default ClinicaUTPApp;
export { initializeApp };