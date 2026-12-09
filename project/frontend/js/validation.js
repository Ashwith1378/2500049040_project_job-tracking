/**
 * Form Validation Module
 * Reusable validation logic for all forms in the application.
 */

const Validator = (() => {
  // Validation rules
  const rules = {
    required(value, fieldName) {
      if (!value || (typeof value === 'string' && !value.trim())) {
        return `${fieldName} is required`;
      }
      return null;
    },

    email(value) {
      if (!value) return null;
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!regex.test(value)) {
        return 'Please enter a valid email address';
      }
      return null;
    },

    minLength(value, min, fieldName) {
      if (!value) return null;
      if (value.length < min) {
        return `${fieldName} must be at least ${min} characters`;
      }
      return null;
    },

    maxLength(value, max, fieldName) {
      if (!value) return null;
      if (value.length > max) {
        return `${fieldName} must be no more than ${max} characters`;
      }
      return null;
    },

    url(value) {
      if (!value) return null;
      try {
        new URL(value);
        return null;
      } catch {
        return 'Please enter a valid URL';
      }
    },

    date(value) {
      if (!value) return null;
      const d = new Date(value);
      if (isNaN(d.getTime())) {
        return 'Please enter a valid date';
      }
      return null;
    },

    passwordMatch(password, confirm) {
      if (password !== confirm) {
        return 'Passwords do not match';
      }
      return null;
    },
  };

  /**
   * Validate a form based on a config array.
   * config: [{ field: 'email', rules: ['required', 'email'], label: 'Email' }, ...]
   * data: { email: 'test@...' }
   * Returns: { isValid: boolean, errors: { field: message } }
   */
  function validate(data, config) {
    const errors = {};

    config.forEach(({ field, rules: ruleList, label }) => {
      const value = data[field];

      for (const rule of ruleList) {
        let error = null;

        if (typeof rule === 'string') {
          switch (rule) {
            case 'required':
              error = rules.required(value, label || field);
              break;
            case 'email':
              error = rules.email(value);
              break;
            case 'url':
              error = rules.url(value);
              break;
            case 'date':
              error = rules.date(value);
              break;
          }
        } else if (typeof rule === 'object') {
          if (rule.type === 'minLength') {
            error = rules.minLength(value, rule.value, label || field);
          } else if (rule.type === 'maxLength') {
            error = rules.maxLength(value, rule.value, label || field);
          } else if (rule.type === 'match') {
            error = rules.passwordMatch(value, data[rule.field]);
          }
        }

        if (error) {
          errors[field] = error;
          break; // Stop at the first error for this field
        }
      }
    });

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Show validation errors on a form.
   * form: DOM form element
   * errors: { fieldName: 'error message' }
   */
  function showErrors(form, errors) {
    // Clear previous errors
    clearErrors(form);

    Object.entries(errors).forEach(([field, message]) => {
      const input = form.querySelector(`[name="${field}"]`);
      if (input) {
        input.classList.add('error');
        const errorEl = input.closest('.form-group')?.querySelector('.form-error');
        if (errorEl) {
          errorEl.textContent = message;
          errorEl.classList.add('visible');
        }
      }
    });
  }

  /**
   * Clear all validation errors from a form.
   */
  function clearErrors(form) {
    form.querySelectorAll('.form-control.error').forEach(el => el.classList.remove('error'));
    form.querySelectorAll('.form-error.visible').forEach(el => {
      el.classList.remove('visible');
      el.textContent = '';
    });
  }

  /**
   * Attach real-time validation to inputs — clear error on input.
   */
  function attachRealtimeClear(form) {
    form.querySelectorAll('.form-control').forEach(input => {
      input.addEventListener('input', () => {
        input.classList.remove('error');
        const errorEl = input.closest('.form-group')?.querySelector('.form-error');
        if (errorEl) {
          errorEl.classList.remove('visible');
          errorEl.textContent = '';
        }
      });
    });
  }

  return { validate, showErrors, clearErrors, attachRealtimeClear, rules };
})();
