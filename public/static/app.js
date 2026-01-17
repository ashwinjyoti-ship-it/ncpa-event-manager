// NCPA Event Management System - Frontend Application

// ==================== STATE MANAGEMENT ====================
const state = {
  currentUser: null,
  events: [],
  soundCrew: [],
  technicalOfficers: [],
  verticals: [],
  venues: [],
  currentView: 'login',
  previousView: null,
  currentEvent: null,
  eventFormData: {},
  eventFormStep: 1,
  activeFilters: {}
};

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
    const response = await axios.get(`/api/events?${params}`);
    return response.data;
  },
  
  async getEvent(id) {
    const response = await axios.get(`/api/events/${id}`);
    return response.data;
  },
  
  async createEvent(data) {
    const response = await axios.post('/api/events', data);
    return response.data;
  },
  
  async updateEvent(id, data) {
    const response = await axios.put(`/api/events/${id}`, data);
    return response.data;
  },
  
  async deleteEvent(id) {
    const response = await axios.delete(`/api/events/${id}`);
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
  
  async assignSoundCrew(eventId, crewIds) {
    const response = await axios.post(`/api/events/${eventId}/assign-sound-crew`, { crew_ids: crewIds });
    return response.data;
  },
  
  async assignTechnicalOfficer(eventId, officerId) {
    const response = await axios.post(`/api/events/${eventId}/assign-technical-officer`, { officer_id: officerId });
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
  
  async uploadFile(formData) {
    const response = await axios.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },
  
  async addSoundCrew(data) {
    const response = await axios.post('/api/crew/sound', data);
    return response.data;
  },
  
  async addTechnicalOfficer(data) {
    const response = await axios.post('/api/crew/technical', data);
    return response.data;
  }
};

// ==================== UTILITY FUNCTIONS ====================
function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatTime(timeString) {
  if (!timeString) return '';
  return timeString;
}


// Date format utilities (dd-mm-yyyy)
function formatDateDDMMYYYY(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
}

function parseDateDDMMYYYY(dateString) {
  if (!dateString) return '';
  const [day, month, year] = dateString.split('-');
  return `${year}-${month}-${day}`;
}

function calculateDuration(startTime, endTime) {
  if (!startTime || !endTime) return null;
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  return (endHour * 60 + endMin) - (startHour * 60 + startMin);
}

// ==================== DASHBOARD HELPER FUNCTIONS ====================
function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getUpcomingDates(days = 5) {
  const dates = [];
  const today = new Date();
  for (let i = 1; i <= days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
  }
  return dates;
}

function isToday(dateString) {
  return dateString === getTodayDateString();
}

function isTodayOrSetupToday(event) {
  const today = getTodayDateString();
  // Check if event date is today
  if (event.event_date === today) return true;
  // Check if any call time date is today (for multi-day events with setup)
  if (event.setup_dates && event.setup_dates.includes(today)) return true;
  return false;
}

function autoCalculateDuration() {
  const startTime = document.querySelector('input[name="start_time"]')?.value;
  const endTime = document.querySelector('input[name="end_time"]')?.value;
  const durationInput = document.querySelector('input[name="event_duration_minutes"]');
  
  if (startTime && endTime && durationInput) {
    const duration = calculateDuration(startTime, endTime);
    if (duration > 0) {
      durationInput.value = duration;
      state.eventFormData.event_duration_minutes = duration;
    }
  }
}

// ==================== FILE UPLOAD FUNCTIONS ====================

async function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  // Validate file size (10MB max)
  if (file.size > 10 * 1024 * 1024) {
    alert('File size must be less than 10MB');
    event.target.value = '';
    return;
  }
  
  // Check if we already have 5 files
  if (!state.eventFormData.attachments) {
    state.eventFormData.attachments = [];
  }
  
  if (state.eventFormData.attachments.length >= 5) {
    alert('Maximum 5 files allowed');
    event.target.value = '';
    return;
  }
  
  // Show progress
  const progressDiv = document.getElementById('upload-progress');
  const progressBar = document.getElementById('upload-progress-bar');
  const statusText = document.getElementById('upload-status');
  
  progressDiv.classList.remove('hidden');
  progressBar.style.width = '0%';
  statusText.textContent = 'Uploading ' + file.name + '...';
  
  try {
    // Create FormData
    const formData = new FormData();
    formData.append('file', file);
    
    // Upload file
    const response = await api.uploadFile(formData);
    
    // Add to attachments
    state.eventFormData.attachments.push({
      url: response.url,
      filename: response.filename,
      size: response.size,
      type: response.type
    });
    
    // Update progress
    progressBar.style.width = '100%';
    statusText.textContent = 'Upload complete!';
    
    // Hide progress after 2 seconds
    setTimeout(() => {
      progressDiv.classList.add('hidden');
    }, 2000);
    
    // Refresh the file list
    refreshFileList();
    
    // Clear the input
    event.target.value = '';
    
  } catch (error) {
    console.error('File upload error:', error);
    alert('File upload failed: ' + (error.message || 'Unknown error'));
    progressDiv.classList.add('hidden');
    event.target.value = '';
  }
}

function removeAttachment(index) {
  if (!state.eventFormData.attachments) return;
  
  if (confirm('Remove this attachment?')) {
    state.eventFormData.attachments.splice(index, 1);
    refreshFileList();
  }
}

function refreshFileList() {
  const container = document.getElementById('uploaded-files-list');
  if (!container) return;
  
  const attachments = state.eventFormData.attachments || [];
  
  container.innerHTML = attachments.map((file, index) => `
    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
      <div class="flex items-center gap-3">
        <i class="fas fa-file text-blue-600"></i>
        <span class="text-sm">${file.filename || 'File ' + (index + 1)}</span>
        <span class="text-xs text-gray-500">${file.size ? (file.size / 1024).toFixed(1) + ' KB' : ''}</span>
      </div>
      <button type="button" onclick="removeAttachment(${index})" 
        class="text-red-600 hover:text-red-800">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `).join('');
}

// ==================== END FILE UPLOAD FUNCTIONS ====================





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

// ==================== VIEW RENDERING ====================

function renderApp() {
  const appDiv = document.getElementById('app');
  
  if (!state.currentUser) {
    appDiv.innerHTML = renderLoginView();
    attachLoginHandlers();
  } else {
    // Map 'calendar' to 'calendar-monthly' as default
    if (state.currentView === 'calendar') {
      state.currentView = 'calendar-monthly';
    }
    
    const sidebar = renderSidebar();
    let mainContent = '';
    
    switch (state.currentView) {
      case 'dashboard':
        mainContent = renderDashboard();
        break;
      case 'event-create':
        mainContent = renderEventForm(false);
        break;
      case 'event-edit':
        mainContent = renderEventForm(true);
        break;
      case 'event-detail':
        mainContent = renderEventDetail();
        break;
      case 'calendar-monthly':
        mainContent = renderCalendar();
        break;
      case 'calendar-weekly':
        mainContent = renderWeeklyPlanning();
        break;
      case 'crew-management':
        mainContent = renderCrewManagement();
        break;
      default:
        mainContent = renderDashboard();
    }
    
    appDiv.innerHTML = `
      ${sidebar}
      <div class="ml-64">
        ${mainContent}
      </div>
    `;
    
    // Attach handlers based on view
    switch (state.currentView) {
      case 'dashboard':
        attachDashboardHandlers();
        break;
      case 'event-create':
      case 'event-edit':
        attachEventFormHandlers();
        break;
      case 'event-detail':
        attachEventDetailHandlers();
        break;
      case 'calendar-monthly':
      case 'calendar-weekly':
        attachCalendarHandlers();
        break;
      case 'crew-management':
        attachCrewManagementHandlers();
        break;
    }
  }
}

function renderLoginView() {
  return `
    <div class="min-h-screen flex items-center justify-center bg-primary">
      <div class="bg-card p-8 rounded-lg shadow-xl w-full max-w-md">
        <div class="text-center mb-8">
          <i class="fas fa-music text-4xl ncpa-blue mb-3"></i>
          <h1 class="text-3xl font-bold text-primary mb-2">NCPA</h1>
          <p class="text-secondary">Technical Operations</p>
          <p class="text-sm text-secondary mt-2">Sign In</p>
        </div>
        
        <form id="login-form" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-secondary mb-2">Username</label>
            <div class="relative">
              <i class="fas fa-user absolute left-3 top-3 text-secondary"></i>
              <input type="email" id="login-email" required
                class="w-full pl-10 pr-4 py-2 bg-secondary border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-primary"
                placeholder="Enter your username">
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-secondary mb-2">Password</label>
            <div class="relative">
              <i class="fas fa-lock absolute left-3 top-3 text-secondary"></i>
              <input type="password" id="login-password" required
                class="w-full pl-10 pr-4 py-2 bg-secondary border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-primary"
                placeholder="Enter your password">
              <button type="button" class="absolute right-3 top-3 text-secondary hover:text-primary">
                <i class="fas fa-eye"></i>
              </button>
            </div>
          </div>
          
          <div id="login-error" class="hidden text-red-400 text-sm"></div>
          
          <button type="submit" 
            class="w-full ncpa-bg-blue text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition">
            Login
          </button>
        </form>
        
        <div class="mt-6 text-xs text-secondary text-center">
          <p>Forgot Password?</p>
        </div>
      </div>
    </div>
  `;
}

