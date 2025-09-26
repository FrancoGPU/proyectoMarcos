/**
 * Servicio de Notificaciones
 * Maneja las notificaciones toast y alertas del sistema
 */

import { DOMUtils } from '../utils/dom.utils.js';

export class NotificationService {
    constructor() {
        this.container = null;
        this.notifications = [];
        this.init();
    }

    /**
     * Inicializa el servicio de notificaciones
     */
    init() {
        this.createContainer();
    }

    /**
     * Crea el contenedor de notificaciones
     */
    createContainer() {
        // Verificar si ya existe
        this.container = DOMUtils.$('#notification-container');
        
        if (!this.container) {
            this.container = DOMUtils.createElement('div', {
                id: 'notification-container',
                className: 'notification-container position-fixed',
                style: 'top: 20px; right: 20px; z-index: 9999; max-width: 350px;'
            });
            document.body.appendChild(this.container);
        }
    }

    /**
     * Muestra una notificación de éxito
     * @param {string} message - Mensaje a mostrar
     * @param {Object} options - Opciones adicionales
     */
    success(message, options = {}) {
        this.show(message, 'success', options);
    }

    /**
     * Muestra una notificación de error
     * @param {string} message - Mensaje a mostrar
     * @param {Object} options - Opciones adicionales
     */
    error(message, options = {}) {
        this.show(message, 'error', options);
    }

    /**
     * Muestra una notificación de advertencia
     * @param {string} message - Mensaje a mostrar
     * @param {Object} options - Opciones adicionales
     */
    warning(message, options = {}) {
        this.show(message, 'warning', options);
    }

    /**
     * Muestra una notificación de información
     * @param {string} message - Mensaje a mostrar
     * @param {Object} options - Opciones adicionales
     */
    info(message, options = {}) {
        this.show(message, 'info', options);
    }

    /**
     * Muestra una notificación
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo de notificación
     * @param {Object} options - Opciones adicionales
     */
    show(message, type = 'info', options = {}) {
        const {
            duration = 5000,
            title = null,
            persistent = false,
            actions = []
        } = options;

        const notification = this.createNotificationElement(message, type, title, actions);
        const notificationData = {
            id: Date.now().toString(),
            element: notification,
            type,
            persistent
        };

        this.notifications.push(notificationData);
        this.container.appendChild(notification);

        // Animar entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Auto-cerrar si no es persistente
        if (!persistent && duration > 0) {
            setTimeout(() => {
                this.hide(notificationData.id);
            }, duration);
        }

        return notificationData.id;
    }

    /**
     * Crea el elemento de notificación
     * @param {string} message - Mensaje
     * @param {string} type - Tipo
     * @param {string} title - Título opcional
     * @param {Array} actions - Acciones opcionales
     * @returns {Element}
     */
    createNotificationElement(message, type, title, actions) {
        const typeConfig = {
            success: { icon: 'bi-check-circle-fill', class: 'alert-success' },
            error: { icon: 'bi-exclamation-circle-fill', class: 'alert-danger' },
            warning: { icon: 'bi-exclamation-triangle-fill', class: 'alert-warning' },
            info: { icon: 'bi-info-circle-fill', class: 'alert-info' }
        };

        const config = typeConfig[type] || typeConfig.info;

        const notification = DOMUtils.createElement('div', {
            className: `alert ${config.class} notification-toast d-flex align-items-center mb-2`,
            style: 'opacity: 0; transform: translateX(100%); transition: all 0.3s ease;'
        });

        let content = `
            <i class="bi ${config.icon} me-2"></i>
            <div class="flex-grow-1">
                ${title ? `<div class="fw-bold">${title}</div>` : ''}
                <div>${message}</div>
            </div>
        `;

        // Agregar acciones si existen
        if (actions.length > 0) {
            content += '<div class="ms-2">';
            actions.forEach(action => {
                content += `<button type="button" class="btn btn-sm btn-outline-secondary me-1" 
                           onclick="${action.handler}">${action.label}</button>`;
            });
            content += '</div>';
        }

        // Botón de cerrar
        content += `
            <button type="button" class="btn-close ms-2" aria-label="Close"></button>
        `;

        notification.innerHTML = content;

        // Agregar evento de cerrar
        const closeBtn = notification.querySelector('.btn-close');
        closeBtn.addEventListener('click', () => {
            const notificationData = this.notifications.find(n => n.element === notification);
            if (notificationData) {
                this.hide(notificationData.id);
            }
        });

        return notification;
    }

    /**
     * Oculta una notificación
     * @param {string} id - ID de la notificación
     */
    hide(id) {
        const index = this.notifications.findIndex(n => n.id === id);
        if (index === -1) return;

        const notification = this.notifications[index];
        const element = notification.element;

        // Animar salida
        element.style.opacity = '0';
        element.style.transform = 'translateX(100%)';

        setTimeout(() => {
            if (element.parentNode) {
                element.parentNode.removeChild(element);
            }
            this.notifications.splice(index, 1);
        }, 300);
    }

    /**
     * Oculta todas las notificaciones
     */
    hideAll() {
        this.notifications.forEach(notification => {
            this.hide(notification.id);
        });
    }

    /**
     * Muestra un modal de confirmación
     * @param {string} message - Mensaje de confirmación
     * @param {Object} options - Opciones del modal
     * @returns {Promise<boolean>}
     */
    confirm(message, options = {}) {
        const {
            title = 'Confirmar',
            confirmText = 'Confirmar',
            cancelText = 'Cancelar',
            type = 'warning'
        } = options;

        return new Promise((resolve) => {
            const modalId = 'confirmModal_' + Date.now();
            
            const modal = DOMUtils.createElement('div', {
                className: 'modal fade',
                id: modalId,
                tabindex: '-1'
            });

            modal.innerHTML = `
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${title}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="d-flex align-items-center">
                                <i class="bi bi-exclamation-triangle-fill text-warning me-3 fs-3"></i>
                                <div>${message}</div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">${cancelText}</button>
                            <button type="button" class="btn btn-primary confirm-btn">${confirmText}</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            const bootstrapModal = new bootstrap.Modal(modal);
            
            // Eventos
            modal.querySelector('.confirm-btn').addEventListener('click', () => {
                bootstrapModal.hide();
                resolve(true);
            });

            modal.addEventListener('hidden.bs.modal', () => {
                document.body.removeChild(modal);
                resolve(false);
            });

            bootstrapModal.show();
        });
    }

    /**
     * Muestra un loading con mensaje
     * @param {string} message - Mensaje de loading
     * @returns {Function} Función para ocultar el loading
     */
    showLoading(message = 'Cargando...') {
        const loadingId = 'loading_' + Date.now();
        
        const loading = DOMUtils.createElement('div', {
            className: 'modal fade',
            id: loadingId,
            'data-bs-backdrop': 'static',
            'data-bs-keyboard': 'false'
        });

        loading.innerHTML = `
            <div class="modal-dialog modal-sm modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-body text-center py-4">
                        <div class="spinner-border text-primary mb-3" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                        <div>${message}</div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(loading);
        const bootstrapModal = new bootstrap.Modal(loading);
        bootstrapModal.show();

        // Retornar función para ocultar
        return () => {
            bootstrapModal.hide();
            setTimeout(() => {
                if (loading.parentNode) {
                    document.body.removeChild(loading);
                }
            }, 300);
        };
    }
}