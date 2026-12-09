/**
 * API Utility Module
 * Centralized API communication layer for the Job Application Tracker.
 * All API calls flow through this module so switching from mock data
 * to a real Node.js backend only requires updating the BASE_URL and
 * removing the mock interceptors.
 */

const API = (() => {
  // Change this to your backend URL when ready (defaults to http://localhost:5000/api)
  const BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:'
    ? 'http://localhost:5000/api'
    : '/api';
  const TOKEN_KEY = 'jat_auth_token';
  const USER_KEY = 'jat_user';

  // ---- Token management ----

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  function removeToken() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function getUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function isAuthenticated() {
    return !!getToken();
  }

  // ---- Core fetch wrapper ----

  async function request(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const token = getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle 401 — redirect to login
      if (response.status === 401) {
        removeToken();
        window.location.href = 'login.html';
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new APIError(data.message || 'Request failed', response.status, data);
      }

      return data;
    } catch (error) {
      if (error instanceof APIError) throw error;
      // Network error or server down — fall through to mock data
      console.warn(`API request failed for ${endpoint}:`, error.message);
      throw new APIError('Network error. Please check your connection.', 0);
    }
  }

  // ---- HTTP method helpers ----

  function get(endpoint) {
    return request(endpoint, { method: 'GET' });
  }

  function post(endpoint, body) {
    return request(endpoint, { method: 'POST', body: JSON.stringify(body) });
  }

  function put(endpoint, body) {
    return request(endpoint, { method: 'PUT', body: JSON.stringify(body) });
  }

  function patch(endpoint, body) {
    return request(endpoint, { method: 'PATCH', body: JSON.stringify(body) });
  }

  function del(endpoint) {
    return request(endpoint, { method: 'DELETE' });
  }

  // ---- Custom Error ----

  class APIError extends Error {
    constructor(message, status, data = null) {
      super(message);
      this.name = 'APIError';
      this.status = status;
      this.data = data;
    }
  }

  // ---- Auth endpoints ----

  const auth = {
    async login(email, password) {
      try {
        const res = await post('/auth/login', { email, password });
        if (res && res.data) {
          setToken(res.data.token);
          setUser(res.data.user);
          return res.data;
        }
      } catch (err) {
        if (err.status === 400 || err.status === 401) throw err;
      }
      return MockAPI.login(email, password);
    },
    async register(name, email, password) {
      try {
        const res = await post('/auth/register', { name, email, password });
        if (res && res.data) {
          setToken(res.data.token);
          setUser(res.data.user);
          return res.data;
        }
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.register(name, email, password);
    },
    logout() {
      try { post('/auth/logout', {}); } catch (_) {}
      removeToken();
      window.location.href = 'login.html';
    },
  };

  // ---- Application endpoints ----

  const applications = {
    async getAll(params = {}) {
      try {
        const query = new URLSearchParams(params).toString();
        const res = await get(`/applications?${query}`);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status !== 0) console.warn('Backend unavailable, using local data:', err.message);
      }
      return MockAPI.getApplications(params);
    },
    async getById(id) {
      try {
        const res = await get(`/applications/${id}`);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 404) return null;
      }
      return MockAPI.getApplicationById(id);
    },
    async create(data) {
      try {
        const res = await post('/applications', data);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.createApplication(data);
    },
    async update(id, data) {
      try {
        const res = await put(`/applications/${id}`, data);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.updateApplication(id, data);
    },
    async updateStatus(id, status) {
      try {
        const res = await patch(`/applications/${id}/status`, { status });
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.updateApplicationStatus(id, status);
    },
    async delete(id) {
      try {
        const res = await del(`/applications/${id}`);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 404) throw err;
      }
      return MockAPI.deleteApplication(id);
    },
  };

  // ---- Interview endpoints ----

  const interviews = {
    async getAll() {
      try {
        const res = await get('/interviews');
        if (res && res.data) return res.data;
      } catch (_) {}
      return MockAPI.getInterviews();
    },
    async create(data) {
      try {
        const res = await post('/interviews', data);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.createInterview(data);
    },
    async update(id, data) {
      try {
        const res = await put(`/interviews/${id}`, data);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.updateInterview(id, data);
    },
    async delete(id) {
      try {
        const res = await del(`/interviews/${id}`);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 404) throw err;
      }
      return MockAPI.deleteInterview(id);
    },
  };

  // ---- Reminder endpoints ----

  const reminders = {
    async getAll() {
      try {
        const res = await get('/reminders');
        if (res && res.data) return res.data;
      } catch (_) {}
      return MockAPI.getReminders();
    },
    async create(data) {
      try {
        const res = await post('/reminders', data);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.createReminder(data);
    },
    async update(id, data) {
      try {
        const res = await put(`/reminders/${id}`, data);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 400) throw err;
      }
      return MockAPI.updateReminder(id, data);
    },
    async markComplete(id) {
      try {
        const res = await patch(`/reminders/${id}/complete`, {});
        if (res && res.data) return res.data;
      } catch (_) {}
      return MockAPI.markReminderComplete(id);
    },
    async delete(id) {
      try {
        const res = await del(`/reminders/${id}`);
        if (res && res.data) return res.data;
      } catch (err) {
        if (err.status === 404) throw err;
      }
      return MockAPI.deleteReminder(id);
    },
  };

  // ---- Dashboard / Analytics ----

  const dashboard = {
    async getStats() {
      try {
        const res = await get('/dashboard/stats');
        if (res && res.data) return res.data;
      } catch (_) {}
      return MockAPI.getDashboardStats();
    },
  };

  const analytics = {
    async getData() {
      try {
        const res = await get('/dashboard/analytics');
        if (res && res.data) return res.data;
      } catch (_) {}
      return MockAPI.getAnalyticsData();
    },
  };

  return {
    auth,
    applications,
    interviews,
    reminders,
    dashboard,
    analytics,
    getToken,
    setToken,
    removeToken,
    getUser,
    setUser,
    isAuthenticated,
    APIError,
  };
})();


/* ============================================================
   MOCK API — temporary data store (localStorage-backed)
   Replace each method body with a real fetch() call when the
   Node.js + MongoDB backend is ready.
   ============================================================ */

const MockAPI = (() => {
  const STORE_KEY = 'jat_mock_db';

  function getDB() {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
    const db = createSeedData();
    saveDB(db);
    return db;
  }

  function saveDB(db) {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  // --- Seed Data ---
  function createSeedData() {
    const now = new Date();
    const apps = [
      {
        id: uid(), company: 'Google', jobTitle: 'Senior Frontend Engineer', jobUrl: 'https://careers.google.com/jobs/1234',
        location: 'Mountain View, CA', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$180,000 - $250,000',
        applicationDate: '2026-09-15', status: 'interview', recruiterName: 'Sarah Chen', recruiterEmail: 'sarah.chen@google.com',
        notes: 'Technical phone screen scheduled. Reviewed team structure and product.', followUpDate: '2026-10-05',
        interviewDate: '2026-10-08', source: 'Company Website', createdAt: '2026-09-15T10:00:00Z',
      },
      {
        id: uid(), company: 'Microsoft', jobTitle: 'Full Stack Developer', jobUrl: 'https://careers.microsoft.com/jobs/5678',
        location: 'Redmond, WA', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$160,000 - $220,000',
        applicationDate: '2026-09-18', status: 'applied', recruiterName: 'James Wilson', recruiterEmail: 'jwilson@microsoft.com',
        notes: 'Applied through referral from college alumni network.', followUpDate: '2026-10-02',
        interviewDate: '', source: 'Referral', createdAt: '2026-09-18T14:30:00Z',
      },
      {
        id: uid(), company: 'Stripe', jobTitle: 'Software Engineer', jobUrl: 'https://stripe.com/jobs/9012',
        location: 'San Francisco, CA', workMode: 'Remote', employmentType: 'Full-time', salary: '$170,000 - $230,000',
        applicationDate: '2026-09-20', status: 'review', recruiterName: 'Emily Roberts', recruiterEmail: 'eroberts@stripe.com',
        notes: 'Passed initial screening. Awaiting coding challenge link.', followUpDate: '2026-10-03',
        interviewDate: '', source: 'LinkedIn', createdAt: '2026-09-20T09:15:00Z',
      },
      {
        id: uid(), company: 'Netflix', jobTitle: 'UI Engineer', jobUrl: 'https://jobs.netflix.com/3456',
        location: 'Los Gatos, CA', workMode: 'On-site', employmentType: 'Full-time', salary: '$200,000 - $300,000',
        applicationDate: '2026-09-10', status: 'offer', recruiterName: 'Michael Park', recruiterEmail: 'mpark@netflix.com',
        notes: 'Received verbal offer! Negotiating compensation package.', followUpDate: '',
        interviewDate: '2026-09-25', source: 'Company Website', createdAt: '2026-09-10T11:00:00Z',
      },
      {
        id: uid(), company: 'Amazon', jobTitle: 'Frontend Developer', jobUrl: 'https://amazon.jobs/7890',
        location: 'Seattle, WA', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$150,000 - $210,000',
        applicationDate: '2026-09-05', status: 'rejected', recruiterName: 'Lisa Thompson', recruiterEmail: 'lthompson@amazon.com',
        notes: 'Position filled by internal candidate.', followUpDate: '',
        interviewDate: '2026-09-20', source: 'LinkedIn', createdAt: '2026-09-05T08:45:00Z',
      },
      {
        id: uid(), company: 'Shopify', jobTitle: 'React Developer', jobUrl: 'https://shopify.com/careers/2345',
        location: 'Ottawa, Canada', workMode: 'Remote', employmentType: 'Full-time', salary: '$140,000 - $190,000',
        applicationDate: '2026-09-22', status: 'applied', recruiterName: '', recruiterEmail: '',
        notes: 'Applied through company career page.', followUpDate: '2026-10-06',
        interviewDate: '', source: 'Indeed', createdAt: '2026-09-22T16:00:00Z',
      },
      {
        id: uid(), company: 'Meta', jobTitle: 'Product Engineer', jobUrl: 'https://metacareers.com/6789',
        location: 'Menlo Park, CA', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$185,000 - $260,000',
        applicationDate: '2026-09-12', status: 'interview', recruiterName: 'David Kim', recruiterEmail: 'dkim@meta.com',
        notes: 'Onsite interview round 2 scheduled. System design + behavioral.', followUpDate: '',
        interviewDate: '2026-10-10', source: 'Referral', createdAt: '2026-09-12T13:00:00Z',
      },
      {
        id: uid(), company: 'Airbnb', jobTitle: 'JavaScript Engineer', jobUrl: 'https://careers.airbnb.com/1122',
        location: 'San Francisco, CA', workMode: 'Remote', employmentType: 'Full-time', salary: '$165,000 - $225,000',
        applicationDate: '2026-09-25', status: 'saved', recruiterName: '', recruiterEmail: '',
        notes: 'Interesting role. Need to tailor resume before applying.', followUpDate: '',
        interviewDate: '', source: 'Glassdoor', createdAt: '2026-09-25T10:30:00Z',
      },
      {
        id: uid(), company: 'Vercel', jobTitle: 'Platform Engineer', jobUrl: 'https://vercel.com/careers/3344',
        location: 'Remote', workMode: 'Remote', employmentType: 'Full-time', salary: '$155,000 - $200,000',
        applicationDate: '2026-09-28', status: 'applied', recruiterName: 'Anna Lee', recruiterEmail: 'anna@vercel.com',
        notes: 'Applied with portfolio and open source contributions.', followUpDate: '2026-10-12',
        interviewDate: '', source: 'Twitter', createdAt: '2026-09-28T15:45:00Z',
      },
      {
        id: uid(), company: 'Figma', jobTitle: 'Web Developer', jobUrl: 'https://figma.com/careers/5566',
        location: 'San Francisco, CA', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$150,000 - $200,000',
        applicationDate: '2026-09-08', status: 'rejected', recruiterName: 'Chris Anderson', recruiterEmail: 'canderson@figma.com',
        notes: 'Did not pass technical assessment. Need to improve system design skills.', followUpDate: '',
        interviewDate: '2026-09-18', source: 'Company Website', createdAt: '2026-09-08T12:00:00Z',
      },
      {
        id: uid(), company: 'Notion', jobTitle: 'Frontend Engineer', jobUrl: 'https://notion.so/careers/7788',
        location: 'New York, NY', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$160,000 - $215,000',
        applicationDate: '2026-09-30', status: 'applied', recruiterName: '', recruiterEmail: '',
        notes: 'Just submitted application. Great culture fit.', followUpDate: '2026-10-14',
        interviewDate: '', source: 'AngelList', createdAt: '2026-09-30T09:00:00Z',
      },
      {
        id: uid(), company: 'Datadog', jobTitle: 'Software Engineer II', jobUrl: 'https://datadog.com/careers/9900',
        location: 'Boston, MA', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$145,000 - $195,000',
        applicationDate: '2026-09-14', status: 'review', recruiterName: 'Rachel Green', recruiterEmail: 'rgreen@datadog.com',
        notes: 'Recruiter reviewed resume. Scheduling technical screen.', followUpDate: '2026-10-04',
        interviewDate: '', source: 'LinkedIn', createdAt: '2026-09-14T11:30:00Z',
      },
    ];

    const interviewsList = [
      {
        id: uid(), applicationId: apps[0].id, company: 'Google', jobTitle: 'Senior Frontend Engineer',
        date: '2026-10-08', time: '10:00', type: 'Technical', round: 'Phone Screen',
        meetingLink: 'https://meet.google.com/abc-defg-hij', notes: 'Focus on JavaScript fundamentals and React patterns. Prepare system design overview.',
        status: 'upcoming',
      },
      {
        id: uid(), applicationId: apps[6].id, company: 'Meta', jobTitle: 'Product Engineer',
        date: '2026-10-10', time: '14:00', type: 'On-site', round: 'Final Round',
        meetingLink: 'https://fb.workplace.com/meeting/xyz', notes: 'System design + behavioral. Prepare STAR method examples.',
        status: 'upcoming',
      },
      {
        id: uid(), applicationId: apps[3].id, company: 'Netflix', jobTitle: 'UI Engineer',
        date: '2026-09-25', time: '11:00', type: 'Video', round: 'Final Round',
        meetingLink: 'https://zoom.us/j/123456', notes: 'Culture fit discussion with VP of Engineering.',
        status: 'completed',
      },
    ];

    const remindersList = [
      {
        id: uid(), applicationId: apps[1].id, company: 'Microsoft', jobTitle: 'Full Stack Developer',
        title: 'Follow up on application', date: '2026-10-02', notes: 'Send follow-up email to recruiter James Wilson.',
        status: 'upcoming',
      },
      {
        id: uid(), applicationId: apps[2].id, company: 'Stripe', jobTitle: 'Software Engineer',
        title: 'Check coding challenge', date: '2026-10-03', notes: 'Expected to receive coding challenge link by this date.',
        status: 'upcoming',
      },
      {
        id: uid(), applicationId: apps[0].id, company: 'Google', jobTitle: 'Senior Frontend Engineer',
        title: 'Prepare for phone screen', date: '2026-10-05', notes: 'Review data structures and algorithms. Practice whiteboard coding.',
        status: 'upcoming',
      },
      {
        id: uid(), applicationId: apps[5].id, company: 'Shopify', jobTitle: 'React Developer',
        title: 'Follow up on application', date: '2026-09-28', notes: 'No response yet. Send polite follow-up.',
        status: 'overdue',
      },
      {
        id: uid(), applicationId: apps[4].id, company: 'Amazon', jobTitle: 'Frontend Developer',
        title: 'Request feedback', date: '2026-09-22', notes: 'Asked for interview feedback. Received generic rejection template.',
        status: 'completed',
      },
    ];

    return {
      users: [{ id: uid(), name: 'Alex Johnson', email: 'alex@example.com', password: 'password123' }],
      applications: apps,
      interviews: interviewsList,
      reminders: remindersList,
    };
  }

  // --- Auth ---
  function login(email, password) {
    const db = getDB();
    const user = db.users.find(u => u.email === email && u.password === password);
    if (!user) throw new API.APIError('Invalid email or password', 401);
    const token = 'mock_token_' + uid();
    API.setToken(token);
    API.setUser({ id: user.id, name: user.name, email: user.email });
    return { token, user: { id: user.id, name: user.name, email: user.email } };
  }

  function register(name, email, password) {
    const db = getDB();
    if (db.users.find(u => u.email === email)) {
      throw new API.APIError('Email already registered', 409);
    }
    const user = { id: uid(), name, email, password };
    db.users.push(user);
    saveDB(db);
    const token = 'mock_token_' + uid();
    API.setToken(token);
    API.setUser({ id: user.id, name: user.name, email: user.email });
    return { token, user: { id: user.id, name: user.name, email: user.email } };
  }

  // --- Applications ---
  function getApplications(params = {}) {
    const db = getDB();
    let apps = [...db.applications];
    if (params.search) {
      const s = params.search.toLowerCase();
      apps = apps.filter(a => a.company.toLowerCase().includes(s) || a.jobTitle.toLowerCase().includes(s) || a.location.toLowerCase().includes(s));
    }
    if (params.status && params.status !== 'all') {
      apps = apps.filter(a => a.status === params.status);
    }
    if (params.sort) {
      const [field, dir] = params.sort.split(':');
      apps.sort((a, b) => {
        let va = a[field] || '';
        let vb = b[field] || '';
        if (field === 'applicationDate' || field === 'createdAt') {
          va = new Date(va).getTime();
          vb = new Date(vb).getTime();
        } else {
          va = va.toString().toLowerCase();
          vb = vb.toString().toLowerCase();
        }
        return dir === 'desc' ? (va > vb ? -1 : 1) : (va < vb ? -1 : 1);
      });
    } else {
      apps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 10;
    const total = apps.length;
    const pages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const paginated = apps.slice(start, start + limit);
    return { applications: paginated, total, page, pages, limit };
  }

  function getApplicationById(id) {
    const db = getDB();
    const app = db.applications.find(a => a.id === id);
    if (!app) throw new API.APIError('Application not found', 404);
    return app;
  }

  function createApplication(data) {
    const db = getDB();
    const app = { ...data, id: uid(), createdAt: new Date().toISOString() };
    db.applications.unshift(app);
    saveDB(db);
    return app;
  }

  function updateApplication(id, data) {
    const db = getDB();
    const idx = db.applications.findIndex(a => a.id === id);
    if (idx === -1) throw new API.APIError('Application not found', 404);
    db.applications[idx] = { ...db.applications[idx], ...data };
    saveDB(db);
    return db.applications[idx];
  }

  function updateApplicationStatus(id, status) {
    return updateApplication(id, { status });
  }

  function deleteApplication(id) {
    const db = getDB();
    db.applications = db.applications.filter(a => a.id !== id);
    db.interviews = db.interviews.filter(i => i.applicationId !== id);
    db.reminders = db.reminders.filter(r => r.applicationId !== id);
    saveDB(db);
    return { success: true };
  }

  // --- Interviews ---
  function getInterviews() {
    const db = getDB();
    return db.interviews.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  function createInterview(data) {
    const db = getDB();
    const interview = { ...data, id: uid() };
    db.interviews.push(interview);
    saveDB(db);
    return interview;
  }

  function updateInterview(id, data) {
    const db = getDB();
    const idx = db.interviews.findIndex(i => i.id === id);
    if (idx === -1) throw new API.APIError('Interview not found', 404);
    db.interviews[idx] = { ...db.interviews[idx], ...data };
    saveDB(db);
    return db.interviews[idx];
  }

  function deleteInterview(id) {
    const db = getDB();
    db.interviews = db.interviews.filter(i => i.id !== id);
    saveDB(db);
    return { success: true };
  }

  // --- Reminders ---
  function getReminders() {
    const db = getDB();
    return db.reminders.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  function createReminder(data) {
    const db = getDB();
    const reminder = { ...data, id: uid() };
    db.reminders.push(reminder);
    saveDB(db);
    return reminder;
  }

  function updateReminder(id, data) {
    const db = getDB();
    const idx = db.reminders.findIndex(r => r.id === id);
    if (idx === -1) throw new API.APIError('Reminder not found', 404);
    db.reminders[idx] = { ...db.reminders[idx], ...data };
    saveDB(db);
    return db.reminders[idx];
  }

  function markReminderComplete(id) {
    return updateReminder(id, { status: 'completed' });
  }

  function deleteReminder(id) {
    const db = getDB();
    db.reminders = db.reminders.filter(r => r.id !== id);
    saveDB(db);
    return { success: true };
  }

  // --- Dashboard ---
  function getDashboardStats() {
    const db = getDB();
    const apps = db.applications;
    const today = new Date().toISOString().split('T')[0];
    return {
      total: apps.length,
      applied: apps.filter(a => a.status === 'applied').length,
      review: apps.filter(a => a.status === 'review').length,
      interview: apps.filter(a => a.status === 'interview').length,
      offer: apps.filter(a => a.status === 'offer').length,
      rejected: apps.filter(a => a.status === 'rejected').length,
      saved: apps.filter(a => a.status === 'saved').length,
      upcomingInterviews: db.interviews.filter(i => i.date >= today && i.status !== 'completed').length,
      pendingFollowups: db.reminders.filter(r => r.status === 'upcoming' || r.status === 'overdue').length,
      recentApplications: apps.slice(0, 5),
      upcomingInterviewsList: db.interviews.filter(i => i.date >= today && i.status !== 'completed').slice(0, 3),
      upcomingReminders: db.reminders.filter(r => r.status !== 'completed').slice(0, 3),
    };
  }

  // --- Analytics ---
  function getAnalyticsData() {
    const db = getDB();
    const apps = db.applications;
    const total = apps.length;
    const byStatus = {
      applied: apps.filter(a => a.status === 'applied').length,
      review: apps.filter(a => a.status === 'review').length,
      interview: apps.filter(a => a.status === 'interview').length,
      offer: apps.filter(a => a.status === 'offer').length,
      rejected: apps.filter(a => a.status === 'rejected').length,
      saved: apps.filter(a => a.status === 'saved').length,
    };
    const interviewsReceived = apps.filter(a => ['interview', 'offer', 'rejected'].includes(a.status) && a.interviewDate).length;
    const offers = byStatus.offer;
    const rejections = byStatus.rejected;
    const appToInterview = total > 0 ? ((interviewsReceived / total) * 100).toFixed(1) : 0;
    const interviewToOffer = interviewsReceived > 0 ? ((offers / interviewsReceived) * 100).toFixed(1) : 0;

    // Applications by month
    const byMonth = {};
    apps.forEach(a => {
      const d = new Date(a.applicationDate);
      const key = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      byMonth[key] = (byMonth[key] || 0) + 1;
    });

    return {
      total, byStatus, interviewsReceived, offers, rejections,
      appToInterview: parseFloat(appToInterview),
      interviewToOffer: parseFloat(interviewToOffer),
      byMonth,
    };
  }

  return {
    login, register,
    getApplications, getApplicationById, createApplication, updateApplication, updateApplicationStatus, deleteApplication,
    getInterviews, createInterview, updateInterview, deleteInterview,
    getReminders, createReminder, updateReminder, markReminderComplete, deleteReminder,
    getDashboardStats, getAnalyticsData,
  };
})();
