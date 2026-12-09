/**
 * Reminders Module — Follow-up management with CRUD
 */

const Reminders = (() => {
  let currentTab = 'upcoming';

  async function init() {
    if (!API.isAuthenticated()) {
      window.location.href = 'login.html';
      return;
    }
    setupSidebar();
    setupUserInfo();
    setupTabs();
    await loadReminders();
  }

  function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTab = btn.dataset.tab;
        loadReminders();
      });
    });

    const addBtn = document.getElementById('addReminderBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => openReminderModal());
    }
  }

  async function loadReminders() {
    const container = document.getElementById('remindersContainer');
    if (!container) return;

    try {
      const reminders = await API.reminders.getAll();
      const today = new Date().toISOString().split('T')[0];

      // Auto-mark overdue
      reminders.forEach(r => {
        if (r.status === 'upcoming' && r.date < today) {
          r.status = 'overdue';
        }
      });

      let filtered;
      if (currentTab === 'upcoming') {
        filtered = reminders.filter(r => r.status === 'upcoming');
      } else if (currentTab === 'overdue') {
        filtered = reminders.filter(r => r.status === 'overdue');
      } else if (currentTab === 'completed') {
        filtered = reminders.filter(r => r.status === 'completed');
      } else {
        filtered = reminders;
      }

      // Update tab counts
      updateTabCounts(reminders);

      if (filtered.length === 0) {
        const emptyMessages = {
          upcoming: 'No upcoming follow-ups scheduled.',
          overdue: 'No overdue follow-ups. Great job!',
          completed: 'No completed follow-ups yet.',
          all: 'No reminders found.',
        };
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">🔔</div>
            <h3>All clear!</h3>
            <p>${emptyMessages[currentTab]}</p>
          </div>`;
        return;
      }

      container.innerHTML = `
        <div class="reminder-grid">
          ${filtered.map(r => `
            <div class="reminder-card ${r.status}">
              <div class="rc-header">
                <div class="rc-title">${escapeHTML(r.title)}</div>
                <span class="badge badge-${r.status === 'overdue' ? 'rejected' : r.status === 'completed' ? 'offer' : 'review'}">
                  ${capitalizeStatus(r.status)}
                </span>
              </div>
              <div class="rc-company">🏢 ${escapeHTML(r.company)} — ${escapeHTML(r.jobTitle)}</div>
              <div class="rc-date">📅 ${formatDate(r.date)}</div>
              ${r.notes ? `<p style="font-size:var(--fs-sm);color:var(--clr-text-muted);margin-bottom:var(--sp-3);">${escapeHTML(r.notes)}</p>` : ''}
              <div class="rc-actions">
                ${r.status !== 'completed' ? `
                  <button class="btn btn-sm btn-success" onclick="Reminders.markComplete('${r.id}')">✓ Complete</button>
                ` : ''}
                <button class="btn btn-sm btn-ghost" onclick="Reminders.editReminder('${r.id}')">✏️ Edit</button>
                <button class="btn btn-sm btn-ghost text-danger" onclick="Reminders.confirmDelete('${r.id}', '${escapeHTML(r.title)}')">🗑️</button>
              </div>
            </div>
          `).join('')}
        </div>`;
    } catch (err) {
      console.error('Failed to load reminders:', err);
      showToast('error', 'Error', 'Failed to load reminders.');
    }
  }

  function updateTabCounts(reminders) {
    const counts = {
      upcoming: reminders.filter(r => r.status === 'upcoming').length,
      overdue: reminders.filter(r => r.status === 'overdue').length,
      completed: reminders.filter(r => r.status === 'completed').length,
    };

    document.querySelectorAll('.tab-btn').forEach(btn => {
      const tab = btn.dataset.tab;
      const countEl = btn.querySelector('.tab-count');
      if (countEl && counts[tab] !== undefined) {
        countEl.textContent = counts[tab];
      }
    });
  }

  function openReminderModal(reminder = null) {
    const isEdit = !!reminder;
    const title = isEdit ? 'Edit Reminder' : 'Add Reminder';

    const modalHTML = `
      <div class="modal-backdrop active" id="reminderModalBackdrop" onclick="Reminders.closeModal()"></div>
      <div class="modal active" id="reminderModal">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="btn btn-icon btn-ghost" onclick="Reminders.closeModal()">✕</button>
        </div>
        <div class="modal-body">
          <form id="reminderForm">
            <div class="form-group">
              <label class="form-label" for="rmTitle">Title <span class="required">*</span></label>
              <input type="text" class="form-control" id="rmTitle" name="title" value="${isEdit ? escapeHTML(reminder.title) : ''}" placeholder="e.g., Follow up on application">
              <span class="form-error"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="rmCompany">Company <span class="required">*</span></label>
              <input type="text" class="form-control" id="rmCompany" name="company" value="${isEdit ? escapeHTML(reminder.company) : ''}" placeholder="Company name">
              <span class="form-error"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="rmJobTitle">Job Title</label>
              <input type="text" class="form-control" id="rmJobTitle" name="jobTitle" value="${isEdit ? escapeHTML(reminder.jobTitle || '') : ''}" placeholder="Job title">
            </div>
            <div class="form-group">
              <label class="form-label" for="rmDate">Date <span class="required">*</span></label>
              <input type="date" class="form-control" id="rmDate" name="date" value="${isEdit ? reminder.date : ''}">
              <span class="form-error"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="rmNotes">Notes</label>
              <textarea class="form-control" id="rmNotes" name="notes" rows="3" placeholder="Additional details...">${isEdit ? escapeHTML(reminder.notes || '') : ''}</textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="Reminders.closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="Reminders.saveReminder('${isEdit ? reminder.id : ''}')">
            ${isEdit ? 'Update' : 'Add'} Reminder
          </button>
        </div>
      </div>`;

    const existing = document.getElementById('reminderModal');
    if (existing) existing.remove();
    const existingBackdrop = document.getElementById('reminderModalBackdrop');
    if (existingBackdrop) existingBackdrop.remove();

    document.body.insertAdjacentHTML('beforeend', modalHTML);
  }

  function closeModal() {
    const modal = document.getElementById('reminderModal');
    const backdrop = document.getElementById('reminderModalBackdrop');
    if (modal) modal.remove();
    if (backdrop) backdrop.remove();
  }

  async function saveReminder(id) {
    const form = document.getElementById('reminderForm');
    const data = {
      title: form.title.value.trim(),
      company: form.company.value.trim(),
      jobTitle: form.jobTitle.value.trim(),
      date: form.date.value,
      notes: form.notes.value.trim(),
      status: 'upcoming',
    };

    const { isValid, errors } = Validator.validate(data, [
      { field: 'title', rules: ['required'], label: 'Title' },
      { field: 'company', rules: ['required'], label: 'Company' },
      { field: 'date', rules: ['required'], label: 'Date' },
    ]);

    if (!isValid) {
      Validator.showErrors(form, errors);
      return;
    }

    try {
      if (id) {
        await API.reminders.update(id, data);
        showToast('success', 'Updated', 'Reminder updated successfully.');
      } else {
        await API.reminders.create(data);
        showToast('success', 'Added', 'Reminder added successfully.');
      }
      closeModal();
      loadReminders();
    } catch (err) {
      showToast('error', 'Error', err.message);
    }
  }

  async function editReminder(id) {
    try {
      const reminders = await API.reminders.getAll();
      const reminder = reminders.find(r => r.id === id);
      if (reminder) {
        openReminderModal(reminder);
      }
    } catch (err) {
      showToast('error', 'Error', 'Could not load reminder data.');
    }
  }

  async function markComplete(id) {
    try {
      await API.reminders.markComplete(id);
      showToast('success', 'Completed', 'Reminder marked as completed.');
      loadReminders();
    } catch (err) {
      showToast('error', 'Error', err.message);
    }
  }

  function confirmDelete(id, title) {
    showConfirmDialog(
      `Delete reminder "${title}"?`,
      'This action cannot be undone.',
      async () => {
        try {
          await API.reminders.delete(id);
          showToast('success', 'Deleted', 'Reminder deleted successfully.');
          loadReminders();
        } catch (err) {
          showToast('error', 'Error', err.message);
        }
      }
    );
  }

  return { init, editReminder, markComplete, confirmDelete, closeModal, saveReminder };
})();

document.addEventListener('DOMContentLoaded', Reminders.init);