function renderSidebar() {
  const user = state.currentUser;
  const currentView = state.currentView;
  
  return `
    <div class="w-64 bg-secondary h-screen fixed left-0 top-0 flex flex-col z-50">
      <!-- Logo -->
      <div class="p-6 border-b border-gray-700">
        <div class="flex items-center gap-3">
          <i class="fas fa-music text-2xl ncpa-blue"></i>
          <div>
            <h1 class="text-lg font-bold text-primary">NCPA</h1>
            <p class="text-xs text-secondary">Technical Operations</p>
          </div>
        </div>
      </div>
      
      <!-- Navigation -->
      <nav class="flex-1 px-4 py-6 space-y-2">
        <button onclick="navigateTo('dashboard')" 
          class="w-full text-left px-4 py-3 rounded-lg ${currentView === 'dashboard' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition">
          <i class="fas fa-home mr-3"></i> Dashboard
        </button>
        
        <!-- Calendar with dropdown -->
        <div class="relative">
          <button onclick="toggleCalendarDropdown()" 
            class="w-full text-left px-4 py-3 rounded-lg ${currentView === 'calendar' || currentView === 'calendar-monthly' || currentView === 'calendar-weekly' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition flex items-center justify-between">
            <span><i class="fas fa-calendar mr-3"></i> Calendar</span>
            <i class="fas fa-chevron-down text-xs"></i>
          </button>
          <div id="calendar-submenu" class="hidden ml-4 mt-2 space-y-1">
            <button onclick="navigateTo('calendar-monthly')" 
              class="w-full text-left px-4 py-2 rounded-lg text-sm ${currentView === 'calendar-monthly' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition">
              Monthly
            </button>
            <button onclick="navigateTo('calendar-weekly')" 
              class="w-full text-left px-4 py-2 rounded-lg text-sm ${currentView === 'calendar-weekly' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition">
              Weekly
            </button>
          </div>
        </div>
        
        ${user.role === 'admin' || user.role === 'vertical' ? `
        <button onclick="navigateTo('event-create')" 
          class="w-full text-left px-4 py-3 rounded-lg ${currentView === 'event-create' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition">
          <i class="fas fa-plus mr-3"></i> New Event
        </button>
        ` : ''}
        
        ${user.role !== 'vertical' ? `
        <button onclick="navigateTo('crew-management')" 
          class="w-full text-left px-4 py-3 rounded-lg ${currentView === 'crew-management' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition">
          <i class="fas fa-users mr-3"></i> Crew
        </button>
        ` : ''}
      </nav>
      
      <!-- User Info & Logout -->
      <div class="p-4 border-t border-gray-700">
        <div class="text-sm text-secondary mb-2">${user.full_name}</div>
        <button onclick="logout()" class="w-full text-left px-4 py-2 rounded-lg text-secondary hover:bg-card hover:text-primary transition">
          <i class="fas fa-sign-out-alt mr-3"></i> Logout
        </button>
      </div>
    </div>
  `;
}

function renderHeader() {
  const user = state.currentUser;
  return `
    <header class="ncpa-bg-blue text-white shadow-lg">
      <div class="container mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <h1 class="text-2xl font-bold">NCPA Event Manager</h1>
            <span class="text-sm opacity-75">${user.vertical_name || user.role.replace('_', ' ').toUpperCase()}</span>
          </div>
          
          <nav class="flex items-center space-x-6">
            <button onclick="navigateTo('dashboard')" class="hover:text-yellow-300 transition">
              <i class="fas fa-home mr-1"></i> Dashboard
            </button>
            <button onclick="navigateTo('calendar')" class="hover:text-yellow-300 transition">
              <i class="fas fa-calendar mr-1"></i> Calendar
            </button>
            ${user.role === 'vertical' || user.role === 'admin' ? `
              <button onclick="navigateTo('event-create')" class="hover:text-yellow-300 transition">
                <i class="fas fa-plus mr-1"></i> New Event
              </button>
            ` : ''}
            ${canAssignCrew() ? `
              <button onclick="navigateTo('crew-management')" class="hover:text-yellow-300 transition">
                <i class="fas fa-users mr-1"></i> Crew
              </button>
            ` : ''}
            <button onclick="handleLogout()" class="hover:text-yellow-300 transition">
              <i class="fas fa-sign-out-alt mr-1"></i> Logout
            </button>
          </nav>
        </div>
      </div>
    </header>
  `;
}

