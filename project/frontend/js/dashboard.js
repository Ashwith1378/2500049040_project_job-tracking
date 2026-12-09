/**
 * Dashboard Module — Summary cards, recent lists, upcoming items
 */

const Dashboard = (() => {
  async function init() {
    if (!API.isAuthenticated()) {
      window.location.href = 'login.html';
      return;
    }
    setupSidebar();
    setupUserInfo();
    await loadDashboard();
  }

  async function loadDashboard() {
    try {
      const stats = await API.dashboard.getStats();
      renderStats(stats);
      renderRecentApplications(stats.recentApplications);
      renderUpcomingInterviews(stats.upcomingInterviewsList);
      renderReminders(stats.upcomingReminders);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      showToast('error', 'Error', 'Failed to load dashboard data.');
    }
  }

  function renderStats(stats) {
    const grid = document.getElementById('statsGrid');
    if (!grid) return;

    grid.innerHTML = `
      <div class="stat-card stat-total">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">Total Applications</div>
        </div>
      </div>
      <div class="stat-card stat-applied">
        <div class="stat-icon">📤</div>
        <div class="stat-content">
          <div class="stat-value">${stats.applied}</div>
          <div class="stat-label">Applied</div>
        </div>
      </div>
      <div class="stat-card stat-review">
        <div class="stat-icon">🔍</div>
        <div class="stat-content">
          <div class="stat-value">${stats.review}</div>
          <div class="stat-label">In Review</div>
        </div>
      </div>
      <div class="stat-card stat-interview">
        <div class="stat-icon">🎯</div>
        <div class="stat-content">
          <div class="stat-value">${stats.interview}</div>
          <div class="stat-label">Interview</div>
        </div>
      </div>
      <div class="stat-card stat-offer">
        <div class="stat-icon">🎉</div>
        <div class="stat-content">
          <div class="stat-value">${stats.offer}</div>
          <div class="stat-label">Offer</div>
        </div>
      </div>
      <div class="stat-card stat-rejected">
        <div class="stat-icon">✗</div>
        <div class="stat-content">
          <div class="stat-value">${stats.rejected}</div>
          <div class="stat-label">Rejected</div>
        </div>
      </div>
      <div class="stat-card stat-saved">
        <div class="stat-icon">💾</div>
        <div class="stat-content">
          <div class="stat-value">${stats.saved}</div>
          <div class="stat-label">Saved</div>
        </div>
      </div>
    `;
  }

  function renderRecentApplications(apps) {
    const container = document.getElementById('recentApplications');
    if (!container) return;

    if (!apps || apps.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <h3>No applications yet</h3>
          <p>Start tracking your job applications to see them here.</p>
          <a href="add-application.html" class="btn btn-primary">Add Application</a>
        </div>`;
      return;
    }

    container.innerHTML = apps.map(app => `
      <a href="application-details.html?id=${app.id}" class="recent-item">
        <div class="item-avatar">${app.company.charAt(0)}</div>
        <div class="item-info">
          <div class="item-title">${escapeHTML(app.company)}</div>
          <div class="item-subtitle">${escapeHTML(app.jobTitle)} · ${escapeHTML(app.location)}</div>
        </div>
        <div class="item-meta">
          <div class="item-date">${formatDate(app.applicationDate)}</div>
          <span class="badge badge-${app.status}">${capitalizeStatus(app.status)}</span>
        </div>
      </a>
    `).join('');
  }

  function renderUpcomingInterviews(interviews) {
    const container = document.getElementById('upcomingInterviews');
    if (!container) return;

    if (!interviews || interviews.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 2rem 1rem;">
          <div class="empty-icon">📅</div>
          <h3 style="font-size: 1rem;">No upcoming interviews</h3>
          <p style="font-size: 0.8125rem;">Your interview schedule is clear.</p>
        </div>`;
      return;
    }

    container.innerHTML = interviews.map(iv => `
      <div class="upcoming-item interview">
        <div class="upcoming-header">
          <div class="upcoming-title">${escapeHTML(iv.company)} — ${escapeHTML(iv.jobTitle)}</div>
          <span class="badge badge-interview">${escapeHTML(iv.round)}</span>
        </div>
        <div class="upcoming-details">
          <span>📅 ${formatDate(iv.date)}</span>
          <span>🕐 ${iv.time}</span>
          <span>📋 ${escapeHTML(iv.type)}</span>
        </div>
      </div>
    `).join('');
  }

  function renderReminders(reminders) {
    const container = document.getElementById('upcomingReminders');
    if (!container) return;

    if (!reminders || reminders.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 2rem 1rem;">
          <div class="empty-icon">🔔</div>
          <h3 style="font-size: 1rem;">No pending follow-ups</h3>
          <p style="font-size: 0.8125rem;">You're all caught up!</p>
        </div>`;
      return;
    }

    container.innerHTML = reminders.map(r => `
      <div class="upcoming-item followup">
        <div class="upcoming-header">
          <div class="upcoming-title">${escapeHTML(r.title)}</div>
          <span class="badge badge-${r.status === 'overdue' ? 'rejected' : 'review'}">${capitalizeStatus(r.status)}</span>
        </div>
        <div class="upcoming-details">
          <span>📅 ${formatDate(r.date)}</span>
          <span>🏢 ${escapeHTML(r.company)}</span>
        </div>
      </div>
    `).join('');
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Dashboard.init);
