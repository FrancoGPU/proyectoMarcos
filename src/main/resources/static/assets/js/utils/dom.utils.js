/**
 * Utilidades DOM - Funciones para manipulación del DOM
 */

export const DOMUtils = {
    /**
     * Selecciona un elemento del DOM
     * @param {string} selector - Selector CSS
     * @returns {Element|null}
     */
    $(selector) {
        return document.querySelector(selector);
    },

    /**
     * Selecciona múltiples elementos del DOM
     * @param {string} selector - Selector CSS
     * @returns {NodeList}
     */
    $$(selector) {
        return document.querySelectorAll(selector);
    },

    /**
     * Crea un elemento HTML
     * @param {string} tag - Etiqueta HTML
     * @param {Object} attributes - Atributos del elemento
     * @param {string} content - Contenido del elemento
     * @returns {Element}
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.keys(attributes).forEach(key => {
            if (key === 'className') {
                element.className = attributes[key];
            } else if (key === 'innerHTML') {
                element.innerHTML = attributes[key];
            } else {
                element.setAttribute(key, attributes[key]);
            }
        });

        if (content) {
            element.textContent = content;
        }

        return element;
    },

    /**
     * Añade clases CSS a un elemento
     * @param {Element} element - Elemento DOM
     * @param {...string} classes - Clases a añadir
     */
    addClass(element, ...classes) {
        if (element) {
            element.classList.add(...classes);
        }
    },

    /**
     * Remueve clases CSS de un elemento
     * @param {Element} element - Elemento DOM
     * @param {...string} classes - Clases a remover
     */
    removeClass(element, ...classes) {
        if (element) {
            element.classList.remove(...classes);
        }
    },

    /**
     * Alterna una clase CSS en un elemento
     * @param {Element} element - Elemento DOM
     * @param {string} className - Clase a alternar
     */
    toggleClass(element, className) {
        if (element) {
            element.classList.toggle(className);
        }
    },

    /**
     * Verifica si un elemento tiene una clase
     * @param {Element} element - Elemento DOM
     * @param {string} className - Clase a verificar
     * @returns {boolean}
     */
    hasClass(element, className) {
        return element ? element.classList.contains(className) : false;
    },

    /**
     * Obtiene el valor de un input
     * @param {string|Element} selector - Selector o elemento
     * @returns {string}
     */
    getValue(selector) {
        const element = typeof selector === 'string' ? this.$(selector) : selector;
        return element ? element.value.trim() : '';
    },

    /**
     * Establece el valor de un input
     * @param {string|Element} selector - Selector o elemento
     * @param {string} value - Valor a establecer
     */
    setValue(selector, value) {
        const element = typeof selector === 'string' ? this.$(selector) : selector;
        if (element) {
            element.value = value;
        }
    },

    /**
     * Limpia un formulario
     * @param {string|Element} formSelector - Selector del formulario
     */
    clearForm(formSelector) {
        const form = typeof formSelector === 'string' ? this.$(formSelector) : formSelector;
        if (form) {
            form.reset();
        }
    },

    /**
     * Muestra u oculta un elemento
     * @param {Element} element - Elemento DOM
     * @param {boolean} show - Mostrar o ocultar
     */
    toggleVisibility(element, show) {
        if (element) {
            element.style.display = show ? 'block' : 'none';
        }
    },

    /**
     * Scroll suave a un elemento
     * @param {string|Element} selector - Selector o elemento
     * @param {Object} options - Opciones de scroll
     */
    scrollTo(selector, options = {}) {
        const element = typeof selector === 'string' ? this.$(selector) : selector;
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
                ...options
            });
        }
    }
};