/**
 * Servicio de Autenticación
 * Maneja el login, logout y gestión de sesiones
 */

import { Utils } from '../utils/general.utils.js';

export class AuthService {
    constructor() {
        this.currentUser = null;
        this.sessionKey = 'clinica_utp_session';
        this.init();
    }

    /**
     * Inicializa el servicio de autenticación
     */
    init() {
        this.currentUser = Utils.getLocalStorage(this.sessionKey);
    }

    /**
     * Realiza el login del usuario
     * @param {string} email - Email del usuario
     * @param {string} password - Contraseña del usuario
     * @returns {Promise<Object>} Resultado del login
     */
    async login(email, password) {
        try {
            // Simulación de llamada a API
            await this.delay(500);

            // Usuarios de prueba
            const users = {
                'admin@utp.edu.pe': {
                    id: 1,
                    email: 'admin@utp.edu.pe',
                    name: 'Administrador',
                    role: 'admin',
                    password: 'admin123'
                },
                'paciente@utp.edu.pe': {
                    id: 2,
                    email: 'paciente@utp.edu.pe',
                    name: 'Juan Pérez',
                    role: 'patient',
                    password: 'paciente123'
                },
                'doctor@utp.edu.pe': {
                    id: 3,
                    email: 'doctor@utp.edu.pe',
                    name: 'Dr. María García',
                    role: 'doctor',
                    password: 'doctor123'
                }
            };

            const user = users[email];

            if (!user || user.password !== password) {
                throw new Error('Credenciales inválidas');
            }

            // Crear sesión
            const session = {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role
                },
                token: this.generateToken(),
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 horas
            };

            this.currentUser = session;
            Utils.setLocalStorage(this.sessionKey, session);

            return {
                success: true,
                user: session.user,
                redirectUrl: this.getRedirectUrl(user.role)
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Realiza el logout del usuario
     */
    logout() {
        this.currentUser = null;
        localStorage.removeItem(this.sessionKey);
        window.location.href = '/index.html';
    }

    /**
     * Verifica si el usuario está autenticado
     * @returns {boolean}
     */
    isAuthenticated() {
        if (!this.currentUser) return false;
        
        const expiresAt = new Date(this.currentUser.expiresAt);
        if (expiresAt < new Date()) {
            this.logout();
            return false;
        }
        
        return true;
    }

    /**
     * Obtiene el usuario actual
     * @returns {Object|null}
     */
    getCurrentUser() {
        return this.isAuthenticated() ? this.currentUser.user : null;
    }

    /**
     * Verifica si el usuario tiene un rol específico
     * @param {string} role - Rol a verificar
     * @returns {boolean}
     */
    hasRole(role) {
        const user = this.getCurrentUser();
        return user ? user.role === role : false;
    }

    /**
     * Verifica permisos para acceder a una página
     * @param {string} requiredRole - Rol requerido
     * @returns {boolean}
     */
    canAccess(requiredRole) {
        if (!this.isAuthenticated()) return false;
        
        const user = this.getCurrentUser();
        if (!user) return false;

        // El admin puede acceder a todo
        if (user.role === 'admin') return true;
        
        // Verificar rol específico
        return user.role === requiredRole;
    }

    /**
     * Protege una página requiriendo autenticación
     * @param {string} requiredRole - Rol requerido (opcional)
     */
    requireAuth(requiredRole = null) {
        if (!this.isAuthenticated()) {
            window.location.href = '/index.html';
            return;
        }

        if (requiredRole && !this.canAccess(requiredRole)) {
            this.showAccessDenied();
            return;
        }
    }

    /**
     * Muestra mensaje de acceso denegado
     */
    showAccessDenied() {
        alert('No tienes permisos para acceder a esta página');
        window.history.back();
    }

    /**
     * Obtiene la URL de redirección según el rol
     * @param {string} role - Rol del usuario
     * @returns {string}
     */
    getRedirectUrl(role) {
        const redirects = {
            'admin': '/pages/admin.html',
            'patient': '/pages/cliente.html',
            'doctor': '/pages/admin.html' // Los doctores van al panel admin por ahora
        };

        return redirects[role] || '/pages/cliente.html';
    }

    /**
     * Genera un token de sesión
     * @returns {string}
     */
    generateToken() {
        return Utils.generateId('token');
    }

    /**
     * Simula delay de red
     * @param {number} ms - Millisegundos de delay
     * @returns {Promise}
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Cambia la contraseña del usuario
     * @param {string} currentPassword - Contraseña actual
     * @param {string} newPassword - Nueva contraseña
     * @returns {Promise<Object>}
     */
    async changePassword(currentPassword, newPassword) {
        try {
            await this.delay(500);

            // En un sistema real, aquí se verificaría la contraseña actual
            // y se actualizaría en la base de datos

            return {
                success: true,
                message: 'Contraseña actualizada correctamente'
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Solicita recuperación de contraseña
     * @param {string} email - Email del usuario
     * @returns {Promise<Object>}
     */
    async forgotPassword(email) {
        try {
            await this.delay(500);

            // En un sistema real, aquí se enviaría un email con instrucciones

            return {
                success: true,
                message: 'Se han enviado las instrucciones de recuperación a tu email'
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}