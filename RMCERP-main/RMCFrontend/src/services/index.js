import api from './api';

export const authService = {
  login: async (username, password) => {
    const response = await api.post('/users/login', { username, password });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('user');
  },
};

export const userService = {
  getAll: () => api.get('/users'),
  create: (user) => api.post('/users', user),
  update: (id, user) => api.put(`/users/${id}`, user),
  delete: (id) => api.delete(`/users/${id}`),
  getDoctors: () => api.get('/users/doctors'),
};

export const patientService = {
  register: (patient) => api.post('/patients/register', patient),
  searchRealtime: (query) => api.get('/patients/search-realtime', { params: { q: query } }),
  search: (query) => api.get('/visits/search', { params: { query } }),
};

export const visitService = {
  getAll: () => api.get('/visits'),
  getByPatient: (uhid) => api.get(`/visits/patient/${uhid}`),
  mark: (data) => api.post('/visits/mark', data),
};

export const archiveService = {
  search: (params) => api.get('/archives', { params }),
};

export const doctorService = {
  searchPatients: (query) => api.get('/doctor/patients/search', { params: { q: query } }),
  getTodayVisits: (doctorName) => api.get('/doctor/visits/today', { params: { doctorName } }),
  getPatientHistory: (uhid) => api.get(`/doctor/patient/history/${uhid}`),
  getPatientMedications: (uhid) => api.get(`/doctor/patient/medications/${uhid}`),
  getVisitMedications: (visitId) => api.get(`/doctor/visit/medications/${visitId}`),
  saveNotes: (visitId, notes) => api.post('/doctor/visit/notes', { visitId, notes }),
  completeVisit: (visitId) => api.post('/doctor/visit/complete', { visitId }),
  getNotes: (visitId) => api.get(`/doctor/visit/notes/${visitId}`),
  searchMedicines: (query) => api.get('/doctor/medicines/search', { params: { query } }),
  createPrescription: (prescription) => api.post('/doctor/prescription', prescription),
  getPatientPrescriptions: (uhid) => api.get(`/doctor/patient/prescriptions/${uhid}`),
  addRecommendation: (data) => api.post('/doctor/recommend', data),
  getRecommendations: (uhid) => api.get(`/lab/recommendations/${uhid}`),
  getLabResults: (uhid) => api.get(`/lab/results/${uhid}`),
  getLabTestDefinitions: () => api.get('/lab/tests'),
  getAdmittedPatients: () => api.get('/doctor/admitted-patients'),
  markDischarge: (data) => api.post('/doctor/patient/mark-discharge', data),
};

export const billingService = {
  getRecommendations: (uhid) => api.get(`/billing/recommendations/${uhid}`),
  createBill: (bill) => api.post('/billing/create', bill),
  getBill: (billingId) => api.get(`/billing/${billingId}`),
  getBillingSummary: (uhid) => api.get(`/billing/summary/${uhid}/pdf`, { responseType: 'blob' }),
};

export const medicineService = {
  getAll: () => api.get('/medicines'),
  search: (query) => api.get('/medicines/search', { params: { q: query } }),
  add: (medicine) => api.post('/medicines', medicine),
  update: (id, medicine) => api.put(`/medicines/${id}`, medicine),
  delete: (id) => api.delete(`/medicines/${id}`),
};

export const labService = {
  getPending: () => api.get('/lab/pending'),
  getInProgress: () => api.get('/lab/in-progress'),
  getCompleted: () => api.get('/lab/completed'),
  startTest: (id) => api.post(`/lab/start/${id}`),
  submitResult: (id, result, resultData, additionalFields) => 
    api.post('/lab/submit-result', { id, result, resultData, ...additionalFields }),
  generateReport: (id) => api.get(`/lab/report/${id}/pdf`, { responseType: 'blob' }),
};

export const prescriptionService = {
  getPending: () => api.get('/prescriptions/pending'),
  getIssued: () => api.get('/prescriptions/issued'),
  issue: (id) => api.post(`/prescriptions/issue/${id}`),
  create: (prescription) => api.post('/prescriptions', prescription),
  generatePrescription: (id) => api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' }),
};

export const dischargeService = {
  getAdmitted: (query) => api.get('/discharge/admitted', { params: { query } }),
  markDischarged: (uhid) => api.post('/discharge/mark', { uhid }),
  generateSummary: (uhid) => api.get(`/discharge/summary/${uhid}/pdf`, {
    responseType: 'blob',
  }),
};

export const wardService = {
  getAll: () => api.get('/wards'),
  getAvailableBeds: (wardId) => api.get(`/wards/${wardId}/beds/available`),
  createWard: (ward) => api.post('/wards', ward),
  updateWard: (id, ward) => api.put(`/wards/${id}`, ward),
  deleteWard: (id) => api.delete(`/wards/${id}`),
  getWardBeds: (wardId) => api.get(`/wards/${wardId}/beds`),
  addBed: (wardId, bed) => api.post(`/wards/${wardId}/beds`, bed),
  deleteBed: (bedId) => api.delete(`/wards/beds/${bedId}`),
};

export const labTestAdminService = {
  getAll: () => api.get('/lab/tests'),
  create: (data) => api.post('/lab/tests', data),
  update: (id, data) => api.put(`/lab/tests/${id}`, data),
  delete: (id) => api.delete(`/lab/tests/${id}`),
};
