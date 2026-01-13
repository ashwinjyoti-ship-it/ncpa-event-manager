// Cloudflare bindings
export type Bindings = {
  DB: D1Database;
  R2: R2Bucket;
}

// User roles
export type UserRole = 'vertical' | 'sound_head' | 'technical_head' | 'admin';

// Event status
export type EventStatus = 'draft' | 'published';

// Verticals (from Excel)
export const VERTICALS = [
  'Indian Music',
  'Dance',
  'International Music',
  'Western Music',
  'Corporate Shows',
  'Theatre',
  'Library',
  'Others'
] as const;

export type Vertical = typeof VERTICALS[number];

// Venues (16 from original spec)
export const VENUES = [
  'JBT',
  'TATA',
  'TET',
  'LT',
  'GDT',
  'SVR',
  'TATA GRD',
  'OAP',
  'TATA Foyer',
  'JBT Foyer',
  'JBT Museum',
  'WEST 1',
  'Elev Block',
  'TET Foyer',
  'TET GRD',
  'SNK GARD'
] as const;

export type Venue = typeof VENUES[number];

// User interface
export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: UserRole;
  vertical_name: string | null;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

// Event interface (all 56 Excel fields + system fields)
export interface Event {
  id: number;
  record_id: string;
  status: EventStatus;
  
  // Basic Event Information
  event_date: string;
  week_day: string | null;
  event_title: string;
  event_description: string | null;
  
  // Multi-day Event Settings
  show_end_date: string | null;
  rehearsal_dates: string | null;
  show_dates: string | null;
  
  // Venue & Timing
  venue_name: string;
  start_time: string | null;
  end_time: string | null;
  event_duration_minutes: number | null;
  
  // Event Categorization
  vertical: string;
  event_type: string | null;
  collaboration_details: string | null;
  vertical_event_contact: string | null;
  
  // Technical Requirements - Sound
  sound_requirements: string | null;
  sound_call_time: string | null;
  sound_check_time: string | null;
  
  // Technical Requirements - Lighting
  light_requirement: string | null;
  light_call_time: string | null;
  light_setup_instructions: string | null;
  
  // Technical Requirements - Stage
  stage_configuration: string | null;
  stage_props_furniture: string | null;
  stage_special_instructions: string | null;
  stage_call_time: string | null;
  
  // Schedule & Logistics
  setup_start_time: string | null;
  ac_start_time: string | null;
  ac_end_time: string | null;
  dismantling_duration_hours: number | null;
  
  // Facilities
  green_rooms_required: string | null;
  green_rooms_ready_time: string | null;
  green_room_amenities: string | null;
  foyer_requirements: string | null;
  
  // Staffing
  ushers_required: string | null;
  ushers_count: number | null;
  ushers_call_time: string | null;
  photographer: string | null;
  photographer_coverage: string | null;
  loaders_required: number | null;
  loaders_call_time: string | null;
  
  // Recording
  audio_recording: string | null;
  video_recording: string | null;
  no_of_camera_setup: number | null;
  
  // Catering
  catering_required: string | null;
  catering_provider: string | null;
  catering_before_show: string | null;
  catering_interval: string | null;
  catering_backstage: string | null;
  interval: string | null;
  
  // Logistics
  parking_requirements: string | null;
  transportation_notes: string | null;
  security_notes: string | null;
  housekeeping_instructions: string | null;
  
  // Special Equipment
  piano_required: string | null;
  piano_tuning_time: string | null;
  special_equipment_list: string | null;
  special_instructions: string | null;
  
  // System fields
  created_by: number;
  created_at: string;
  updated_at: string;
}

// Sound Crew
export interface SoundCrew {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  active: number;
  created_at: string;
}

// Technical Officer
export interface TechnicalOfficer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  active: number;
  created_at: string;
}

// Attachment
export interface Attachment {
  id: number;
  event_id: number;
  file_name: string;
  file_type: 'pdf' | 'word' | 'excel' | 'url';
  file_url: string;
  file_size: number | null;
  uploaded_at: string;
  uploaded_by: number;
}

// Session user (stored in cookie/localStorage)
export interface SessionUser {
  id: number;
  email: string;
  role: UserRole;
  vertical_name: string | null;
  full_name: string | null;
}
