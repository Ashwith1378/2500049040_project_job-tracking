/**
 * Applications Module — CRUD, search, filter, sort, pagination
 */

const Applications = (() => {
  let currentView = 'table';
  let currentPage = 1;
  let currentFilters = { search: '', status: 'all', sort: 'createdAt:desc' };
  const ITEMS_PER_PAGE = 8;

  async function init() {
    if (!API.isAuthenticated()) {
      window.location.href = 'login.html';
      return;
    }
    setupSidebar();
    setupUserInfo();
    setupControls();
    await loadApplications();
  }

  function setupControls() {
    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      let debounceTimer;
      searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          currentFilters.search = searchInput.value;
          currentPage = 1;
          loadApplications();
        }, 300);
      });
    }

    // Status filter
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
      statusFilter.addEventListener('change', () => {
        currentFilters.status = statusFilter.value;
        currentPage = 1;
        loadApplications();
      });
    }

    // Sort
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        currentFilters.sort = sortSelect.value;
        currentPage = 1;
        loadApplications();
      });
    }

    // View toggle
    document.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentView = btn.dataset.view;
        loadApplications();
      });
    });
  }

  async function loadApplications() {
    const container = document.getElementById('applicationsContainer');
    if (!container) return;

    try {
      const result = await API.applications.getAll({
        search: currentFilters.search,
        status: currentFilters.status,
        sort: currentFilters.sort,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      });

      if (result.total === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">📋</div>
            <h3>No applications found</h3>
            <p>${currentFilters.search || currentFilters.status !== 'all' ? 'Try adjusting your search or filters.' : 'Start tracking your job applications.'}</p>
            <a href="add-application.html" class="btn btn-primary">
              <span>+</span> Add Application
            </a>
          </div>`;
        renderPagination(0, 0);
        return;
      }

      if (currentView === 'table') {
        renderTable(result.applications, container);
      } else {
        renderCards(result.applications, container);
      }

      renderPagination(result.total, result.pages);
      renderQuickStats();
    } catch (err) {
      console.error('Failed to load applications:', err);
      showToast('error', 'Error', 'Failed to load applications.');
    }
  }

  function renderTable(apps, container) {
    container.innerHTML = `
      <div class="table-container table-responsive-mobile">
        <table class="data-table">
          <thead>
            <tr>
              <th>Company / Role</th>
              <th>Location</th>
              <th>Date Applied</th>
              <th>Status</th>
              <th>Follow-up</th>
              <th>Interview</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${apps.map(app => `
              <tr>
                <td data-label="Company">
                  <div class="company-cell">
                    <div class="company-avatar">${app.company.charAt(0)}</div>
                    <div class="company-info">
                      <div class="company-name">${escapeHTML(app.company)}</div>
                      <div class="job-title-cell">${escapeHTML(app.jobTitle)}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Location">${escapeHTML(app.location)}</td>
                <td data-label="Date Applied">${formatDate(app.applicationDate)}</td>
                <td data-label="Status">
                  <span class="badge badge-${app.status}">${capitalizeStatus(app.status)}</span>
                </td>
                <td data-label="Follow-up">${app.followUpDate ? formatDate(app.followUpDate) : '—'}</td>
                <td data-label="Interview">${app.interviewDate ? formatDate(app.interviewDate) : '—'}</td>
                <td data-label="Actions">
                  <div class="table-actions">
                    <a href="application-details.html?id=${app.id}" class="btn btn-icon btn-ghost" title="View">👁️</a>
                    <button class="btn btn-icon btn-ghost" title="Edit" onclick="Applications.editApp('${app.id}')">✏️</button>
                    <div class="dropdown">
                      <button class="btn btn-icon btn-ghost" title="More" onclick="Applications.toggleDropdown(this)">⋮</button>
                      <div class="dropdown-menu">
                        <button class="dropdown-item" onclick="Applications.changeStatus('${app.id}', 'applied')">📤 Applied</button>
                        <button class="dropdown-item" onclick="Applications.changeStatus('${app.id}', 'review')">🔍 In Review</button>
                        <button class="dropdown-item" onclick="Applications.changeStatus('${app.id}', 'interview')">🎯 Interview</button>
                        <button class="dropdown-item" onclick="Applications.changeStatus('${app.id}', 'offer')">🎉 Offer</button>
                        <button class="dropdown-item" onclick="Applications.changeStatus('${app.id}', 'rejected')">✗ Rejected</button>
                        <div class="dropdown-divider"></div>
                        <button class="dropdown-item danger" onclick="Applications.confirmDelete('${app.id}', '${escapeHTML(app.company)}')">🗑️ Delete</button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderCards(apps, container) {
    container.innerHTML = `
      <div class="app-cards-grid">
        ${apps.map(app => `
          <div class="app-card" onclick="window.location.href='application-details.html?id=${app.id}'">
            <div class="ac-header">
              <div class="ac-company">
                <div class="ac-avatar">${app.company.charAt(0)}</div>
                <div class="ac-info">
                  <h4>${escapeHTML(app.company)}</h4>
                  <p>${escapeHTML(app.jobTitle)}</p>
                </div>
              </div>
              <span class="badge badge-${app.status}">${capitalizeStatus(app.status)}</span>
            </div>
            <div class="ac-details">
              <span class="ac-detail">📍 ${escapeHTML(app.location)}</span>
              <span class="ac-detail">💼 ${escapeHTML(app.workMode)}</span>
              <span class="ac-detail">📋 ${escapeHTML(app.employmentType)}</span>
            </div>
            <div class="ac-footer">
              <span class="ac-date">Applied ${formatDate(app.applicationDate)}</span>
              <div class="table-actions" onclick="event.stopPropagation()">
                <button class="btn btn-sm btn-ghost" onclick="Applications.editApp('${app.id}')">✏️ Edit</button>
                <button class="btn btn-sm btn-ghost text-danger" onclick="Applications.confirmDelete('${app.id}', '${escapeHTML(app.company)}')">🗑️</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>`;
  }

  async function renderQuickStats() {
    const container = document.getElementById('quickStats');
    if (!container) return;
    try {
      const stats = await API.dashboard.getStats();
      container.innerHTML = `
        <div class="quick-stat"><span class="qs-dot" style="background:var(--clr-status-applied)"></span><span class="qs-label">Applied</span><span class="qs-value">${stats.applied}</span></div>
        <div class="quick-stat"><span class="qs-dot" style="background:var(--clr-status-review)"></span><span class="qs-label">In Review</span><span class="qs-value">${stats.review}</span></div>
        <div class="quick-stat"><span class="qs-dot" style="background:var(--clr-status-interview)"></span><span class="qs-label">Interview</span><span class="qs-value">${stats.interview}</span></div>
        <div class="quick-stat"><span class="qs-dot" style="background:var(--clr-status-offer)"></span><span class="qs-label">Offer</span><span class="qs-value">${stats.offer}</span></div>
        <div class="quick-stat"><span class="qs-dot" style="background:var(--clr-status-rejected)"></span><span class="qs-label">Rejected</span><span class="qs-value">${stats.rejected}</span></div>
      `;
    } catch (_) { /* ignore */ }
  }

  function renderPagination(total, pages) {
    const container = document.getElementById('pagination');
    if (!container) return;
    if (pages <= 1) {
      container.innerHTML = '';
      return;
    }

    let html = `<button class="page-btn" ${currentPage <= 1 ? 'disabled' : ''} onclick="Applications.goToPage(${currentPage - 1})">‹</button>`;
    for (let i = 1; i <= pages; i++) {
      if (pages > 7 && i !== 1 && i !== pages && Math.abs(i - currentPage) > 1) {
        if (i === 2 || i === pages - 1) html += '<span class="page-info">…</span>';
        continue;
      }
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="Applications.goToPage(${i})">${i}</button>`;
    }
    html += `<button class="page-btn" ${currentPage >= pages ? 'disabled' : ''} onclick="Applications.goToPage(${currentPage + 1})">›</button>`;
    container.innerHTML = html;
  }

  function goToPage(page) {
    currentPage = page;
    loadApplications();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function editApp(id) {
    window.location.href = `add-application.html?edit=${id}`;
  }

  async function changeStatus(id, status) {
    try {
      await API.applications.updateStatus(id, status);
      showToast('success', 'Status Updated', `Application status changed to ${capitalizeStatus(status)}.`);
      closeAllDropdowns();
      loadApplications();
    } catch (err) {
      showToast('error', 'Error', err.message);
    }
  }

  function confirmDelete(id, company) {
    showConfirmDialog(
      `Delete application for ${company}?`,
      'This action cannot be undone. All related interviews and reminders will also be deleted.',
      async () => {
        try {
          await API.applications.delete(id);
          showToast('success', 'Deleted', 'Application deleted successfully.');
          loadApplications();
        } catch (err) {
          showToast('error', 'Error', err.message);
        }
      }
    );
  }

  function toggleDropdown(btn) {
    const menu = btn.nextElementSibling;
    const isActive = menu.classList.contains('active');
    closeAllDropdowns();
    if (!isActive) {
      menu.classList.add('active');
    }
  }

  return { init, goToPage, editApp, changeStatus, confirmDelete, toggleDropdown };
})();

document.addEventListener('DOMContentLoaded', Applications.init);
