/**
 * Auth Module — Login & Registration UI Logic
 */

const Auth = (() => {
  function init() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
      initLogin(loginForm);
    }
    if (registerForm) {
      initRegister(registerForm);
    }

    // Setup password toggles on the page
    setupPasswordToggles();
  }

  function initLogin(form) {
    Validator.attachRealtimeClear(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const data = {
        email: form.email.value.trim(),
        password: form.password.value,
      };

      const { isValid, errors } = Validator.validate(data, [
        { field: 'email', rules: ['required', 'email'], label: 'Email' },
        { field: 'password', rules: ['required'], label: 'Password' },
      ]);

      if (!isValid) {
        Validator.showErrors(form, errors);
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      setLoading(submitBtn, true);
      hideFormMessage(form);

      try {
        const result = await API.auth.login(data.email, data.password);
        showFormMessage(form, 'success', 'Login successful! Redirecting...');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      } catch (err) {
        showFormMessage(form, 'error', err.message || 'Login failed. Please try again.');
      } finally {
        setLoading(submitBtn, false);
      }
    });
  }

  function initRegister(form) {
    Validator.attachRealtimeClear(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const data = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value,
        confirmPassword: form.confirmPassword.value,
      };

      const { isValid, errors } = Validator.validate(data, [
        { field: 'name', rules: ['required', { type: 'minLength', value: 2 }], label: 'Name' },
        { field: 'email', rules: ['required', 'email'], label: 'Email' },
        { field: 'password', rules: ['required', { type: 'minLength', value: 6 }], label: 'Password' },
        { field: 'confirmPassword', rules: ['required', { type: 'match', field: 'password' }], label: 'Confirm Password' },
      ]);

      if (!isValid) {
        Validator.showErrors(form, errors);
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      setLoading(submitBtn, true);
      hideFormMessage(form);

      try {
        const result = await API.auth.register(data.name, data.email, data.password);
        showFormMessage(form, 'success', 'Account created! Redirecting...');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      } catch (err) {
        showFormMessage(form, 'error', err.message || 'Registration failed. Please try again.');
      } finally {
        setLoading(submitBtn, false);
      }
    });
  }

  function setupPasswordToggles() {
    document.querySelectorAll('.toggle-password').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.closest('.password-input').querySelector('input');
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.innerHTML = isPassword ? '🙈' : '👁️';
        btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
      });
    });
  }

  function showFormMessage(form, type, message) {
    const el = form.closest('.auth-form-container')?.querySelector('.form-message') || form.querySelector('.form-message');
    if (el) {
      el.className = `form-message visible ${type}`;
      el.innerHTML = `<span>${type === 'error' ? '⚠️' : '✓'}</span> ${message}`;
    }
  }

  function hideFormMessage(form) {
    const el = form.closest('.auth-form-container')?.querySelector('.form-message') || form.querySelector('.form-message');
    if (el) {
      el.className = 'form-message';
    }
  }

  function setLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
      btn.disabled = true;
      btn.dataset.originalText = btn.textContent;
      btn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle;margin-right:8px;"></span> Please wait...';
    } else {
      btn.disabled = false;
      btn.textContent = btn.dataset.originalText || 'Submit';
    }
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Auth.init);