function renderDashboard() {
  const user = state.currentUser;
  const isDraft = (event) => event.status === 'draft';
  const isPublished = (event) => event.status === 'published';
  
  const draftEvents = state.events.filter(isDraft);
  const publishedEvents = state.events.filter(isPublished);
  
  // Get today's date
  const today = getTodayDateString();
  
  // Filter today's events (including setup/rehearsal today)
  const todaysEvents = state.events.filter(event => {
    if (event.event_date === today) return true;
    // Check if event spans multiple days and today is within range
    if (event.show_end_date) {
      const eventStart = new Date(event.event_date);
      const eventEnd = new Date(event.show_end_date);
      const todayDate = new Date(today);
      return todayDate >= eventStart && todayDate <= eventEnd;
    }
    return false;
  });
  
  // Get upcoming events (next 5 days)
  const upcomingDates = getUpcomingDates(5);
  const upcomingEvents = state.events.filter(event => 
    upcomingDates.includes(event.event_date) && event.status === 'published'
  );
  
  // Events with call times today (for timeline)
  const callTimeEvents = todaysEvents.filter(event => 
    event.sound_call_time || event.light_call_time || event.stage_call_time
  );
  
  return `
    ${renderHeader()}
    
    <!-- Dark Theme Dashboard -->
    <main class="bg-primary min-h-screen">
      <div class="container mx-auto px-4 py-8">
        
        <!-- Dashboard Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-primary mb-2">
            ${user.role === 'vertical' ? `${user.vertical_name} Dashboard` : 'Technical Dashboard'}
          </h1>
          <p class="text-secondary">
            ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        
        ${callTimeEvents.length > 0 ? `
        <!-- Call Times Timeline -->
        <div class="bg-card p-6 rounded-lg shadow-lg mb-8">
          <h2 class="text-xl font-bold text-primary mb-4 flex items-center">
            <i class="fas fa-clock mr-3" style="color: var(--accent-blue);"></i>
            Today's Call Times
          </h2>
          <div class="relative">
            <div class="flex items-center space-x-4 overflow-x-auto pb-4">
              ${callTimeEvents.map(event => renderCallTimeCard(event)).join('')}
            </div>
          </div>
        </div>
        ` : ''}
        
        <!-- Main Content Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Left Column: Today's Events + Filters -->
          <div class="lg:col-span-2 space-y-8">
            
            <!-- Filters -->
            <div class="bg-card p-6 rounded-lg shadow-lg">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-bold text-primary">Filters</h3>
                ${Object.keys(state.activeFilters).length > 0 ? `
                  <button onclick="clearFilters()" class="text-sm hover:underline" style="color: var(--accent-orange);">
                    <i class="fas fa-times mr-1"></i>Clear All
                  </button>
                ` : ''}
              </div>
              
              ${Object.keys(state.activeFilters).length > 0 ? `
                <div class="mb-4 flex flex-wrap gap-2">
                  ${state.activeFilters.event_date ? `
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-xs bg-secondary text-primary">
                      Date: ${formatDateDDMMYYYY(state.activeFilters.event_date)}
                    </span>
                  ` : ''}
                  ${state.activeFilters.venue ? `
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-xs bg-secondary text-primary">
                      Venue: ${state.activeFilters.venue}
                    </span>
                  ` : ''}
                  ${state.activeFilters.vertical ? `
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-xs bg-secondary text-primary">
                      Vertical: ${state.activeFilters.vertical}
                    </span>
                  ` : ''}
                  ${state.activeFilters.search ? `
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-xs bg-secondary text-primary">
                      "${state.activeFilters.search}"
                    </span>
                  ` : ''}
                </div>
              ` : ''}
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input type="text" id="filter-search" 
                  placeholder="Search show name..."
                  value="${state.activeFilters.search || ''}" 
                  class="px-4 py-2 bg-secondary text-primary border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500">
                <input type="date" id="filter-event-date" 
                  value="${state.activeFilters.event_date || ''}" 
                  class="px-4 py-2 bg-secondary text-primary border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500">
                <select id="filter-venue" class="px-4 py-2 bg-secondary text-primary border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">All Venues</option>
                  ${state.venues.map(v => `<option value="${v}" ${state.activeFilters.venue === v ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
                <select id="filter-vertical" class="px-4 py-2 bg-secondary text-primary border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">All Verticals</option>
                  ${state.verticals.map(v => `<option value="${v}" ${state.activeFilters.vertical === v ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </div>
              <button onclick="applyFilters()" class="mt-3 w-full px-6 py-2 rounded-lg text-white font-medium hover:opacity-90" style="background-color: var(--accent-blue);">
                Apply Filters
              </button>
            </div>
            
            <!-- Today's Events -->
            <div class="bg-card p-6 rounded-lg shadow-lg">
              <h2 class="text-xl font-bold text-primary mb-4 flex items-center">
                <i class="fas fa-calendar-day mr-3" style="color: var(--accent-green);"></i>
                Today's Events
              </h2>
              ${todaysEvents.length === 0 ? `
                <div class="text-center py-12 text-secondary">
                  <i class="fas fa-calendar-times text-5xl mb-3 opacity-50"></i>
                  <p>No events scheduled for today</p>
                </div>
              ` : `
                <div class="space-y-4">
                  ${todaysEvents.map(event => renderTodayEventCard(event)).join('')}
                </div>
              `}
            </div>
            
            ${user.role === 'vertical' && draftEvents.length > 0 ? `
            <!-- Draft Events -->
            <div class="bg-card p-6 rounded-lg shadow-lg">
              <h2 class="text-xl font-bold text-primary mb-4 flex items-center">
                <i class="fas fa-file-alt mr-3" style="color: var(--accent-orange);"></i>
                Draft Events
              </h2>
              <div class="grid grid-cols-1 gap-4">
                ${draftEvents.map(event => renderDashboardEventCard(event)).join('')}
              </div>
            </div>
            ` : ''}
            
            <!-- Published Events -->
            <div class="bg-card p-6 rounded-lg shadow-lg">
              <h2 class="text-xl font-bold text-primary mb-4 flex items-center">
                <i class="fas fa-calendar-check mr-3" style="color: var(--accent-purple);"></i>
                Published Events
              </h2>
              ${publishedEvents.length === 0 ? `
                <div class="text-center py-12 text-secondary">
                  <i class="fas fa-calendar-times text-5xl mb-3 opacity-50"></i>
                  <p>No published events found</p>
                </div>
              ` : `
                <div class="grid grid-cols-1 gap-4">
                  ${publishedEvents.map(event => renderDashboardEventCard(event)).join('')}
                </div>
              `}
            </div>
          </div>
          
          <!-- Right Sidebar: Upcoming Events -->
          <div class="lg:col-span-1">
            <div class="bg-card p-6 rounded-lg shadow-lg sticky top-8">
              <h2 class="text-xl font-bold text-primary mb-4 flex items-center">
                <i class="fas fa-calendar-alt mr-3" style="color: var(--accent-blue);"></i>
                Next 5 Days
              </h2>
              ${upcomingEvents.length === 0 ? `
                <div class="text-center py-8 text-secondary">
                  <i class="fas fa-calendar-times text-4xl mb-2 opacity-50"></i>
                  <p class="text-sm">No upcoming events</p>
                </div>
              ` : `
                <div class="space-y-3 max-h-[600px] overflow-y-auto">
                  ${upcomingEvents.map(event => renderUpcomingEventCard(event)).join('')}
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    </main>
  `;
}

// ==================== DASHBOARD CARD COMPONENTS ====================

function renderCallTimeCard(event) {
  const callTimes = [];
  if (event.sound_call_time) callTimes.push({ type: 'Sound', time: event.sound_call_time, icon: 'volume-up', color: 'var(--accent-blue)' });
  if (event.light_call_time) callTimes.push({ type: 'Light', time: event.light_call_time, icon: 'lightbulb', color: 'var(--accent-orange)' });
  if (event.stage_call_time) callTimes.push({ type: 'Stage', time: event.stage_call_time, icon: 'theater-masks', color: 'var(--accent-purple)' });
  
  return `
    <div class="bg-secondary p-4 rounded-lg min-w-[280px] border border-gray-700 hover:border-blue-500 transition cursor-pointer" onclick="viewEvent(${event.id})">
      <div class="text-primary font-semibold mb-2 truncate">${event.event_title}</div>
      <div class="text-xs text-secondary mb-3">
        <i class="fas fa-map-marker-alt mr-1"></i>${event.venue_name}
      </div>
      <div class="space-y-2">
        ${callTimes.map(ct => `
          <div class="flex items-center text-sm">
            <i class="fas fa-${ct.icon} mr-2" style="color: ${ct.color};"></i>
            <span class="text-secondary">${ct.type}:</span>
            <span class="text-primary ml-auto font-medium">${formatTime(ct.time)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderTodayEventCard(event) {
  const statusColor = event.status === 'draft' ? 'var(--accent-orange)' : 'var(--accent-green)';
  const statusText = event.status === 'draft' ? 'Draft' : 'Published';
  
  return `
    <div class="bg-secondary p-4 rounded-lg border border-gray-700 hover:border-blue-500 transition cursor-pointer" onclick="viewEvent(${event.id})">
      <div class="flex justify-between items-start mb-3">
        <div class="flex-1">
          <h3 class="text-primary font-semibold mb-1">${event.event_title}</h3>
          <div class="text-xs text-secondary">${event.record_id}</div>
        </div>
        <span class="px-2 py-1 rounded text-xs font-medium" style="background-color: ${statusColor}20; color: ${statusColor};">
          ${statusText}
        </span>
      </div>
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div class="flex items-center text-secondary">
          <i class="fas fa-clock mr-2" style="color: var(--accent-blue);"></i>
          ${formatTime(event.start_time)}
        </div>
        <div class="flex items-center text-secondary">
          <i class="fas fa-map-marker-alt mr-2" style="color: var(--accent-orange);"></i>
          ${event.venue_name}
        </div>
        <div class="flex items-center text-secondary">
          <i class="fas fa-tag mr-2" style="color: var(--accent-purple);"></i>
          ${event.vertical}
        </div>
        <div class="flex items-center text-secondary">
          <i class="fas fa-hourglass-half mr-2" style="color: var(--accent-green);"></i>
          ${event.event_duration_minutes || 0} min
        </div>
      </div>
    </div>
  `;
}

function renderDashboardEventCard(event) {
  const statusColor = event.status === 'draft' ? 'var(--accent-orange)' : 'var(--accent-green)';
  const statusText = event.status === 'draft' ? 'Draft' : 'Published';
  
  return `
    <div class="bg-secondary p-4 rounded-lg border border-gray-700 hover:border-blue-500 transition cursor-pointer" onclick="viewEvent(${event.id})">
      <div class="flex justify-between items-start mb-2">
        <div class="flex-1">
          <h3 class="text-primary font-semibold">${event.event_title}</h3>
          <div class="text-xs text-secondary mt-1">${event.record_id}</div>
        </div>
        <span class="px-2 py-1 rounded text-xs font-medium ml-2" style="background-color: ${statusColor}20; color: ${statusColor};">
          ${statusText}
        </span>
      </div>
      <div class="mt-3 space-y-2 text-sm">
        <div class="flex items-center text-secondary">
          <i class="fas fa-calendar mr-2" style="color: var(--accent-blue);"></i>
          ${formatDate(event.event_date)} (${event.week_day})
        </div>
        <div class="flex items-center text-secondary">
          <i class="fas fa-map-marker-alt mr-2" style="color: var(--accent-orange);"></i>
          ${event.venue_name}
        </div>
        <div class="flex items-center text-secondary">
          <i class="fas fa-clock mr-2" style="color: var(--accent-green);"></i>
          ${formatTime(event.start_time)} - ${formatTime(event.end_time)}
        </div>
        <div class="flex items-center text-secondary">
          <i class="fas fa-tag mr-2" style="color: var(--accent-purple);"></i>
          ${event.vertical}
        </div>
      </div>
    </div>
  `;
}

function renderUpcomingEventCard(event) {
  return `
    <div class="bg-secondary p-3 rounded-lg border border-gray-700 hover:border-blue-500 transition cursor-pointer" onclick="viewEvent(${event.id})">
      <div class="text-xs mb-2" style="color: var(--accent-blue);">
        ${formatDate(event.event_date)} (${event.week_day})
      </div>
      <h4 class="text-primary font-medium text-sm mb-2">${event.event_title}</h4>
      <div class="flex items-center justify-between text-xs text-secondary">
        <span><i class="fas fa-map-marker-alt mr-1"></i>${event.venue_name}</span>
        <span><i class="fas fa-clock mr-1"></i>${formatTime(event.start_time)}</span>
      </div>
    </div>
  `;
}

function renderEventCard(event) {
  const statusBadge = event.status === 'draft' 
    ? '<span class="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">Draft</span>'
    : '<span class="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">Published</span>';
  
  return `
    <div class="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition cursor-pointer"
         onclick="viewEvent(${event.id})">
      <div class="ncpa-bg-blue text-white p-4">
        <div class="flex justify-between items-start mb-2">
          <span class="text-xs opacity-75">${event.record_id}</span>
          ${statusBadge}
        </div>
        <h4 class="font-semibold text-lg">${event.event_title}</h4>
      </div>
      
      <div class="p-4">
        <div class="space-y-2 text-sm">
          <p><i class="fas fa-calendar text-blue-600 w-5"></i> ${formatDate(event.event_date)} (${event.week_day})</p>
          <p><i class="fas fa-map-marker-alt text-red-600 w-5"></i> ${event.venue_name}</p>
          <p><i class="fas fa-clock text-green-600 w-5"></i> ${formatTime(event.start_time)} - ${formatTime(event.end_time)}</p>
          <p><i class="fas fa-tag text-purple-600 w-5"></i> ${event.vertical}</p>
        </div>
        
        ${event.event_description ? `
          <p class="text-sm text-gray-600 mt-3 line-clamp-2">${event.event_description}</p>
        ` : ''}
      </div>
    </div>
  `;
}

function renderEventForm(isEdit) {
  const formData = state.eventFormData;
  const step = state.eventFormStep;
  
  return `
    <main class="container mx-auto px-4 py-8 max-w-4xl bg-gray-50 min-h-screen">
      <div class="bg-white rounded-lg shadow-lg p-8">
        <h2 class="text-2xl font-bold ncpa-blue mb-6">
          ${isEdit ? 'Edit Event' : 'Create New Event'}
        </h2>
        
        <!-- Progress Indicator -->
        <div class="mb-8 bg-gray-50 p-4 rounded-lg">
          <div class="text-center mb-2">
            <span class="text-lg font-bold text-blue-600">Step ${step} of 4</span>
            <span class="text-sm text-gray-600 ml-2">
              ${['Event Basics', 'Technical Requirements', 'Schedule & Support', 'Additional Details & Review'][step-1]}
            </span>
          </div>
          <div class="flex items-center justify-between">
            ${[1, 2, 3, 4].map(s => `
              <div class="flex items-center ${s < 4 ? 'flex-1' : ''}">
                <div class="flex items-center">
                  <div class="w-10 h-10 rounded-full flex items-center justify-center font-semibold
                              ${s <= step ? 'ncpa-bg-blue text-white' : 'bg-gray-300 text-gray-600'}">
                    ${s}
                  </div>
                  <span class="ml-2 text-sm ${s <= step ? 'font-semibold' : 'text-gray-500'}">
                    ${['Basics', 'Technical', 'Schedule', 'Review'][s-1]}
                  </span>
                </div>
                ${s < 4 ? '<div class="flex-1 h-1 mx-4 ' + (s < step ? 'ncpa-bg-blue' : 'bg-gray-300') + '"></div>' : ''}
              </div>
            `).join('')}
          </div>
        </div>
        
        <!-- Top Navigation -->
        <div class="flex justify-between mb-6 pb-4 border-b">
          <div>
            ${step > 1 ? `
              <button type="button" onclick="prevStep()" 
                class="px-4 py-2 text-blue-600 hover:text-blue-800">
                <i class="fas fa-arrow-left mr-2"></i> Previous
              </button>
            ` : ''}
          </div>
          <div>
            ${step < 4 ? `
              <button type="button" onclick="nextStep()" 
                class="px-4 py-2 text-blue-600 hover:text-blue-800">
                Next <i class="fas fa-arrow-right ml-2"></i>
              </button>
            ` : ''}
          </div>
        </div>
        
        <form id="event-form">
          ${step === 1 ? renderEventFormStep1(formData) : ''}
          ${step === 2 ? renderEventFormStep2(formData) : ''}
          ${step === 3 ? renderEventFormStep3(formData) : ''}
          ${step === 4 ? renderEventFormStep4(formData) : ''}
          
          <!-- Form Navigation -->
          <div class="flex justify-between mt-8 pt-6 border-t">
            <div>
              ${step > 1 ? `
                <button type="button" onclick="prevStep()" 
                  class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <i class="fas fa-arrow-left mr-2"></i> Previous
                </button>
              ` : `
                <button type="button" onclick="navigateTo('dashboard')" 
                  class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <i class="fas fa-times mr-2"></i> Cancel
                </button>
              `}
            </div>
            
            <div class="space-x-4">
              ${step < 4 ? `
                <button type="button" onclick="nextStep()" 
                  class="ncpa-bg-blue text-white px-6 py-2 rounded-lg hover:bg-blue-900">
                  Next <i class="fas fa-arrow-right ml-2"></i>
                </button>
              ` : `
                <button type="button" onclick="saveEvent('draft')" 
                  class="border border-gray-400 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50">
                  <i class="fas fa-save mr-2"></i> Save Draft
                </button>
                <button type="button" onclick="saveEvent('published')" 
                  class="ncpa-bg-gold text-white px-6 py-2 rounded-lg hover:bg-yellow-600">
                  <i class="fas fa-paper-plane mr-2"></i> Publish
                </button>
              `}
            </div>
          </div>
        </form>
      </div>
    </main>
  `;
}

function renderEventFormStep1(formData) {
  return `
    <div class="space-y-6">
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2">Basic Event Information</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Event Title <span class="text-red-500">*</span></label>
          <input type="text" name="event_title" value="${formData.event_title || ''}" required
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Event Date <span class="text-red-500">*</span></label>
          <input type="date" name="event_date" value="${formData.event_date || ''}" required
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
          <p class="text-xs text-gray-500 mt-1">Format: dd-mm-yyyy</p>
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-2">Event Description</label>
        <textarea name="event_description" rows="3"
          class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.event_description || ''}</textarea>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Multi-Day Event Settings</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Show End Date</label>
          <input type="date" name="show_end_date" placeholder="DD-MM-YYYY" value="${formData.show_end_date || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
          <p class="text-xs text-gray-500 mt-1">Leave blank for single-day events</p>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Setup/Rehearsal Dates</label>
          <input type="text" name="rehearsal_dates" value="${formData.rehearsal_dates || ''}"
            placeholder="dd-mm-yyyy TO dd-mm-yyyy"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Show Dates</label>
          <input type="text" name="show_dates" value="${formData.show_dates || ''}"
            placeholder="dd-mm-yyyy TO dd-mm-yyyy"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Venue & Timing</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Venue <span class="text-red-500">*</span></label>
          <select name="venue_name" required
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
            <option value="">Select Venue</option>
            ${state.venues.map(v => `
              <option value="${v}" ${formData.venue_name === v ? 'selected' : ''}>${v.toUpperCase()}</option>
            `).join('')}
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Event Duration (minutes)</label>
          <input type="number" name="event_duration_minutes" value="${formData.event_duration_minutes || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Start Time</label>
          <input type="time" name="start_time" value="${formData.start_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" onchange="autoCalculateDuration()"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">End Time</label>
          <input type="time" name="end_time" value="${formData.end_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" onchange="autoCalculateDuration()"></textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Event Categorization</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Vertical <span class="text-red-500">*</span></label>
          <select name="vertical" required
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            ${state.currentUser.role === 'vertical' ? 'disabled' : ''}>
            ${state.verticals.map(v => `
              <option value="${v}" ${(formData.vertical || state.currentUser.vertical_name) === v ? 'selected' : ''}>${v}</option>
            `).join('')}
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Event Type</label>
          <input type="text" name="event_type" value="${formData.event_type || ''}"
            placeholder="e.g., Concert, Workshop, Festival"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Collaboration Details</label>
          <input type="text" name="collaboration_details" value="${formData.collaboration_details || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        
        <div>
          <label class="block text-sm font-medium mb-2">Program Officer</label>
          <input type="text" name="program_officer" value="${formData.program_officer || ''}"
            placeholder="Name - Title"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
        </div>

        <div>
          <label class="block text-sm font-medium mb-2">Vertical/Event Contact</label>
          <input type="text" name="vertical_event_contact" value="${formData.vertical_event_contact || ''}"
            placeholder="Name - email@ncpa.com"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
      </div>
    </div>
  `;
}

function renderEventFormStep2(formData) {
  return `
    <div class="space-y-6">
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2">Sound Requirements</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="md:col-span-3">
          <label class="block text-sm font-medium mb-2">Sound Requirements</label>
          <textarea name="sound_requirements" rows="3"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.sound_requirements || ''}</textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Sound Call Time</label>
          <input type="time" name="sound_call_time" value="${formData.sound_call_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Sound Check Time</label>
          <input type="time" name="sound_check_time" value="${formData.sound_check_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Lighting Requirements</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Light Requirement</label>
          <select name="light_requirement"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
            <option value="">Select</option>
            <option value="NCPA Basic" ${formData.light_requirement === 'NCPA Basic' ? 'selected' : ''}>NCPA Basic</option>
            <option value="Additional Required" ${formData.light_requirement === 'Additional Required' ? 'selected' : ''}>Additional Required</option>
            <option value="Custom" ${formData.light_requirement === 'Custom' ? 'selected' : ''}>Custom</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Light Call Time</label>
          <input type="time" name="light_call_time" value="${formData.light_call_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div class="md:col-span-3">
          <label class="block text-sm font-medium mb-2">Light Setup Instructions</label>
          <textarea name="light_setup_instructions" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.light_setup_instructions || ''}</textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Stage Requirements</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-2">Stage Configuration</label>
          <textarea name="stage_configuration" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.stage_configuration || ''}</textarea>
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-2">Stage Props/Furniture</label>
          <textarea name="stage_props_furniture" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.stage_props_furniture || ''}</textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Stage Call Time</label>
          <input type="time" name="stage_call_time" value="${formData.stage_call_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-2">Stage Special Instructions</label>
          <textarea name="stage_special_instructions" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.stage_special_instructions || ''}</textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Attachments</h3>
      <p class="text-sm text-gray-600 mb-4">Upload up to 5 files (PDF, Word, Excel, Images - Max 10MB each)</p>
      
      <div id="attachments-container" class="space-y-4">
        <div class="flex items-center gap-4">
          <input type="file" id="file-upload" 
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            class="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            onchange="handleFileUpload(event)">
          <button type="button" onclick="document.getElementById('file-upload').click()"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <i class="fas fa-upload mr-2"></i>Upload File
          </button>
        </div>
        
        <div id="uploaded-files-list" class="space-y-2">
          ${(formData.attachments || []).map((file, index) => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
              <div class="flex items-center gap-3">
                <i class="fas fa-file text-blue-600"></i>
                <span class="text-sm">${file.filename || 'File ' + (index + 1)}</span>
                <span class="text-xs text-gray-500">${file.size ? (file.size / 1024).toFixed(1) + ' KB' : ''}</span>
              </div>
              <button type="button" onclick="removeAttachment(${index})" 
                class="text-red-600 hover:text-red-800">
                <i class="fas fa-times"></i>
              </button>
            </div>
          `).join('')}
        </div>
        
        <div id="upload-progress" class="hidden">
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div id="upload-progress-bar" class="bg-blue-600 h-2 rounded-full transition-all" style="width: 0%"></div>
          </div>
          <p id="upload-status" class="text-sm text-gray-600 mt-2">Uploading...</p>
        </div>
      </div>
    </div>
  `;
}

function renderEventFormStep3(formData) {
  return `
    <div class="space-y-6">
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2">Schedule & Logistics</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Setup Start Time</label>
          <input type="time" name="setup_start_time" value="${formData.setup_start_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">AC Start Time</label>
          <input type="time" name="ac_start_time" value="${formData.ac_start_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">AC End Time</label>
          <input type="time" name="ac_end_time" value="${formData.ac_end_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Dismantling Duration (hours)</label>
          <input type="number" step="0.5" name="dismantling_duration_hours" value="${formData.dismantling_duration_hours || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Facilities</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Green Rooms Required</label>
          <select name="green_rooms_required"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
            <option value="">Select</option>
            <option value="Yes" ${formData.green_rooms_required === 'Yes' ? 'selected' : ''}>Yes</option>
            <option value="No" ${formData.green_rooms_required === 'No' ? 'selected' : ''}>No</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Green Room to be Opened By</label>
          <input type="time" name="green_rooms_ready_time" value="${formData.green_rooms_ready_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-2">Green Room Amenities</label>
          <textarea name="green_room_amenities" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.green_room_amenities || ''}</textarea>
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-2">Foyer Requirements</label>
          <textarea name="foyer_requirements" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.foyer_requirements || ''}</textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Staffing</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Ushers Required</label>
          <select name="ushers_required"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
            <option value="">Select</option>
            <option value="Yes" ${formData.ushers_required === 'Yes' ? 'selected' : ''}>Yes</option>
            <option value="No" ${formData.ushers_required === 'No' ? 'selected' : ''}>No</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Ushers Call Time</label>
          <input type="time" name="ushers_call_time" value="${formData.ushers_call_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Photographer</label>
          <input type="text" name="photographer" value="${formData.photographer || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Photographer Coverage</label>
          <input type="text" name="photographer_coverage" value="${formData.photographer_coverage || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Loaders Required</label>
          <input type="number" name="loaders_required" value="${formData.loaders_required || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Loaders Call Time</label>
          <input type="time" name="loaders_call_time" value="${formData.loaders_call_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Recording</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Audio Recording</label>
          <input type="text" name="audio_recording" value="${formData.audio_recording || ''}"
            placeholder="e.g., Yes - NCPA"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Video Recording</label>
          <input type="text" name="video_recording" value="${formData.video_recording || ''}"
            placeholder="e.g., Yes - NCPA"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">No. of Camera Setup</label>
          <input type="number" name="no_of_camera_setup" value="${formData.no_of_camera_setup || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
      </div>
    </div>
  `;
}

function renderEventFormStep4(formData) {
  return `
    <div class="space-y-6">
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2">Catering</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Catering Required</label>
          <select name="catering_required"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
            <option value="">Select</option>
            <option value="Yes" ${formData.catering_required === 'Yes' ? 'selected' : ''}>Yes</option>
            <option value="No" ${formData.catering_required === 'No' ? 'selected' : ''}>No</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Catering Provider</label>
          <input type="text" name="catering_provider" value="${formData.catering_provider || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Catering Before Show</label>
          <select name="catering_before_show"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="">Select</option>
            <option value="Yes" ${formData.catering_before_show === 'Yes' ? 'selected' : ''}>Yes</option>
            <option value="No" ${formData.catering_before_show === 'No' ? 'selected' : ''}>No</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Catering Interval</label>
          <select name="catering_interval"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="">Select</option>
            <option value="Yes" ${formData.catering_interval === 'Yes' ? 'selected' : ''}>Yes</option>
            <option value="No" ${formData.catering_interval === 'No' ? 'selected' : ''}>No</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Catering Backstage</label>
          <textarea name="catering_backstage" rows="3" value="${formData.catering_backstage || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Logistics</h3>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-2">Parking Requirements</label>
          <textarea name="parking_requirements" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.parking_requirements || ''}</textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Transportation Notes</label>
          <textarea name="transportation_notes" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.transportation_notes || ''}</textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Security Notes</label>
          <textarea name="security_notes" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.security_notes || ''}</textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Housekeeping Instructions</label>
          <textarea name="housekeeping_instructions" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.housekeeping_instructions || ''}</textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Special Equipment</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium mb-2">Piano Required</label>
          <input type="text" name="piano_required" value="${formData.piano_required || ''}"
            placeholder="e.g., Yamaha Grand"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">Piano Tuning Time</label>
          <input type="time" name="piano_tuning_time" value="${formData.piano_tuning_time || ''}"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-2">Special Equipment List</label>
          <textarea name="special_equipment_list" rows="2"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.special_equipment_list || ''}</textarea>
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium mb-2">Special Instructions</label>
          <textarea name="special_instructions" rows="3"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>${formData.special_instructions || ''}</textarea>
        </div>
      </div>
      
      <h3 class="text-lg font-semibold border-b pb-2 pt-4 ncpa-blue">Review</h3>
      <div class="bg-blue-50 p-4 rounded-lg">
        <p class="text-sm text-gray-700 mb-2">Please review all information before saving.</p>
        <p class="text-sm"><strong>Event Title:</strong> ${formData.event_title || 'Not set'}</p>
        <p class="text-sm"><strong>Date:</strong> ${formatDate(formData.event_date) || 'Not set'}</p>
        <p class="text-sm"><strong>Venue:</strong> ${formData.venue_name || 'Not set'}</p>
        <p class="text-sm"><strong>Vertical:</strong> ${formData.vertical || state.currentUser.vertical_name || 'Not set'}</p>
      </div>
    </div>
  `;
}

// Continue in next part...
// NCPA Event Management - Part 2 (Event Detail, Calendar, Handlers)

function renderEventDetail() {
  if (!state.currentEvent) return '<div>Loading...</div>';
  
  const event = state.currentEvent.event;
  if (!event) return '<div>Event not found</div>';
  
  const soundCrew = state.currentEvent.sound_crew || [];
  const techOfficer = state.currentEvent.technical_officer;
  const canEdit = canEditEvent(event);
  const canAssign = canAssignCrew();
  
  return `
    ${renderHeader()}
    
    <main class="container mx-auto px-4 py-8 max-w-6xl">
      <div class="flex justify-between items-start mb-6">
        <button onclick="navigateTo('${state.previousView === 'calendar' ? 'calendar' : 'dashboard'}')" class="text-blue-600 hover:text-blue-800">
          <i class="fas fa-arrow-left mr-2"></i> Back to ${state.previousView === 'calendar' ? 'Calendar' : 'Dashboard'}
        </button>
        ${canEdit ? `
          <button onclick="editEvent(${event.id})" class="ncpa-bg-blue text-white px-6 py-2 rounded-lg hover:bg-blue-900">
            <i class="fas fa-edit mr-2"></i> Edit Event
          </button>
        ` : ''}
      </div>
      
      <div class="bg-white rounded-lg shadow-lg p-8">
        <div class="border-b pb-6 mb-6">
          <div class="flex justify-between items-start mb-4">
            <div>
              <h1 class="text-3xl font-bold ncpa-blue mb-2">${event.event_title}</h1>
              <p class="text-gray-600 text-lg">${event.event_description || ''}</p>
            </div>
            <span class="px-4 py-2 rounded-lg font-semibold
              ${event.status === 'draft' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}">
              ${event.status.toUpperCase()}
            </span>
          </div>
          <p class="text-sm text-gray-500">Record ID: <span class="font-mono">${event.record_id}</span></p>
        </div>
        
        <!-- Sound Section -->
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-volume-up mr-2"></i>Sound</h3>
          <div class="space-y-3 text-sm">
            ${event.sound_requirements ? `<div><span class="font-semibold">Requirements:</span> ${event.sound_requirements}</div>` : ''}
            ${event.sound_check_time ? `<div><span class="font-semibold">Check Time:</span> ${formatTime(event.sound_check_time)}</div>` : ''}
            ${event.sound_call_time ? `<div><span class="font-semibold">CALL TIME:</span> <span class="text-lg font-bold">${formatTime(event.sound_call_time)}</span></div>` : ''}
          </div>
        </div>

        <!-- Lighting Section -->
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-lightbulb mr-2"></i>Lighting</h3>
          <div class="space-y-3 text-sm">
            ${event.light_requirement ? `<div><span class="font-semibold">Level:</span> ${event.light_requirement}</div>` : ''}
            ${event.light_setup_instructions ? `<div><span class="font-semibold">Setup Instructions:</span> ${event.light_setup_instructions}</div>` : ''}
            ${event.light_call_time ? `<div><span class="font-semibold">CALL TIME:</span> <span class="text-lg font-bold">${formatTime(event.light_call_time)}</span></div>` : ''}
          </div>
        </div>

        <!-- Stage Section -->
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-theater-masks mr-2"></i>Stage</h3>
          <div class="space-y-3 text-sm">
            ${event.stage_configuration ? `<div><span class="font-semibold">Configuration:</span> ${event.stage_configuration}</div>` : ''}
            ${event.stage_props_furniture ? `<div><span class="font-semibold">Props:</span> ${event.stage_props_furniture}</div>` : ''}
            ${event.stage_call_time ? `<div><span class="font-semibold">CALL TIME:</span> <span class="text-lg font-bold">${formatTime(event.stage_call_time)}</span></div>` : ''}
            ${event.stage_special_instructions ? `<div><span class="font-semibold">Special Instructions:</span> ${event.stage_special_instructions}</div>` : ''}
          </div>
        </div>

        <!-- Audio/Video Recording & Staffing -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6 border-t pt-6">
          <div>
            <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-video mr-2"></i>Audio/Video Recording</h3>
            <div class="space-y-2 text-sm">
              ${event.audio_recording ? `<div>Audio: NCPA ✓</div>` : ''}
              ${event.video_recording ? `<div>Video: NCPA ✓</div>` : ''}
              ${event.cameras ? `<div>Cameras: ${event.cameras}</div>` : ''}
            </div>
          </div>
          <div>
            <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-user-tie mr-2"></i>Staffing</h3>
            <div class="space-y-2 text-sm">
              ${event.ushers_required ? `<div>Ushers: ${event.ushers_required}</div>` : ''}
              ${event.ushers_call_time ? `<div>Ushers Call: ${formatTime(event.ushers_call_time)}</div>` : ''}
              ${event.photographer ? `<div>Photographer: ${event.photographer}</div>` : ''}
              ${event.photographer_coverage ? `<div>Coverage: ${event.photographer_coverage}</div>` : ''}
            </div>
          </div>
        </div>

        <!-- Facilities -->
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-building mr-2"></i>Facilities</h3>
          <div class="space-y-2 text-sm">
            ${event.green_rooms_required ? `<div><span class="font-semibold">Green Rooms:</span> ${event.green_rooms_required}</div>` : ''}
            ${event.green_rooms_ready_time ? `<div><span class="font-semibold">Green Room to be opened by:</span> ${formatTime(event.green_rooms_ready_time)}</div>` : ''}
            ${event.green_room_amenities ? `<div><span class="font-semibold">Amenities:</span> ${event.green_room_amenities}</div>` : ''}
            ${event.foyer_requirements ? `<div><span class="font-semibold">Foyer:</span> ${event.foyer_requirements}</div>` : ''}
          </div>
        </div>

        <!-- Catering -->
        ${(event.catering_before_show || event.catering_interval || event.catering_backstage) ? `
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-utensils mr-2"></i>Catering</h3>
          <div class="space-y-2 text-sm">
            ${event.catering_before_show ? `<div>Before Show: ${event.catering_before_show}</div>` : ''}
            ${event.catering_interval ? `<div>Interval: ${event.catering_interval}</div>` : ''}
            ${event.catering_backstage ? `<div>Backstage: ${event.catering_backstage}</div>` : ''}
          </div>
        </div>
        ` : ''}

        <!-- Schedule & Logistics -->
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-clock mr-2"></i>Schedule & Logistics</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div class="space-y-2">
              ${event.rehearsal_dates ? `<div><span class="font-semibold">Rehearsal Dates:</span> ${event.rehearsal_dates}</div>` : ''}
              ${event.show_dates ? `<div><span class="font-semibold">Show Dates:</span> ${event.show_dates}</div>` : ''}
              ${event.setup_start_time ? `<div><span class="font-semibold">Setup Start:</span> ${formatTime(event.setup_start_time)}</div>` : ''}
              ${event.ac_start_time ? `<div><span class="font-semibold">AC Start:</span> ${formatTime(event.ac_start_time)}</div>` : ''}
              ${event.ac_end_time ? `<div><span class="font-semibold">AC End:</span> ${formatTime(event.ac_end_time)}</div>` : ''}
            </div>
            <div class="space-y-2">
              ${event.dismantling_duration_hours ? `<div><span class="font-semibold">Dismantling:</span> ${event.dismantling_duration_hours} hours</div>` : ''}
              ${event.special_instructions ? `<div><span class="font-semibold">Special Instructions:</span> ${event.special_instructions}</div>` : ''}
            </div>
          </div>
        </div>

        <!-- Crew Assignments -->
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-users mr-2"></i>Crew Assignments</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${(state.currentUser.role === 'sound_head' || state.currentUser.role === 'admin') ? `
            <div>
              <p class="font-semibold text-sm mb-2">Sound Crew:</p>
              ${soundCrew.length > 0 ? `
                <ul class="list-disc list-inside text-sm space-y-1 mb-2">
                  ${soundCrew.map(c => `<li>${c.name}</li>`).join('')}
                </ul>
              ` : '<p class="text-sm text-gray-500 mb-2">Not assigned</p>'}
              <button onclick="showSoundCrewAssignment(${event.id})" 
                class="text-sm text-blue-600 hover:text-blue-800">
                <i class="fas fa-edit mr-1"></i> Assign Crew
              </button>
            </div>
            ` : ''}
            
            ${(state.currentUser.role === 'technical_head' || state.currentUser.role === 'admin') ? `
            <div>
              <p class="font-semibold text-sm mb-2">Technical Officer:</p>
              ${techOfficer ? `
                <p class="text-sm mb-2">${techOfficer.name}</p>
              ` : '<p class="text-sm text-gray-500 mb-2">Not assigned</p>'}
              <button onclick="showTechnicalOfficerAssignment(${event.id})" 
                class="text-sm text-blue-600 hover:text-blue-800">
                <i class="fas fa-edit mr-1"></i> Assign Officer
              </button>
            </div>
            ` : ''}
            
            ${state.currentUser.role === 'vertical' ? `
            <div class="col-span-2">
              <p class="font-semibold text-sm mb-2">Assigned Crew:</p>
              <div class="space-y-1 text-sm">
                ${soundCrew.length > 0 ? `
                  <div>Sound Crew: ${soundCrew.map(c => c.name).join(', ')}</div>
                ` : ''}
                ${techOfficer ? `
                  <div>Technical Officer: ${techOfficer.name}</div>
                ` : ''}
                ${!soundCrew.length && !techOfficer ? '<p class="text-gray-500">No crew assigned yet</p>' : ''}
              </div>
            </div>
            ` : ''}
          </div>
        </div>
        
        ${event.attachments ? `
          <div class="border-t pt-6 mb-6">
            <h3 class="text-lg font-semibold mb-4 ncpa-blue"><i class="fas fa-paperclip mr-2"></i>Attachments</h3>
            <div class="space-y-2">
              ${(() => {
                try {
                  const attachments = typeof event.attachments === 'string' ? JSON.parse(event.attachments) : event.attachments;
                  return attachments.map((file, index) => `
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                      <div class="flex items-center gap-3">
                        <i class="fas fa-file text-blue-600"></i>
                        <span class="text-sm">${file.filename || 'File ' + (index + 1)}</span>
                        <span class="text-xs text-gray-500">${file.size ? (file.size / 1024).toFixed(1) + ' KB' : ''}</span>
                      </div>
                      <a href="${file.url}" download="${file.filename}" target="_blank"
                        class="text-blue-600 hover:text-blue-800">
                        <i class="fas fa-download"></i>
                      </a>
                    </div>
                  `).join('');
                } catch (e) {
                  return '<p class="text-sm text-gray-500">No attachments</p>';
                }
              })()}
            </div>
          </div>
        ` : ''}
        
        <div class="flex space-x-4 mt-8 pt-6 border-t">
          <button onclick="printEventSheet()" class="border border-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50">
            <i class="fas fa-print mr-2"></i> Print Event Sheet
          </button>
          <button onclick="printTechnicalSummary()" class="border border-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50">
            <i class="fas fa-clipboard-list mr-2"></i> Print Technical Summary
          </button>
        </div>
      </div>
    </main>
  `;
}

function renderCalendar() {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  // Get month name
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  
  // Get first day of month and number of days
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();
  
  // Create calendar grid
  let calendarHTML = '<div class="grid grid-cols-7 gap-2">';
  
  // Day headers
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  dayNames.forEach(day => {
    calendarHTML += `<div class="text-center font-semibold p-2 bg-secondary text-secondary rounded">${day}</div>`;
  });
  
  // Empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarHTML += '<div class="p-2 min-h-[100px] border border-gray-700 rounded bg-secondary"></div>';
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = day === now.getDate() && currentMonth === now.getMonth() && currentYear === now.getFullYear();
    
    // Find events for this day
    const dayEvents = state.events.filter(event => {
      if (event.event_date === dateStr) return true;
      
      // Check if date falls within show_dates range
      if (event.show_dates && event.show_dates.includes(' TO ')) {
        const [startDate, endDate] = event.show_dates.split(' TO ').map(d => {
          const [dd, mm, yyyy] = d.trim().split('-');
          return `${yyyy}-${mm}-${dd}`;
        });
        return dateStr >= startDate && dateStr <= endDate;
      }
      
      return false;
    });
    
    calendarHTML += `
      <div class="p-2 min-h-[100px] border ${isToday ? 'border-blue-500 bg-blue-950' : 'border-gray-700'} rounded hover:bg-card">
        <div class="font-semibold ${isToday ? 'text-blue-400' : 'text-secondary'} mb-1">${day}</div>
        ${dayEvents.map(event => `
          <div onclick="viewEvent(${event.id})" 
            class="text-xs p-1 mb-1 rounded cursor-pointer ${
              event.status === 'published' ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'
            } hover:opacity-80 truncate" 
            title="${event.event_title}">
            ${event.event_title.length > 15 ? event.event_title.substring(0, 15) + '...' : event.event_title}
          </div>
        `).join('')}
      </div>
    `;
  }
  
  calendarHTML += '</div>';
  
  return `
    <main class="p-8">
      <div class="bg-card rounded-lg shadow-lg p-8">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-primary">${monthNames[currentMonth]} ${currentYear}</h2>
          <div class="text-sm text-secondary">
            <span class="inline-block w-3 h-3 bg-green-900 rounded mr-1"></span> Published
            <span class="inline-block w-3 h-3 bg-yellow-900 rounded ml-3 mr-1"></span> Draft
          </div>
        </div>
        
        ${calendarHTML}
        
        <div class="mt-6 text-center text-sm text-secondary">
          <p>Click on any event to view details</p>
        </div>
      </div>
    </main>
  `;
}

