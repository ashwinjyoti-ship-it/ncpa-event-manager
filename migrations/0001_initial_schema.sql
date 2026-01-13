-- Users table (Verticals, Sound Head, Technical Head)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('vertical', 'sound_head', 'technical_head', 'admin')),
  vertical_name TEXT, -- Only for vertical role: 'Indian Music', 'Dance', etc.
  full_name TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Events table (All Excel fields + system fields)
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  record_id TEXT UNIQUE NOT NULL, -- NCPA-YYYY-MM-DD-NNN
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
  
  -- Basic Event Information
  event_date DATE NOT NULL,
  week_day TEXT,
  event_title TEXT NOT NULL,
  event_description TEXT,
  
  -- Multi-day Event Settings
  show_end_date DATE,
  rehearsal_dates TEXT, -- Comma-separated
  show_dates TEXT, -- Comma-separated
  
  -- Venue & Timing
  venue_name TEXT NOT NULL,
  start_time TIME,
  end_time TIME,
  event_duration_minutes INTEGER,
  
  -- Event Categorization
  vertical TEXT NOT NULL,
  event_type TEXT,
  collaboration_details TEXT,
  vertical_event_contact TEXT,
  
  -- Technical Requirements - Sound
  sound_requirements TEXT,
  sound_call_time TIME,
  sound_check_time TIME,
  
  -- Technical Requirements - Lighting
  light_requirement TEXT,
  light_call_time TIME,
  light_setup_instructions TEXT,
  
  -- Technical Requirements - Stage
  stage_configuration TEXT,
  stage_props_furniture TEXT,
  stage_special_instructions TEXT,
  stage_call_time TIME,
  
  -- Schedule & Logistics
  setup_start_time TIME,
  ac_start_time TIME,
  ac_end_time TIME,
  dismantling_duration_hours REAL,
  
  -- Facilities
  green_rooms_required TEXT CHECK(green_rooms_required IN ('Yes', 'No', '')),
  green_rooms_ready_time TIME,
  green_room_amenities TEXT,
  foyer_requirements TEXT,
  
  -- Staffing
  ushers_required TEXT CHECK(ushers_required IN ('Yes', 'No', '')),
  ushers_count INTEGER,
  ushers_call_time TIME,
  photographer TEXT,
  photographer_coverage TEXT,
  loaders_required INTEGER,
  loaders_call_time TIME,
  
  -- Recording
  audio_recording TEXT,
  video_recording TEXT,
  no_of_camera_setup INTEGER,
  
  -- Catering
  catering_required TEXT CHECK(catering_required IN ('Yes', 'No', '')),
  catering_provider TEXT,
  catering_before_show TEXT,
  catering_interval TEXT,
  catering_backstage TEXT,
  interval TEXT CHECK(interval IN ('Yes', 'No', '')),
  
  -- Logistics
  parking_requirements TEXT,
  transportation_notes TEXT,
  security_notes TEXT,
  housekeeping_instructions TEXT,
  
  -- Special Equipment
  piano_required TEXT,
  piano_tuning_time TIME,
  special_equipment_list TEXT,
  special_instructions TEXT,
  
  -- System fields
  created_by INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Sound Crew Master
CREATE TABLE IF NOT EXISTS sound_crew (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Technical Officers Master
CREATE TABLE IF NOT EXISTS technical_officers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Event Sound Crew Assignments (Many-to-Many)
CREATE TABLE IF NOT EXISTS event_sound_crew (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  crew_id INTEGER NOT NULL,
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  assigned_by INTEGER NOT NULL,
  
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (crew_id) REFERENCES sound_crew(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_by) REFERENCES users(id),
  UNIQUE(event_id, crew_id)
);

-- Event Technical Officer Assignments (One-to-One per event)
CREATE TABLE IF NOT EXISTS event_technical_officers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  officer_id INTEGER NOT NULL,
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  assigned_by INTEGER NOT NULL,
  
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (officer_id) REFERENCES technical_officers(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_by) REFERENCES users(id),
  UNIQUE(event_id)
);

-- Attachments table
CREATE TABLE IF NOT EXISTS attachments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL, -- 'pdf', 'word', 'excel', 'url'
  file_url TEXT NOT NULL, -- R2 URL or external URL
  file_size INTEGER, -- In bytes, NULL for URLs
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  uploaded_by INTEGER NOT NULL,
  
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_vertical ON events(vertical);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_venue ON events(venue_name);
CREATE INDEX IF NOT EXISTS idx_events_record_id ON events(record_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_event_sound_crew_event ON event_sound_crew(event_id);
CREATE INDEX IF NOT EXISTS idx_event_tech_officer_event ON event_technical_officers(event_id);
CREATE INDEX IF NOT EXISTS idx_attachments_event ON attachments(event_id);
