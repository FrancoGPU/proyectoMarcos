/**
 * Módulo de Formularios
 * Maneja la validación y envío de formularios
 */

import { DOMUtils } from '../utils/dom.utils.js';
import { ValidationUtils } from '../utils/validation.utils.js';
import { NotificationService } from '../services/notification.service.js';

export class FormModule {
    constructor() {
        this.notificationService = new NotificationService();
        this.forms = new Map();
        this.init();
    }

    /**
     * Inicializa el módulo de formularios
     */
    init() {
        this.setupFormHandlers();
    }

    /**
     * Configura los manejadores de formularios
     */
    setupFormHandlers() {
        const forms = DOMUtils.$$('form[data-validate]');
        
        forms.forEach(form => {
            this.registerForm(form);
        });
    }

    /**
     * Registra un formulario para validación
     * @param {Element} form - Formulario a registrar
     * @param {Object} options - Opciones de configuración
     */
    registerForm(form, options = {}) {
        if (!form) return;

        const formId = form.id || `form_${Date.now()}`;
        if (!form.id) form.id = formId;

        const config = {
            form,
            rules: this.parseValidationRules(form),
            onSubmit: options.onSubmit || null,
            onValidate: options.onValidate || null,
            realTimeValidation: options.realTimeValidation !== false,
            ...options
        };

        this.forms.set(formId, config);
        this.setupFormEvents(config);
    }

    /**
     * Parsea las reglas de validación desde el HTML
     * @param {Element} form - Formulario
     * @returns {Object} Reglas de validación
     */
    parseValidationRules(form) {
        const rules = {};
        const fields = form.querySelectorAll('[name]');

        fields.forEach(field => {
            const name = field.name;
            const fieldRules = {};

            // Required
            if (field.hasAttribute('required')) {
                fieldRules.required = true;
            }

            // Email
            if (field.type === 'email') {
                fieldRules.email = true;
            }

            // Phone
            if (field.type === 'tel' || field.hasAttribute('data-phone')) {
                fieldRules.phone = true;
            }

            // Min/Max length
            if (field.hasAttribute('minlength')) {
                fieldRules.minLength = parseInt(field.getAttribute('minlength'));
            }
            if (field.hasAttribute('maxlength')) {
                fieldRules.maxLength = parseInt(field.getAttribute('maxlength'));
            }

            // Label
            const label = form.querySelector(`label[for="${field.id}"]`);
            if (label) {
                fieldRules.label = label.textContent.replace('*', '').trim();
            } else {
                fieldRules.label = field.placeholder || name;
            }

            if (Object.keys(fieldRules).length > 0) {
                rules[name] = fieldRules;
            }
        });

        return rules;
    }

