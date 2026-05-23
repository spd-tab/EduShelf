import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  register: (data)  => api.post('/auth/register', data),
  login:    (data)  => api.post('/auth/login', data),
  logout:   ()      => api.post('/auth/logout'),
  me:       ()      => api.get('/auth/me'),
};

// ── Notes ─────────────────────────────────────────────
export const notesAPI = {
  browse:      (params) => api.get('/notes', { params }),
  detail:      (id)     => api.get(`/notes/${id}`),
  myUploads:   (params) => api.get('/notes/my', { params }),
  myStats:     ()       => api.get('/notes/stats'),
  download:    (id)     => api.get(`/notes/download/${id}`, { responseType: 'blob' }),
  upload:      (form)   => api.post('/notes/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// ── Admin ─────────────────────────────────────────────
export const adminAPI = {
  pending:    (params) => api.get('/admin/pending', { params }),
  approve:    (id)     => api.post(`/admin/approve/${id}`),
  reject:     (id)     => api.post(`/admin/reject/${id}`),
  bulkAction: (data)   => api.post('/admin/bulk-action', data),
  stats:      ()       => api.get('/admin/stats'),
  users:      (params) => api.get('/admin/users', { params }),
};

// ── Subjects ──────────────────────────────────────────
export const subjectsAPI = {
  list:   (params) => api.get('/subjects', { params }),
  tree:   ()       => api.get('/subjects', { params: { grouped: '1' } }),
  add:    (data)   => api.post('/subjects', data),
  remove: (id)     => api.delete(`/subjects/${id}`),
};

export default api;
