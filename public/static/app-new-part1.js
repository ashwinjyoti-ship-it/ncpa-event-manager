// NCPA Event Management System - Complete Rebuild with All Fixes
// Version 2.0 - Fixed all reported issues

// ==================== STATE MANAGEMENT ====================
const state = {
  currentUser: null,
  events: [],
  soundCrew: [],
  technicalOfficers: [],
  verticals: [],
  venues: [],
  currentView: 'login',
  currentEvent: null,
  eventFormData: {},
  eventFormStep: 1,
  uploadedFiles: []
};

// ==================== DATE/TIME UTILITIES ====================

// Convert yyyy-mm-dd to dd-mm-yyyy for display
function formatDateDDMMYYYY(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
}

// Convert dd-mm-yyyy to yyyy-mm-dd for API
function parseDateDDMMYYYY(dateString) {
  if (!dateString) return '';
  const [day, month, year] = dateString.split('-');
  return `${year}-${month}-${day}`;
}

// Calculate duration in minutes between two times
function calculateDuration(startTime, endTime) {
  if (!startTime || !endTime) return null;
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  return endMinutes - startMinutes;
}

// Get day of week from date
function getDayOfWeek(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()];
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatTime(timeString) {
  if (!timeString) return '';
  return timeString;
}

// ==================== PERMISSION UTILITIES ====================

function canEditEvent(event) {
  if (!state.currentUser) return false;
  if (state.currentUser.role === 'admin') return true;
  if (state.currentUser.role === 'vertical' && state.currentUser.vertical_name === event.vertical) return true;
  return false;
}

function canAssignCrew() {
  if (!state.currentUser) return false;
  return ['sound_head', 'technical_head', 'admin'].includes(state.currentUser.role);
}

function canManageCrew() {
  if (!state.currentUser) return false;
  return state.currentUser.role === 'admin';
}

// ==================== API CALLS ====================
const api = {
  async login(email, password) {
    const response = await axios.post('/api/auth/login', { email, password });
    return response.data;
  },
  
  async logout() {
    const response = await axios.post('/api/auth/logout');
    return response.data;
  },
  
  async getMe() {
    const response = await axios.get('/api/auth/me');
    return response.data;
  },
  
  async getEvents(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await axios.get(\`/api/events?\${params}\`);
    return response.data;
  },
  
  async getEvent(id) {
    const response = await axios.get(\`/api/events/\${id}\`);
    return response.data;
  },
  
  async createEvent(data) {
    const response = await axios.post('/api/events', data);
    return response.data;
  },
  
  async updateEvent(id, data) {
    const response = await axios.put(\`/api/events/\${id}\`, data);
    return response.data;
  },
  
  async deleteEvent(id) {
    const response = await axios.delete(\`/api/events/\${id}\`);
    return response.data;
  },
  
  async getSoundCrew() {
    const response = await axios.get('/api/crew/sound');
    return response.data;
  },
  
  async getTechnicalOfficers() {
    const response = await axios.get('/api/crew/technical');
    return response.data;
  },
  
  async addSoundCrew(data) {
    const response = await axios.post('/api/crew/sound', data);
    return response.data;
  },
  
  async addTechnicalOfficer(data) {
    const response = await axios.post('/api/crew/technical', data);
    return response.data;
  },
  
  async assignSoundCrew(eventId, crewIds) {
    const response = await axios.post(\`/api/events/\${eventId}/assign-sound-crew\`, { crew_ids: crewIds });
    return response.data;
  },
  
  async assignTechnicalOfficer(eventId, officerId) {
    const response = await axios.post(\`/api/events/\${eventId}/assign-technical-officer\`, { officer_id: officerId });
    return response.data;
  },
  
  async getVerticals() {
    const response = await axios.get('/api/master/verticals');
    return response.data;
  },
  
  async getVenues() {
    const response = await axios.get('/api/master/venues');
    return response.data;
  },
  
  async uploadFile(file) {
    // Placeholder for R2 upload - will be implemented
    console.log('File upload:', file.name);
    return { url: \`/uploads/\${file.name}\`, size: file.size };
  }
};

// Continue in part 2...