function renderWeeklyPlanning() {
  return `
    <main class="p-8">
      <div class="bg-card rounded-lg shadow-lg p-8">
        <h2 class="text-2xl font-bold text-primary mb-4">Weekly Planning</h2>
        <p class="text-secondary">Coming in Part 3...</p>
      </div>
    </main>
  `;
}

function renderCrewManagement() {
  const isAdmin = state.currentUser.role === 'admin';
  
  return `
    <main class="container mx-auto px-4 py-8 max-w-6xl bg-gray-50 min-h-screen">
      <div class="bg-white rounded-lg shadow-lg p-8">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold ncpa-blue">Crew Management</h2>
          ${isAdmin ? `
            <div class="space-x-4">
              <button onclick="showAddSoundCrew()" class="ncpa-bg-blue text-white px-4 py-2 rounded-lg hover:bg-blue-900">
                <i class="fas fa-plus mr-2"></i> Add Sound Crew
              </button>
              <button onclick="showAddTechnicalOfficer()" class="ncpa-bg-blue text-white px-4 py-2 rounded-lg hover:bg-blue-900">
                <i class="fas fa-plus mr-2"></i> Add Technical Officer
              </button>
            </div>
          ` : ''}
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 class="text-lg font-semibold text-gray-800 mb-4"><i class="fas fa-volume-up mr-2"></i>Sound Crew</h3>
            ${state.soundCrew.length > 0 ? `
              <div class="space-y-2 mb-4">
                ${state.soundCrew.map(crew => `
                  <div class="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p class="font-semibold">${crew.name}</p>
                      <p class="text-sm text-gray-600">${crew.email || 'No email'}</p>
                      ${crew.phone ? `<p class="text-sm text-gray-600">${crew.phone}</p>` : ''}
                    </div>
                    ${(isAdmin || state.currentUser.role === 'sound_head') ? `
                      <button onclick="deleteSoundCrew(${crew.id})" 
                        class="text-red-600 hover:text-red-800 px-3 py-1">
                        <i class="fas fa-trash"></i>
                      </button>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            ` : '<p class="text-gray-500 mb-4">No sound crew members</p>'}
            ${(isAdmin || state.currentUser.role === 'sound_head') ? `
              <button onclick="showAddSoundCrew()" class="border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50">
                <i class="fas fa-plus mr-2"></i> Add Sound Crew
              </button>
            ` : ''}
          </div>
          
          <div>
            <h3 class="text-lg font-semibold text-gray-800 mb-4"><i class="fas fa-user-tie mr-2"></i>Technical Officers</h3>
            ${state.technicalOfficers.length > 0 ? `
              <div class="space-y-2 mb-4">
                ${state.technicalOfficers.map(officer => `
                  <div class="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p class="font-semibold">${officer.name}</p>
                      <p class="text-sm text-gray-600">${officer.email || 'No email'}</p>
                      ${officer.phone ? `<p class="text-sm text-gray-600">${officer.phone}</p>` : ''}
                    </div>
                    ${(isAdmin || state.currentUser.role === 'technical_head') ? `
                      <button onclick="deleteTechnicalOfficer(${officer.id})" 
                        class="text-red-600 hover:text-red-800 px-3 py-1">
                        <i class="fas fa-trash"></i>
                      </button>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            ` : '<p class="text-gray-500 mb-4">No technical officers</p>'}
            ${(isAdmin || state.currentUser.role === 'technical_head') ? `
              <button onclick="showAddTechnicalOfficer()" class="border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50">
                <i class="fas fa-plus mr-2"></i> Add Technical Officer
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    </main>
  `;
}

// ==================== EVENT HANDLERS ====================

function attachLoginHandlers() {
  const form = document.getElementById('login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');
    
    try {
      const result = await api.login(email, password);
      state.currentUser = result.user;
      state.currentView = 'dashboard';
      await loadInitialData();
      renderApp();
    } catch (error) {
      errorDiv.textContent = 'Invalid credentials. Please try again.';
      errorDiv.classList.remove('hidden');
    }
  });
}

function attachDashboardHandlers() {
  // Handlers are attached via onclick in HTML
}

function attachEventFormHandlers() {
  const form = document.getElementById('event-form');
  
  // Collect form data on any change
  form.addEventListener('change', (e) => {
    const formData = new FormData(form);
    for (let [key, value] of formData.entries()) {
      state.eventFormData[key] = value;
    }
    // Set vertical for vertical users
    if (state.currentUser.role === 'vertical') {
      state.eventFormData.vertical = state.currentUser.vertical_name;
    }
  });
}

function attachEventDetailHandlers() {
  // Handlers attached via onclick in HTML
}

function attachCalendarHandlers() {
  // Calendar handlers
}

function attachCrewManagementHandlers() {
  // Crew management handlers
}

// ==================== NAVIGATION FUNCTIONS ====================

function navigateTo(view) {
  state.previousView = state.currentView;
  state.currentView = view;
  if (view === 'event-create') {
    state.eventFormData = { vertical: state.currentUser.vertical_name };
    state.eventFormStep = 1;
  }
  renderApp();
}

async function viewEvent(eventId) {
  try {
    const result = await api.getEvent(eventId);
    state.currentEvent = result;
    state.previousView = state.currentView;
    state.currentView = 'event-detail';
    renderApp();
  } catch (error) {
    alert('Error loading event: ' + error.message);
  }
}

function editEvent(eventId) {
  state.eventFormData = { ...state.currentEvent.event };
  state.eventFormStep = 1;
  state.currentView = 'event-edit';
  renderApp();
}

async function handleLogout() {
  try {
    await api.logout();
    state.currentUser = null;
    state.events = [];
    state.currentView = 'login';
    renderApp();
  } catch (error) {
    console.error('Logout error:', error);
  }
}

// ==================== FORM NAVIGATION ====================

function nextStep() {
  // Collect current step data
  const form = document.getElementById('event-form');
  if (!form) return;
  
  const formData = new FormData(form);
  for (let [key, value] of formData.entries()) {
    state.eventFormData[key] = value || null;
  }
  
  // Set vertical for vertical users
  if (state.currentUser.role === 'vertical') {
    state.eventFormData.vertical = state.currentUser.vertical_name;
  }
  
  // Validate step 1 (required fields)
  if (state.eventFormStep === 1) {
    if (!state.eventFormData.event_title || !state.eventFormData.event_date || !state.eventFormData.venue_name) {
      alert('Please fill in all required fields (Event Title, Date, Venue)');
      return;
    }
    
    // Check if event date is in the past
    const eventDate = new Date(state.eventFormData.event_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (eventDate < today) {
      const confirmPast = confirm('⚠️ Warning: Event date is in the past. Do you want to continue?');
      if (!confirmPast) {
        return;
      }
    }
  }
  
  console.log('Moving to next step. Current form data:', state.eventFormData);
  
  state.eventFormStep++;
  renderApp();
  window.scrollTo(0, 0);
}

function prevStep() {
  // Collect current step data
  const form = document.getElementById('event-form');
  if (form) {
    const formData = new FormData(form);
    for (let [key, value] of formData.entries()) {
      state.eventFormData[key] = value || null;
    }
  }
  
  state.eventFormStep--;
  renderApp();
  window.scrollTo(0, 0);
}

async function saveEvent(status) {
  // Use state.eventFormData which has all steps' data
  const data = { ...state.eventFormData };
  
  // Set status
  data.status = status;
  
  // Set vertical for vertical users
  if (state.currentUser.role === 'vertical') {
    data.vertical = state.currentUser.vertical_name;
  }
  
  // Add attachments from state
  if (state.eventFormData.attachments && state.eventFormData.attachments.length > 0) {
    data.attachments = JSON.stringify(state.eventFormData.attachments);
  }
  
  // Validate required fields (after vertical is set)
  if (!data.event_title || !data.event_date || !data.venue_name) {
    alert('Please fill in all required fields: Event Title, Date, and Venue');
    console.error('Validation failed:', { 
      title: data.event_title, 
      date: data.event_date, 
      venue: data.venue_name,
      allData: data
    });
    return;
  }
  
  console.log('Saving event with data:', data);
  
  try {
    if (state.currentView === 'event-edit' && state.currentEvent) {
      await api.updateEvent(state.currentEvent.event.id, data);
      alert(`Event ${status === 'draft' ? 'saved as draft' : 'published'} successfully!`);
    } else {
      const result = await api.createEvent(data);
      alert(`Event ${status === 'draft' ? 'saved as draft' : 'published'} successfully! Record ID: ${result.record_id}`);
    }
    
    state.eventFormData = {};
    state.eventFormStep = 1;
    await loadEvents();
    navigateTo('dashboard');
  } catch (error) {
    console.error('Save error:', error);
    const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
    alert('Error saving event: ' + errorMsg);
  }
}

// ==================== CREW ASSIGNMENT ====================

async function showSoundCrewAssignment(eventId) {
  const event = state.currentEvent.event;
  const assignedIds = state.currentEvent.sound_crew.map(c => c.id);
  
  const html = `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" id="crew-modal">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <h3 class="text-xl font-bold mb-4">Assign Sound Crew</h3>
        <form id="crew-assign-form">
          <div class="space-y-2 mb-6 max-h-96 overflow-y-auto">
            ${state.soundCrew.map(crew => `
              <label class="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                <input type="checkbox" name="crew_ids" value="${crew.id}" 
                  ${assignedIds.includes(crew.id) ? 'checked' : ''}
                  class="mr-3">
                <div>
                  <p class="font-semibold">${crew.name}</p>
                  <p class="text-sm text-gray-600">${crew.email || ''}</p>
                </div>
              </label>
            `).join('')}
          </div>
          <div class="flex space-x-4">
            <button type="button" onclick="closeModal()" 
              class="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" 
              class="flex-1 ncpa-bg-blue text-white px-4 py-2 rounded-lg hover:bg-blue-900">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', html);
  
  document.getElementById('crew-assign-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const crewIds = formData.getAll('crew_ids').map(id => parseInt(id));
    
    try {
      await api.assignSoundCrew(eventId, crewIds);
      closeModal();
      await viewEvent(eventId);
    } catch (error) {
      alert('Error assigning crew: ' + error.message);
    }
  });
}

async function showTechnicalOfficerAssignment(eventId) {
  const assignedId = state.currentEvent.technical_officer?.id;
  
  const html = `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" id="crew-modal">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <h3 class="text-xl font-bold mb-4">Assign Technical Officer</h3>
        <form id="officer-assign-form">
          <div class="space-y-2 mb-6">
            <label class="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
              <input type="radio" name="officer_id" value="" 
                ${!assignedId ? 'checked' : ''}
                class="mr-3">
              <span>None</span>
            </label>
            ${state.technicalOfficers.map(officer => `
              <label class="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                <input type="radio" name="officer_id" value="${officer.id}" 
                  ${assignedId === officer.id ? 'checked' : ''}
                  class="mr-3">
                <div>
                  <p class="font-semibold">${officer.name}</p>
                  <p class="text-sm text-gray-600">${officer.email || ''}</p>
                </div>
              </label>
            `).join('')}
          </div>
          <div class="flex space-x-4">
            <button type="button" onclick="closeModal()" 
              class="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" 
              class="flex-1 ncpa-bg-blue text-white px-4 py-2 rounded-lg hover:bg-blue-900">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', html);
  
  document.getElementById('officer-assign-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const officerId = formData.get('officer_id') ? parseInt(formData.get('officer_id')) : null;
    
    try {
      await api.assignTechnicalOfficer(eventId, officerId);
      closeModal();
      await viewEvent(eventId);
    } catch (error) {
      alert('Error assigning officer: ' + error.message);
    }
  });
}


function showAddSoundCrew() {
  const html = `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" id="add-crew-modal">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <h3 class="text-xl font-bold mb-4">Add Sound Crew Member</h3>
        <form id="add-crew-form">
          <div class="space-y-4 mb-6">
            <div>
              <label class="block text-sm font-medium mb-2">Name *</label>
              <input type="text" name="name" required class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">Email</label>
              <input type="email" name="email" class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">Phone</label>
              <input type="tel" name="phone" class="w-full px-4 py-2 border rounded-lg">
            </div>
          </div>
          <div class="flex space-x-4">
            <button type="button" onclick="closeModal()" class="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" class="flex-1 ncpa-bg-blue text-white px-4 py-2 rounded-lg hover:bg-blue-900">
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
  
  document.getElementById('add-crew-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
      await api.addSoundCrew(data);
      closeModal();
      await loadInitialData();
      navigateTo('crew-management');
    } catch (error) {
      alert('Error adding crew member: ' + error.message);
    }
  });
}

function showAddTechnicalOfficer() {
  const html = `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" id="add-crew-modal">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <h3 class="text-xl font-bold mb-4">Add Technical Officer</h3>
        <form id="add-officer-form">
          <div class="space-y-4 mb-6">
            <div>
              <label class="block text-sm font-medium mb-2">Name *</label>
              <input type="text" name="name" required class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">Email</label>
              <input type="email" name="email" class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">Phone</label>
              <input type="tel" name="phone" class="w-full px-4 py-2 border rounded-lg">
            </div>
          </div>
          <div class="flex space-x-4">
            <button type="button" onclick="closeModal()" class="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" class="flex-1 ncpa-bg-blue text-white px-4 py-2 rounded-lg hover:bg-blue-900">
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
  
  document.getElementById('add-officer-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
      await api.addTechnicalOfficer(data);
      closeModal();
      await loadInitialData();
      navigateTo('crew-management');
    } catch (error) {
      alert('Error adding technical officer: ' + error.message);
    }
  });
}

async function deleteSoundCrew(crewId) {
  if (!confirm('Are you sure you want to delete this sound crew member?')) {
    return;
  }
  
  try {
    // Call API to mark as inactive
    await axios.put(`/api/crew/sound/${crewId}`, { active: 0 });
    await loadInitialData();
    navigateTo('crew-management');
  } catch (error) {
    alert('Error deleting sound crew: ' + error.message);
  }
}

async function deleteTechnicalOfficer(officerId) {
  if (!confirm('Are you sure you want to delete this technical officer?')) {
    return;
  }
  
  try {
    // Call API to mark as inactive
    await axios.put(`/api/crew/technical/${officerId}`, { active: 0 });
    await loadInitialData();
    navigateTo('crew-management');
  } catch (error) {
    alert('Error deleting technical officer: ' + error.message);
  }
}


function closeModal() {
  const modal = document.getElementById('crew-modal') || document.getElementById('add-crew-modal');
  if (modal) modal.remove();
}

// ==================== FILTERS ====================

async function applyFilters() {
  const search = document.getElementById('filter-search').value;
  const eventDate = document.getElementById('filter-event-date').value;
  const venue = document.getElementById('filter-venue').value;
  const vertical = document.getElementById('filter-vertical').value;
  
  const filters = {};
  if (search) filters.search = search;
  if (eventDate) filters.event_date = eventDate;
  if (venue) filters.venue = venue;
  if (vertical) filters.vertical = vertical;
  
  state.activeFilters = filters;
  await loadEvents(filters);
  renderApp();
}

async function clearFilters() {
  state.activeFilters = {};
  await loadEvents({});
  renderApp();
}

// ==================== PRINT FUNCTIONS ====================

function printEventSheet() {
  window.print();
}

function printTechnicalSummary() {
  window.print();
}

function changeCalendarView(view) {
  alert(`Calendar ${view} view coming soon`);
}

// ==================== DATA LOADING ====================

async function loadInitialData() {
  try {
    const [verticals, venues, soundCrew, technicalOfficers] = await Promise.all([
      api.getVerticals(),
      api.getVenues(),
      api.getSoundCrew(),
      api.getTechnicalOfficers()
    ]);
    
    state.verticals = verticals.verticals;
    state.venues = venues.venues;
    state.soundCrew = soundCrew.crew;
    state.technicalOfficers = technicalOfficers.officers;
    
    await loadEvents();
  } catch (error) {
    console.error('Error loading initial data:', error);
  }
}

async function loadEvents(filters = {}) {
  try {
    const result = await api.getEvents(filters);
    state.events = result.events;
  } catch (error) {
    console.error('Error loading events:', error);
  }
}

// ==================== INITIALIZATION ====================

function toggleCalendarDropdown() {
  const submenu = document.getElementById('calendar-submenu');
  if (submenu) {
    submenu.classList.toggle('hidden');
  }
}

async function logout() {
  try {
    await api.logout();
    state.currentUser = null;
    state.currentView = 'login';
    renderApp();
  } catch (error) {
    console.error('Logout error:', error);
    // Force logout even on error
    state.currentUser = null;
    state.currentView = 'login';
    renderApp();
  }
}

async function init() {
  try {
    const result = await api.getMe();
    state.currentUser = result.user;
    state.currentView = 'dashboard';
    await loadInitialData();
  } catch (error) {
    state.currentUser = null;
    state.currentView = 'login';
  }
  
  renderApp();
}

// Start the app
init();
