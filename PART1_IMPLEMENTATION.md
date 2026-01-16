# Part 1 Implementation: Dark Theme + Sidebar Navigation

## Changes Made:

### 1. New Sidebar Navigation Function
```javascript
function renderSidebar() {
  const user = state.currentUser;
  const currentView = state.currentView;
  
  return `
    <div class="w-64 bg-secondary h-screen fixed left-0 top-0 flex flex-col">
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
        <div class="relative" id="calendar-dropdown">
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
        
        <button onclick="navigateTo('event-create')" 
          class="w-full text-left px-4 py-3 rounded-lg ${currentView === 'event-create' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition">
          <i class="fas fa-plus mr-3"></i> New Event
        </button>
        
        <button onclick="navigateTo('crew-management')" 
          class="w-full text-left px-4 py-3 rounded-lg ${currentView === 'crew-management' ? 'bg-card text-primary' : 'text-secondary hover:bg-card hover:text-primary'} transition">
          <i class="fas fa-users mr-3"></i> Crew
        </button>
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
```

### 2. Update renderApp to use sidebar layout
- Add margin-left for content area
- Wrap content in flex container
- Include sidebar in all authenticated views

### 3. Add calendar dropdown toggle function
```javascript
function toggleCalendarDropdown() {
  const submenu = document.getElementById('calendar-submenu');
  submenu.classList.toggle('hidden');
}
```

### 4. Update login view for dark theme
- Dark background
- Card styling updated

### 5. Map 'calendar' view to 'calendar-monthly' as default

## Files Modified:
- app.js: renderSidebar(), renderApp(), toggleCalendarDropdown()
- index.tsx: Dark theme CSS variables (already done)

## Testing:
- All navigation buttons work
- Calendar dropdown expands/collapses
- Active state highlighting works
- Logout functional
