/**
 * Shared Utilities — used by all app pages
 * Must be loaded AFTER api.js
 */

// --- Date formatting ---
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

// --- Text helpers ---
function escapeHTML(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function capitalizeStatus(status) {
  const map = {
    applied: 'Applied',
    review: 'In Review',
    interview: 'Interview',
    offer: 'Offer',
    rejected: 'Rejected',
    saved: 'Saved',
    upcoming: 'Upcoming',
    overdue: 'Overdue',
    completed: 'Completed',
  };
  return map[status] || status;
}

// --- Toast Notifications ---
function showToast(type, title, message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✓', error: '⚠️', warning: '⚠', info: 'ℹ' };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || 'ℹ'}</span>
    <div class="toast-content">
      <div class="toast-title">${escapeHTML(title)}</div>
      <div class="toast-message">${escapeHTML(message)}</div>
    </div>
    <span class="toast-close" onclick="this.parentElement.remove()">✕</span>
  `;

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Auto-remove
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// --- Confirm Dialog ---
function showConfirmDialog(title, message, onConfirm) {
  // Remove any existing confirm dialogs
  const existing = document.getElementById('confirmDialog');
  if (existing) existing.remove();
  const existingBackdrop = document.getElementById('confirmBackdrop');
  if (existingBackdrop) existingBackdrop.remove();

  const html = `
    <div class="modal-backdrop active" id="confirmBackdrop"></div>
    <div class="modal active confirm-dialog" id="confirmDialog">
      <div class="modal-body" style="padding: 2rem;">
        <div class="confirm-icon">⚠️</div>
        <h3>${escapeHTML(title)}</h3>
        <p>${escapeHTML(message)}</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="confirmCancel">Cancel</button>
        <button class="btn btn-danger" id="confirmOk">Delete</button>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', html);

  document.getElementById('confirmCancel').addEventListener('click', () => {
    document.getElementById('confirmDialog').remove();
    document.getElementById('confirmBackdrop').remove();
  });

  document.getElementById('confirmBackdrop').addEventListener('click', () => {
    document.getElementById('confirmDialog').remove();
    document.getElementById('confirmBackdrop').remove();
  });

  document.getElementById('confirmOk').addEventListener('click', () => {
    document.getElementById('confirmDialog').remove();
    document.getElementById('confirmBackdrop').remove();
    if (onConfirm) onConfirm();
  });
}

// --- Close dropdowns ---
function closeAllDropdowns() {
  document.querySelectorAll('.dropdown-menu.active').forEach(m => m.classList.remove('active'));
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.dropdown')) {
    closeAllDropdowns();
  }
});

// --- Sidebar Setup ---
function setupSidebar() {
  const menuToggle = document.querySelector('.menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');

  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      if (overlay) overlay.classList.toggle('active');
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }

  // Highlight current nav link
  const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    }
  });

  // Logout button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      API.auth.logout();
    });
  }
}

// --- User Info ---
function setupUserInfo() {
  const user = API.getUser();
  if (!user) return;

  const nameEls = document.querySelectorAll('.user-name');
  const emailEls = document.querySelectorAll('.user-email');
  const avatarEls = document.querySelectorAll('.user-avatar');

  nameEls.forEach(el => el.textContent = user.name || 'User');
  emailEls.forEach(el => el.textContent = user.email || '');
  avatarEls.forEach(el => el.textContent = (user.name || 'U').charAt(0).toUpperCase());
}

// --- URL params ---
function getUrlParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// --- Button Loading State ---
function setLoading(btn, loading, defaultText) {
  if (!btn) return;
  if (loading) {
    btn.disabled = true;
    if (!btn.dataset.originalHtml) {
      btn.dataset.originalHtml = btn.innerHTML;
    }
    btn.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;display:inline-block;vertical-align:middle;margin-right:8px;"></span> Please wait...';
  } else {
    btn.disabled = false;
    if (btn.dataset.originalHtml) {
      btn.innerHTML = btn.dataset.originalHtml;
    } else if (defaultText) {
      btn.textContent = defaultText;
    }
  }
}
