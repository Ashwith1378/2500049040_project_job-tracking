/**
 * Interviews Module — CRUD for interview management
 */

const Interviews = (() => {
  let currentTab = 'upcoming';

  async function init() {
    if (!API.isAuthenticated()) {
      window.location.href = 'login.html';
      return;
    }
    setupSidebar();
    setupUserInfo();
    setupTabs();
    await loadInterviews();
  }

  function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTab = btn.dataset.tab;
        loadInterviews();
      });
    });

    const addBtn = document.getElementById('addInterviewBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => openInterviewModal());
    }
  }

  async function loadInterviews() {
    const container = document.getElementById('interviewsContainer');
    if (!container) return;

    try {
      const interviews = await API.interviews.getAll();
      const today = new Date().toISOString().split('T')[0];
      let filtered;

      if (currentTab === 'upcoming') {
        filtered = interviews.filter(i => i.date >= today && i.status !== 'completed');
      } else if (currentTab === 'past') {
        filtered = interviews.filter(i => i.date < today || i.status === 'completed');
      } else {
        filtered = interviews;
      }

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">📅</div>
            <h3>No ${currentTab} interviews</h3>
            <p>${currentTab === 'upcoming' ? 'Schedule an interview to see it here.' : 'No past interviews found.'}</p>
          </div>`;
        return;
      }

      container.innerHTML = `
        <div class="interview-grid">
          ${filtered.map(iv => `
            <div class="interview-card">
              <div class="ic-header">
                <div class="ic-company">
                  <div class="ic-avatar">${iv.company.charAt(0)}</div>
                  <div class="ic-info">
                    <h4>${escapeHTML(iv.company)}</h4>
                    <p>${escapeHTML(iv.jobTitle)}</p>
                  </div>
                </div>
                <span class="badge badge-interview">${escapeHTML(iv.round)}</span>
              </div>
              <div class="ic-details">
                <div class="ic-detail">
                  <span class="ic-detail-icon">📅</span>
                  <span>${formatDate(iv.date)}</span>
                </div>
                <div class="ic-detail">
                  <span class="ic-detail-icon">🕐</span>
                  <span>${iv.time || 'TBD'}</span>
                </div>
                <div class="ic-detail">
                  <span class="ic-detail-icon">📋</span>
                  <span>${escapeHTML(iv.type)} Interview</span>
                </div>
                ${iv.meetingLink ? `
                  <div class="ic-detail">
                    <span class="ic-detail-icon">🔗</span>
                    <a href="${escapeHTML(iv.meetingLink)}" target="_blank" rel="noopener">Join Meeting</a>
                  </div>` : ''}
                ${iv.notes ? `
                  <div class="ic-detail">
                    <span class="ic-detail-icon">📝</span>
                    <span>${escapeHTML(iv.notes)}</span>
                  </div>` : ''}
              </div>
              <div class="ic-actions">
                <button class="btn btn-sm btn-ghost" onclick="Interviews.editInterview('${iv.id}')">✏️ Edit</button>
                <button class="btn btn-sm btn-ghost text-danger" onclick="Interviews.confirmDelete('${iv.id}', '${escapeHTML(iv.company)}')">🗑️ Delete</button>
              </div>
            </div>
          `).join('')}
        </div>`;
    } catch (err) {
      console.error('Failed to load interviews:', err);
      showToast('error', 'Error', 'Failed to load interviews.');
    }
  }

  function openInterviewModal(interview = null) {
    const isEdit = !!interview;
    const title = isEdit ? 'Edit Interview' : 'Add Interview';

    const modalHTML = `
      <div class="modal-backdrop active" id="interviewModalBackdrop" onclick="Interviews.closeModal()"></div>
      <div class="modal active" id="interviewModal">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="btn btn-icon btn-ghost" onclick="Interviews.closeModal()">✕</button>
        </div>
        <div class="modal-body">
          <form id="interviewForm">
            <div class="form-group">
              <label class="form-label" for="ivCompany">Company <span class="required">*</span></label>
              <input type="text" class="form-control" id="ivCompany" name="company" value="${isEdit ? escapeHTML(interview.company) : ''}" placeholder="Company name">
              <span class="form-error"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="ivJobTitle">Job Title <span class="required">*</span></label>
              <input type="text" class="form-control" id="ivJobTitle" name="jobTitle" value="${isEdit ? escapeHTML(interview.jobTitle) : ''}" placeholder="Job title">
              <span class="form-error"></span>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="ivDate">Date <span class="required">*</span></label>
                <input type="date" class="form-control" id="ivDate" name="date" value="${isEdit ? interview.date : ''}">
                <span class="form-error"></span>
              </div>
              <div class="form-group">
                <label class="form-label" for="ivTime">Time</label>
                <input type="time" class="form-control" id="ivTime" name="time" value="${isEdit ? interview.time : ''}">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="ivType">Interview Type</label>
                <select class="form-control form-select" id="ivType" name="type">
                  <option value="Technical" ${isEdit && interview.type === 'Technical' ? 'selected' : ''}>Technical</option>
                  <option value="Behavioral" ${isEdit && interview.type === 'Behavioral' ? 'selected' : ''}>Behavioral</option>
                  <option value="On-site" ${isEdit && interview.type === 'On-site' ? 'selected' : ''}>On-site</option>
                  <option value="Video" ${isEdit && interview.type === 'Video' ? 'selected' : ''}>Video</option>
                  <option value="Phone" ${isEdit && interview.type === 'Phone' ? 'selected' : ''}>Phone Screen</option>
                  <option value="Take-home" ${isEdit && interview.type === 'Take-home' ? 'selected' : ''}>Take-home</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="ivRound">Round</label>
                <select class="form-control form-select" id="ivRound" name="round">
                  <option value="Phone Screen" ${isEdit && interview.round === 'Phone Screen' ? 'selected' : ''}>Phone Screen</option>
                  <option value="Round 1" ${isEdit && interview.round === 'Round 1' ? 'selected' : ''}>Round 1</option>
                  <option value="Round 2" ${isEdit && interview.round === 'Round 2' ? 'selected' : ''}>Round 2</option>
                  <option value="Round 3" ${isEdit && interview.round === 'Round 3' ? 'selected' : ''}>Round 3</option>
                  <option value="Final Round" ${isEdit && interview.round === 'Final Round' ? 'selected' : ''}>Final Round</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="ivMeetingLink">Meeting Link</label>
              <input type="url" class="form-control" id="ivMeetingLink" name="meetingLink" value="${isEdit ? escapeHTML(interview.meetingLink || '') : ''}" placeholder="https://...">
            </div>
            <div class="form-group">
              <label class="form-label" for="ivNotes">Notes</label>
              <textarea class="form-control" id="ivNotes" name="notes" rows="3" placeholder="Preparation notes, topics to review...">${isEdit ? escapeHTML(interview.notes || '') : ''}</textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="Interviews.closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="Interviews.saveInterview('${isEdit ? interview.id : ''}')">
            ${isEdit ? 'Update' : 'Add'} Interview
          </button>
        </div>
      </div>`;

    // Remove existing
    const existing = document.getElementById('interviewModal');
    if (existing) existing.remove();
    const existingBackdrop = document.getElementById('interviewModalBackdrop');
    if (existingBackdrop) existingBackdrop.remove();

    document.body.insertAdjacentHTML('beforeend', modalHTML);
  }

  function closeModal() {
    const modal = document.getElementById('interviewModal');
    const backdrop = document.getElementById('interviewModalBackdrop');
    if (modal) modal.remove();
    if (backdrop) backdrop.remove();
  }

  async function saveInterview(id) {
    const form = document.getElementById('interviewForm');
    const data = {
      company: form.company.value.trim(),
      jobTitle: form.jobTitle.value.trim(),
      date: form.date.value,
      time: form.time.value,
      type: form.type.value,
      round: form.round.value,
      meetingLink: form.meetingLink.value.trim(),
      notes: form.notes.value.trim(),
      status: 'upcoming',
    };

    const { isValid, errors } = Validator.validate(data, [
      { field: 'company', rules: ['required'], label: 'Company' },
      { field: 'jobTitle', rules: ['required'], label: 'Job Title' },
      { field: 'date', rules: ['required'], label: 'Date' },
    ]);

    if (!isValid) {
      Validator.showErrors(form, errors);
      return;
    }

    try {
      if (id) {
        await API.interviews.update(id, data);
        showToast('success', 'Updated', 'Interview updated successfully.');
      } else {
        await API.interviews.create(data);
        showToast('success', 'Added', 'Interview added successfully.');
      }
      closeModal();
      loadInterviews();
    } catch (err) {
      showToast('error', 'Error', err.message);
    }
  }

  async function editInterview(id) {
    try {
      const interviews = await API.interviews.getAll();
      const interview = interviews.find(i => i.id === id);
      if (interview) {
        openInterviewModal(interview);
      }
    } catch (err) {
      showToast('error', 'Error', 'Could not load interview data.');
    }
  }

  function confirmDelete(id, company) {
    showConfirmDialog(
      `Delete interview for ${company}?`,
      'This action cannot be undone.',
      async () => {
        try {
          await API.interviews.delete(id);
          showToast('success', 'Deleted', 'Interview deleted successfully.');
          loadInterviews();
        } catch (err) {
          showToast('error', 'Error', err.message);
        }
      }
    );
  }

  return { init, editInterview, confirmDelete, closeModal, saveInterview };
})();

document.addEventListener('DOMContentLoaded', Interviews.init);
