/**
 * Utilidades de Validación - Funciones para validar formularios y datos
 */

export const ValidationUtils = {
    /**
     * Valida una dirección de email
     * @param {string} email - Email a validar
     * @returns {boolean}
     */
    isValidEmail(email) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(email);
    },

    /**
     * Valida un número de teléfono
     * @param {string} phone - Teléfono a validar
     * @returns {boolean}
     */
    isValidPhone(phone) {
        const phonePattern = /^[\+]?[1-9][\d]{0,15}$/;
        return phonePattern.test(phone.replace(/\s+/g, ''));
    },

    /**
     * Valida una contraseña
     * @param {string} password - Contraseña a validar
     * @param {Object} options - Opciones de validación
     * @returns {Object} Resultado de validación
     */
    validatePassword(password, options = {}) {
        const {
            minLength = 6,
            maxLength = 50,
            requireUppercase = false,
            requireLowercase = false,
            requireNumbers = false,
            requireSymbols = false
        } = options;

        const errors = [];

        if (password.length < minLength) {
            errors.push(`La contraseña debe tener al menos ${minLength} caracteres`);
        }

        if (password.length > maxLength) {
            errors.push(`La contraseña no puede tener más de ${maxLength} caracteres`);
        }

        if (requireUppercase && !/[A-Z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una mayúscula');
        }

        if (requireLowercase && !/[a-z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una minúscula');
        }

        if (requireNumbers && !/\d/.test(password)) {
            errors.push('La contraseña debe contener al menos un número');
        }

        if (requireSymbols && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            errors.push('La contraseña debe contener al menos un símbolo');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Valida que un campo no esté vacío
     * @param {string} value - Valor a validar
     * @param {string} fieldName - Nombre del campo
     * @returns {Object} Resultado de validación
     */
    isRequired(value, fieldName = 'Campo') {
        const isValid = value && value.trim().length > 0;
        return {
            isValid,
            error: isValid ? null : `${fieldName} es requerido`
        };
    },

    /**
     * Valida la longitud de un campo
     * @param {string} value - Valor a validar
     * @param {number} min - Longitud mínima
     * @param {number} max - Longitud máxima
     * @param {string} fieldName - Nombre del campo
     * @returns {Object} Resultado de validación
     */
    validateLength(value, min, max, fieldName = 'Campo') {
        const length = value ? value.trim().length : 0;
        let error = null;

        if (length < min) {
            error = `${fieldName} debe tener al menos ${min} caracteres`;
        } else if (max && length > max) {
            error = `${fieldName} no puede tener más de ${max} caracteres`;
        }

        return {
            isValid: !error,
            error
        };
    },

    /**
     * Valida un formulario completo
     * @param {Element} form - Formulario a validar
     * @param {Object} rules - Reglas de validación
     * @returns {Object} Resultado de validación
     */
    validateForm(form, rules = {}) {
        const errors = {};
        let isValid = true;

        // Limpiar errores previos
        form.querySelectorAll('.is-invalid').forEach(element => {
            element.classList.remove('is-invalid');
        });

        form.querySelectorAll('.invalid-feedback').forEach(element => {
            element.remove();
        });

        // Validar cada campo
        Object.keys(rules).forEach(fieldName => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (!field) return;

            const fieldRules = rules[fieldName];
            const value = field.value.trim();

            // Validación requerido
            if (fieldRules.required) {
                const result = this.isRequired(value, fieldRules.label || fieldName);
                if (!result.isValid) {
                    errors[fieldName] = result.error;
                    isValid = false;
                }
            }

            // Validación de email
            if (fieldRules.email && value) {
                if (!this.isValidEmail(value)) {
                    errors[fieldName] = `${fieldRules.label || fieldName} debe ser un email válido`;
                    isValid = false;
                }
            }

            // Validación de teléfono
            if (fieldRules.phone && value) {
                if (!this.isValidPhone(value)) {
                    errors[fieldName] = `${fieldRules.label || fieldName} debe ser un teléfono válido`;
                    isValid = false;
                }
            }

            // Validación de longitud
            if (fieldRules.minLength || fieldRules.maxLength) {
                const result = this.validateLength(value, fieldRules.minLength, fieldRules.maxLength, fieldRules.label || fieldName);
                if (!result.isValid) {
                    errors[fieldName] = result.error;
                    isValid = false;
                }
            }

            // Mostrar error en el campo
            if (errors[fieldName]) {
                field.classList.add('is-invalid');
                const errorDiv = document.createElement('div');
                errorDiv.className = 'invalid-feedback';
                errorDiv.textContent = errors[fieldName];
                field.parentNode.appendChild(errorDiv);
            }
        });

        return {
            isValid,
            errors
        };
    },

    /**
     * Valida un archivo
     * @param {File} file - Archivo a validar
     * @param {Object} options - Opciones de validación
     * @returns {Object} Resultado de validación
     */
    validateFile(file, options = {}) {
        const {
            maxSize = 5 * 1024 * 1024, // 5MB por defecto
            allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx']
        } = options;

        const errors = [];

        if (file.size > maxSize) {
            errors.push(`El archivo no puede ser mayor a ${this.formatFileSize(maxSize)}`);
        }

        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        if (!allowedTypes.includes(fileExtension)) {
            errors.push(`Tipo de archivo no permitido. Tipos permitidos: ${allowedTypes.join(', ')}`);
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Formatea el tamaño de archivo
     * @param {number} bytes - Tamaño en bytes
     * @returns {string} Tamaño formateado
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
};