    /**
     * Configura eventos del formulario
     * @param {Object} config - Configuración del formulario
     */
    setupFormEvents(config) {
        const { form, realTimeValidation } = config;

        // Evento submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit(config);
        });

        // Validación en tiempo real
        if (realTimeValidation) {
            const fields = form.querySelectorAll('[name]');
            fields.forEach(field => {
                field.addEventListener('blur', () => {
                    this.validateField(config, field.name);
                });

                field.addEventListener('input', () => {
                    // Limpiar errores mientras escribe
                    this.clearFieldError(field);
                });
            });
        }
    }

    /**
     * Maneja el envío del formulario
     * @param {Object} config - Configuración del formulario
     */
    async handleSubmit(config) {
        const { form, rules, onSubmit } = config;

        // Validar formulario
        const validation = ValidationUtils.validateForm(form, rules);
        
        if (!validation.isValid) {
            this.notificationService.error('Por favor, corrige los errores en el formulario');
            return;
        }

        // Callback de validación personalizada
        if (config.onValidate) {
            const customValidation = await config.onValidate(this.getFormData(form));
            if (!customValidation.isValid) {
                this.showFormErrors(form, customValidation.errors);
                return;
            }
        }

        // Deshabilitar formulario durante envío
        this.setFormLoading(form, true);

        try {
            // Callback de envío personalizado
            if (onSubmit) {
                await onSubmit(this.getFormData(form), form);
            } else {
                // Envío por defecto
                await this.defaultSubmitHandler(form);
            }

        } catch (error) {
            this.notificationService.error(error.message || 'Error al procesar el formulario');
        } finally {
            this.setFormLoading(form, false);
        }
    }

    /**
     * Manejo por defecto del envío
     * @param {Element} form - Formulario
     */
    async defaultSubmitHandler(form) {
        const action = form.action;
        const method = form.method || 'POST';
        const formData = new FormData(form);

        if (action) {
            const response = await fetch(action, {
                method: method.toUpperCase(),
                body: formData
            });

            if (!response.ok) {
                throw new Error('Error en el servidor');
            }

            this.notificationService.success('Formulario enviado correctamente');
            form.reset();
        }
    }

    /**
     * Valida un campo específico
     * @param {Object} config - Configuración del formulario
     * @param {string} fieldName - Nombre del campo
     */
    validateField(config, fieldName) {
        const { form, rules } = config;
        const field = form.querySelector(`[name="${fieldName}"]`);
        
        if (!field || !rules[fieldName]) return;

        const fieldRules = { [fieldName]: rules[fieldName] };
        const validation = ValidationUtils.validateForm(form, fieldRules);

        return validation.isValid;
    }

    /**
     * Obtiene los datos del formulario
     * @param {Element} form - Formulario
     * @returns {Object} Datos del formulario
     */
    getFormData(form) {
        const formData = new FormData(form);
        const data = {};

        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                // Si ya existe, convertir a array
                if (!Array.isArray(data[key])) {
                    data[key] = [data[key]];
                }
                data[key].push(value);
            } else {
                data[key] = value;
            }
        }

        return data;
    }

    /**
     * Establece el estado de loading del formulario
     * @param {Element} form - Formulario
     * @param {boolean} loading - Estado de loading
     */
    setFormLoading(form, loading) {
        const submitBtn = form.querySelector('[type="submit"]');
        const fields = form.querySelectorAll('input, select, textarea');

        if (loading) {
            // Deshabilitar campos
            fields.forEach(field => field.disabled = true);
            
            // Modificar botón de envío
            if (submitBtn) {
                submitBtn.disabled = true;
                const originalText = submitBtn.textContent;
                submitBtn.innerHTML = `
                    <span class="spinner-border spinner-border-sm me-2"></span>
                    Enviando...
                `;
                submitBtn.dataset.originalText = originalText;
            }
        } else {
            // Habilitar campos
            fields.forEach(field => field.disabled = false);
            
            // Restaurar botón de envío
            if (submitBtn) {
                submitBtn.disabled = false;
                const originalText = submitBtn.dataset.originalText;
                if (originalText) {
                    submitBtn.textContent = originalText;
                }
            }
        }
    }

    /**
     * Limpia el error de un campo
     * @param {Element} field - Campo
     */
    clearFieldError(field) {
        field.classList.remove('is-invalid');
        const errorElement = field.parentNode.querySelector('.invalid-feedback');
        if (errorElement) {
            errorElement.remove();
        }
    }

    /**
     * Muestra errores en el formulario
     * @param {Element} form - Formulario
     * @param {Object} errors - Errores por campo
     */
    showFormErrors(form, errors) {
        Object.keys(errors).forEach(fieldName => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (field) {
                field.classList.add('is-invalid');
                
                // Remover error anterior
                const existingError = field.parentNode.querySelector('.invalid-feedback');
                if (existingError) {
                    existingError.remove();
                }

                // Agregar nuevo error
                const errorDiv = DOMUtils.createElement('div', {
                    className: 'invalid-feedback'
                }, errors[fieldName]);
                
                field.parentNode.appendChild(errorDiv);
            }
        });
    }

    /**
     * Limpia todos los errores del formulario
     * @param {Element} form - Formulario
     */
    clearFormErrors(form) {
        const invalidFields = form.querySelectorAll('.is-invalid');
        const errorElements = form.querySelectorAll('.invalid-feedback');

        invalidFields.forEach(field => field.classList.remove('is-invalid'));
        errorElements.forEach(error => error.remove());
    }

    /**
     * Resetea un formulario
     * @param {string} formId - ID del formulario
     */
    resetForm(formId) {
        const config = this.forms.get(formId);
        if (config) {
            config.form.reset();
            this.clearFormErrors(config.form);
        }
    }

    /**
     * Llena un formulario con datos
     * @param {string} formId - ID del formulario
     * @param {Object} data - Datos para llenar
     */
    fillForm(formId, data) {
        const config = this.forms.get(formId);
        if (!config) return;

        const { form } = config;

        Object.keys(data).forEach(key => {
            const field = form.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox' || field.type === 'radio') {
                    field.checked = !!data[key];
                } else {
                    field.value = data[key] || '';
                }
            }
        });
    }
}