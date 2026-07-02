-- Pre-seeded test accounts
-- Password for all accounts: 'password123' (hashed using bcrypt-like simple hash for demo)
-- In production, use proper bcrypt hashing

-- Admin account
INSERT OR IGNORE INTO users (id, email, password_hash, role, full_name, vertical_name) VALUES 
  (1, 'admin@ncpa.com', '$2a$10$dummyhash_admin1234', 'admin', 'NCPA Administrator', NULL);

-- Vertical accounts (1 per vertical)
INSERT OR IGNORE INTO users (id, email, password_hash, role, full_name, vertical_name) VALUES 
  (2, 'vertical-indianmusic@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'Indian Music Curator', 'Indian Music'),
  (3, 'vertical-dance@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'Dance Curator', 'Dance'),
  (4, 'vertical-internationalmusic@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'International Music Curator', 'International Music'),
  (5, 'vertical-westernmusic@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'Western Music Curator', 'Western Music'),
  (6, 'vertical-corporateshows@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'Corporate Shows Curator', 'Corporate Shows'),
  (7, 'vertical-theatre@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'Theatre Curator', 'Theatre'),
  (8, 'vertical-library@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'Library Curator', 'Library'),
  (9, 'vertical-others@ncpa.com', '$2a$10$dummyhash_admin1234', 'vertical', 'Others Curator', 'Others');

-- Technical team accounts
INSERT OR IGNORE INTO users (id, email, password_hash, role, full_name, vertical_name) VALUES 
  (10, 'soundhead@ncpa.com', '$2a$10$dummyhash_admin1234', 'sound_head', 'Sound Head', NULL),
  (11, 'techhead@ncpa.com', '$2a$10$dummyhash_admin1234', 'technical_head', 'Technical Head', NULL);

-- Sound Crew Master Data
INSERT OR IGNORE INTO sound_crew (name, email, phone) VALUES 
  ('Rajesh Kumar', 'rajesh.kumar@ncpa.com', '+91-98765-43210'),
  ('Amit Sharma', 'amit.sharma@ncpa.com', '+91-98765-43211'),
  ('Priya Patel', 'priya.patel@ncpa.com', '+91-98765-43212'),
  ('Suresh Menon', 'suresh.menon@ncpa.com', '+91-98765-43213'),
  ('Deepak Singh', 'deepak.singh@ncpa.com', '+91-98765-43214'),
  ('Anita Desai', 'anita.desai@ncpa.com', '+91-98765-43215');

-- Technical Officers Master Data
INSERT OR IGNORE INTO technical_officers (name, email, phone) VALUES 
  ('Vikram Mehta', 'vikram.mehta@ncpa.com', '+91-98765-43220'),
  ('Sanjay Gupta', 'sanjay.gupta@ncpa.com', '+91-98765-43221'),
  ('Kavita Rao', 'kavita.rao@ncpa.com', '+91-98765-43222'),
  ('Ramesh Iyer', 'ramesh.iyer@ncpa.com', '+91-98765-43223');

-- Sample Events
INSERT OR IGNORE INTO events (
  id, record_id, status, event_date, week_day, event_title, event_description,
  venue_name, start_time, end_time, event_duration_minutes,
  vertical, event_type, vertical_event_contact,
  sound_requirements, light_requirement, stage_configuration,
  created_by
) VALUES 
  (
    1, 'NCPA-2026-01-15-001', 'published', '2026-01-15', 'Thursday',
    'Classical Indian Vocal Concert', 'An evening of Hindustani classical music featuring renowned artists.',
    'JBT', '19:00:00', '21:00:00', 120,
    'Indian Music', 'Concert', 'Ravi Shankar - ravi@ncpa.com',
    'Tabla microphones, Sitar pickup system, Wireless handheld mics',
    'NCPA Basic', 'Traditional carpet setup, Low seating arrangement',
    2
  ),
  (
    2, 'NCPA-2026-01-16-001', 'published', '2026-01-16', 'Friday',
    'Contemporary Dance Workshop', 'Three-day intensive workshop on contemporary dance techniques.',
    'TATA', '10:00:00', '17:00:00', 420,
    'Dance', 'Workshop', 'Priya Menon - priya@ncpa.com',
    'Wireless microphones, Stage monitors, Background music system',
    'Additional Required', 'Dance floor setup with mirrors, Props storage area',
    3
  ),
  (
    3, 'NCPA-2026-01-20-001', 'draft', '2026-01-20', 'Tuesday',
    'Piano Recital Series', 'Monthly piano recital featuring young talents.',
    'LT', '18:30:00', '20:00:00', 90,
    'Western Music', 'Recital', 'James DSouza - james@ncpa.com',
    'Piano microphones, Monitor setup',
    'NCPA Basic', 'Concert stage with Yamaha grand piano',
    5
  );

-- Sample crew assignments
INSERT OR IGNORE INTO event_sound_crew (event_id, crew_id, assigned_by) VALUES 
  (1, 1, 10),
  (1, 2, 10),
  (2, 3, 10),
  (2, 4, 10);

-- Sample technical officer assignments
INSERT OR IGNORE INTO event_technical_officers (event_id, officer_id, assigned_by) VALUES 
  (1, 1, 11),
  (2, 2, 11);
