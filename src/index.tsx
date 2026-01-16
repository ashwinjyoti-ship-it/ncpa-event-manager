import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serveStatic } from 'hono/cloudflare-workers';
import { Bindings, SessionUser, Event, SoundCrew, TechnicalOfficer } from './types';
import { 
  authenticateUser, 
  getCurrentUser, 
  setSession, 
  clearSession, 
  requireAuth,
  requireRole 
} from './auth';
import { 
  generateRecordId, 
  getDayOfWeek, 
  canEditEvent, 
  canViewEvent 
} from './utils';

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS for API routes
app.use('/api/*', cors());

// Serve static files
app.use('/static/*', serveStatic({ root: '.' }));

// ==================== AUTH ROUTES ====================

// Login
app.post('/api/auth/login', async (c) => {
  const { email, password } = await c.req.json();
  
  const user = await authenticateUser(c, email, password);
  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }
  
  setSession(c, user);
  return c.json({ user });
});

// Logout
app.post('/api/auth/logout', async (c) => {
  clearSession(c);
  return c.json({ success: true });
});

// Get current user
app.get('/api/auth/me', async (c) => {
  const user = await getCurrentUser(c);
  if (!user) {
    return c.json({ error: 'Not authenticated' }, 401);
  }
  return c.json({ user });
});

// ==================== EVENT ROUTES ====================

// Get all events (filtered by user permissions)
app.get('/api/events', requireAuth, async (c) => {
  const user = c.get('user') as SessionUser;
  const db = c.env.DB;
  
  const { search, vertical, venue, event_date } = c.req.query();
  
  let query = 'SELECT * FROM events WHERE 1=1';
  const params: any[] = [];
  
  // Filter by status and visibility
  if (user.role === 'vertical') {
    // Verticals see: their published events + their own drafts
    query += ' AND ((status = ? AND vertical = ?) OR (status = ? AND created_by = ?))';
    params.push('published', user.vertical_name, 'draft', user.id);
  } else {
    // Technical users see only published events
    query += ' AND status = ?';
    params.push('published');
  }
  
  // Search by show name
  if (search) {
    query += ' AND event_title LIKE ?';
    params.push(`%${search}%`);
  }
  
  // Additional filters
  if (vertical) {
    query += ' AND vertical = ?';
    params.push(vertical);
  }
  if (venue) {
    query += ' AND venue_name = ?';
    params.push(venue);
  }
  if (event_date) {
    query += ' AND event_date = ?';
    params.push(event_date);
  }
  
  query += ' ORDER BY event_date DESC, start_time DESC';
  
  const result = await db.prepare(query).bind(...params).all<Event>();
  
  return c.json({ events: result.results || [] });
});

// Get single event with crew assignments
app.get('/api/events/:id', requireAuth, async (c) => {
  const user = c.get('user') as SessionUser;
  const db = c.env.DB;
  const eventId = c.req.param('id');
  
  const event = await db.prepare('SELECT * FROM events WHERE id = ?')
    .bind(eventId).first<Event>();
  
  if (!event) {
    return c.json({ error: 'Event not found' }, 404);
  }
  
  // Check visibility
  if (!canViewEvent(user.role, user.vertical_name, event.status, event.vertical, event.created_by, user.id)) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  
  // Get sound crew assignments
  const soundCrew = await db.prepare(`
    SELECT sc.* FROM sound_crew sc
    JOIN event_sound_crew esc ON sc.id = esc.crew_id
    WHERE esc.event_id = ?
  `).bind(eventId).all<SoundCrew>();
  
  // Get technical officer assignment
  const techOfficer = await db.prepare(`
    SELECT toff.* FROM technical_officers toff
    JOIN event_technical_officers eto ON toff.id = eto.officer_id
    WHERE eto.event_id = ?
  `).bind(eventId).first<TechnicalOfficer>();
  
  // Get attachments
  const attachments = await db.prepare(
    'SELECT * FROM attachments WHERE event_id = ?'
  ).bind(eventId).all();
  
  return c.json({
    event,
    sound_crew: soundCrew.results || [],
    technical_officer: techOfficer || null,
    attachments: attachments.results || []
  });
});

// Create event
app.post('/api/events', requireRole('vertical', 'admin'), async (c) => {
  const user = c.get('user') as SessionUser;
  const db = c.env.DB;
  const data = await c.req.json();
  
  // Generate record ID
  const recordId = await generateRecordId(c, data.event_date);
  
  // Calculate week day
  const weekDay = getDayOfWeek(data.event_date);
  
  // Validate vertical permission
  if (user.role === 'vertical' && data.vertical !== user.vertical_name) {
    return c.json({ error: 'Cannot create events for other verticals' }, 403);
  }
  
  // Insert event
  const result = await db.prepare(`
    INSERT INTO events (
      record_id, status, event_date, week_day, event_title, event_description,
      show_end_date, rehearsal_dates, show_dates,
      venue_name, start_time, end_time, event_duration_minutes,
      vertical, event_type, collaboration_details, vertical_event_contact, program_officer,
      sound_requirements, sound_call_time, sound_check_time,
      light_requirement, light_call_time, light_setup_instructions,
      stage_configuration, stage_props_furniture, stage_special_instructions, stage_call_time,
      setup_start_time, ac_start_time, ac_end_time, dismantling_duration_hours,
      green_rooms_required, green_rooms_ready_time, green_room_amenities, foyer_requirements,
      ushers_required, ushers_count, ushers_call_time, photographer, photographer_coverage,
      loaders_required, loaders_call_time,
      audio_recording, video_recording, no_of_camera_setup,
      catering_required, catering_provider, catering_before_show, catering_interval,
      catering_backstage, interval,
      parking_requirements, transportation_notes, security_notes, housekeeping_instructions,
      piano_required, piano_tuning_time, special_equipment_list, special_instructions,
      created_by, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    )
  `).bind(
    recordId, data.status || 'draft', data.event_date, weekDay, data.event_title, data.event_description,
    data.show_end_date, data.rehearsal_dates, data.show_dates,
    data.venue_name, data.start_time, data.end_time, data.event_duration_minutes,
    data.vertical, data.event_type, data.collaboration_details, data.vertical_event_contact, data.program_officer,
    data.sound_requirements, data.sound_call_time, data.sound_check_time,
    data.light_requirement, data.light_call_time, data.light_setup_instructions,
    data.stage_configuration, data.stage_props_furniture, data.stage_special_instructions, data.stage_call_time,
    data.setup_start_time, data.ac_start_time, data.ac_end_time, data.dismantling_duration_hours,
    data.green_rooms_required, data.green_rooms_ready_time, data.green_room_amenities, data.foyer_requirements,
    data.ushers_required, data.ushers_count, data.ushers_call_time, data.photographer, data.photographer_coverage,
    data.loaders_required, data.loaders_call_time,
    data.audio_recording, data.video_recording, data.no_of_camera_setup,
    data.catering_required, data.catering_provider, data.catering_before_show, data.catering_interval,
    data.catering_backstage, data.interval,
    data.parking_requirements, data.transportation_notes, data.security_notes, data.housekeeping_instructions,
    data.piano_required, data.piano_tuning_time, data.special_equipment_list, data.special_instructions,
    user.id
  ).run();
  
  return c.json({ 
    success: true, 
    event_id: result.meta.last_row_id,
    record_id: recordId
  });
});

// Update event
app.put('/api/events/:id', requireAuth, async (c) => {
  const user = c.get('user') as SessionUser;
  const db = c.env.DB;
  const eventId = c.req.param('id');
  const data = await c.req.json();
  
  // Get existing event
  const event = await db.prepare('SELECT * FROM events WHERE id = ?')
    .bind(eventId).first<Event>();
  
  if (!event) {
    return c.json({ error: 'Event not found' }, 404);
  }
  
  // Check permission
  if (!canEditEvent(user.role, user.vertical_name, event.vertical)) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  
  // Recalculate week day if date changed
  const weekDay = data.event_date ? getDayOfWeek(data.event_date) : event.week_day;
  
  // Update event
  await db.prepare(`
    UPDATE events SET
      status = ?, event_date = ?, week_day = ?, event_title = ?, event_description = ?,
      show_end_date = ?, rehearsal_dates = ?, show_dates = ?,
      venue_name = ?, start_time = ?, end_time = ?, event_duration_minutes = ?,
      vertical = ?, event_type = ?, collaboration_details = ?, vertical_event_contact = ?, program_officer = ?,
      sound_requirements = ?, sound_call_time = ?, sound_check_time = ?,
      light_requirement = ?, light_call_time = ?, light_setup_instructions = ?,
      stage_configuration = ?, stage_props_furniture = ?, stage_special_instructions = ?, stage_call_time = ?,
      setup_start_time = ?, ac_start_time = ?, ac_end_time = ?, dismantling_duration_hours = ?,
      green_rooms_required = ?, green_rooms_ready_time = ?, green_room_amenities = ?, foyer_requirements = ?,
      ushers_required = ?, ushers_count = ?, ushers_call_time = ?, photographer = ?, photographer_coverage = ?,
      loaders_required = ?, loaders_call_time = ?,
      audio_recording = ?, video_recording = ?, no_of_camera_setup = ?,
      catering_required = ?, catering_provider = ?, catering_before_show = ?, catering_interval = ?,
      catering_backstage = ?, interval = ?,
      parking_requirements = ?, transportation_notes = ?, security_notes = ?, housekeeping_instructions = ?,
      piano_required = ?, piano_tuning_time = ?, special_equipment_list = ?, special_instructions = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    data.status || event.status, data.event_date || event.event_date, weekDay,
    data.event_title || event.event_title, data.event_description,
    data.show_end_date, data.rehearsal_dates, data.show_dates,
    data.venue_name || event.venue_name, data.start_time, data.end_time, data.event_duration_minutes,
    data.vertical || event.vertical, data.event_type, data.collaboration_details, data.vertical_event_contact, data.program_officer,
    data.sound_requirements, data.sound_call_time, data.sound_check_time,
    data.light_requirement, data.light_call_time, data.light_setup_instructions,
    data.stage_configuration, data.stage_props_furniture, data.stage_special_instructions, data.stage_call_time,
    data.setup_start_time, data.ac_start_time, data.ac_end_time, data.dismantling_duration_hours,
    data.green_rooms_required, data.green_rooms_ready_time, data.green_room_amenities, data.foyer_requirements,
    data.ushers_required, data.ushers_count, data.ushers_call_time, data.photographer, data.photographer_coverage,
    data.loaders_required, data.loaders_call_time,
    data.audio_recording, data.video_recording, data.no_of_camera_setup,
    data.catering_required, data.catering_provider, data.catering_before_show, data.catering_interval,
    data.catering_backstage, data.interval,
    data.parking_requirements, data.transportation_notes, data.security_notes, data.housekeeping_instructions,
    data.piano_required, data.piano_tuning_time, data.special_equipment_list, data.special_instructions,
    eventId
  ).run();
  
  return c.json({ success: true });
});

// Delete event
app.delete('/api/events/:id', requireRole('vertical', 'admin'), async (c) => {
  const user = c.get('user') as SessionUser;
  const db = c.env.DB;
  const eventId = c.req.param('id');
  
  const event = await db.prepare('SELECT * FROM events WHERE id = ?')
    .bind(eventId).first<Event>();
  
  if (!event) {
    return c.json({ error: 'Event not found' }, 404);
  }
  
  if (!canEditEvent(user.role, user.vertical_name, event.vertical)) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  
  await db.prepare('DELETE FROM events WHERE id = ?').bind(eventId).run();
  
  return c.json({ success: true });
});

// ==================== CREW MANAGEMENT ROUTES ====================

// Get all sound crew
app.get('/api/crew/sound', requireAuth, async (c) => {
  const db = c.env.DB;
  const result = await db.prepare('SELECT * FROM sound_crew WHERE active = 1 ORDER BY name')
    .all<SoundCrew>();
  return c.json({ crew: result.results || [] });
});

// Get all technical officers
app.get('/api/crew/technical', requireAuth, async (c) => {
  const db = c.env.DB;
  const result = await db.prepare('SELECT * FROM technical_officers WHERE active = 1 ORDER BY name')
    .all<TechnicalOfficer>();
  return c.json({ officers: result.results || [] });
});

// Add sound crew member
app.post('/api/crew/sound', requireRole('sound_head', 'admin'), async (c) => {
  const db = c.env.DB;
  const { name, email, phone } = await c.req.json();
  
  const result = await db.prepare(
    'INSERT INTO sound_crew (name, email, phone) VALUES (?, ?, ?)'
  ).bind(name, email, phone).run();
  
  return c.json({ success: true, id: result.meta.last_row_id });
});

// Add technical officer
app.post('/api/crew/technical', requireRole('technical_head', 'admin'), async (c) => {
  const db = c.env.DB;
  const { name, email, phone } = await c.req.json();
  
  const result = await db.prepare(
    'INSERT INTO technical_officers (name, email, phone) VALUES (?, ?, ?)'
  ).bind(name, email, phone).run();
  
  return c.json({ success: true, id: result.meta.last_row_id });
});

// Update sound crew (for delete/deactivate)
app.put('/api/crew/sound/:id', requireRole('sound_head', 'admin'), async (c) => {
  const db = c.env.DB;
  const crewId = c.req.param('id');
  const { active } = await c.req.json();
  
  await db.prepare(
    'UPDATE sound_crew SET active = ? WHERE id = ?'
  ).bind(active, crewId).run();
  
  return c.json({ success: true });
});

// Update technical officer (for delete/deactivate)
app.put('/api/crew/technical/:id', requireRole('technical_head', 'admin'), async (c) => {
  const db = c.env.DB;
  const officerId = c.req.param('id');
  const { active } = await c.req.json();
  
  await db.prepare(
    'UPDATE technical_officers SET active = ? WHERE id = ?'
  ).bind(active, officerId).run();
  
  return c.json({ success: true });
});

// Assign sound crew to event
app.post('/api/events/:id/assign-sound-crew', requireRole('sound_head', 'admin'), async (c) => {
  const user = c.get('user') as SessionUser;
  const db = c.env.DB;
  const eventId = c.req.param('id');
  const { crew_ids } = await c.req.json();
  
  // Delete existing assignments
  await db.prepare('DELETE FROM event_sound_crew WHERE event_id = ?').bind(eventId).run();
  
  // Insert new assignments
  for (const crewId of crew_ids) {
    await db.prepare(
      'INSERT INTO event_sound_crew (event_id, crew_id, assigned_by) VALUES (?, ?, ?)'
    ).bind(eventId, crewId, user.id).run();
  }
  
  return c.json({ success: true });
});

// Assign technical officer to event
app.post('/api/events/:id/assign-technical-officer', requireRole('technical_head', 'admin'), async (c) => {
  const user = c.get('user') as SessionUser;
  const db = c.env.DB;
  const eventId = c.req.param('id');
  const { officer_id } = await c.req.json();
  
  // Delete existing assignment
  await db.prepare('DELETE FROM event_technical_officers WHERE event_id = ?').bind(eventId).run();
  
  // Insert new assignment
  if (officer_id) {
    await db.prepare(
      'INSERT INTO event_technical_officers (event_id, officer_id, assigned_by) VALUES (?, ?, ?)'
    ).bind(eventId, officer_id, user.id).run();
  }
  
  return c.json({ success: true });
});

// ==================== FILE UPLOAD ROUTES ====================

// Upload file to R2 (or base64 storage in development)
app.post('/api/upload', requireAuth, async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return c.json({ error: 'File too large. Maximum size is 10MB.' }, 400);
    }

    // In development (without R2), store as base64
    const arrayBuffer = await file.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    
    // Create a data URL
    const dataUrl = `data:${file.type};base64,${base64}`;
    
    // In production with R2:
    // const key = `attachments/${Date.now()}-${file.name}`;
    // await c.env.R2.put(key, arrayBuffer);
    // const url = `https://your-r2-domain/${key}`;
    
    return c.json({
      success: true,
      url: dataUrl,
      filename: file.name,
      size: file.size,
      type: file.type
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    return c.json({ error: 'File upload failed: ' + error.message }, 500);
  }
});

// Download/view file
app.get('/api/files/:id', requireAuth, async (c) => {
  const fileId = c.req.param('id');
  
  // In production with R2:
  // const object = await c.env.R2.get(fileId);
  // if (!object) return c.notFound();
  // return new Response(object.body, {
  //   headers: { 'Content-Type': object.httpMetadata?.contentType || 'application/octet-stream' }
  // });
  
  // For development, files are stored as data URLs in the database
  return c.json({ message: 'File download endpoint - configured for production R2' });
});

// ==================== MASTER DATA ROUTES ====================

// Get verticals
app.get('/api/master/verticals', async (c) => {
  const verticals = [
    'Indian Music', 'Dance', 'International Music', 'Western Music',
    'Corporate Shows', 'Theatre', 'Library', 'Others'
  ];
  return c.json({ verticals });
});

// Get venues
app.get('/api/master/venues', async (c) => {
  const venues = [
    'JBT', 'JBT BOX', 'TATA', 'TET', 'LT', 'GDT', 'SVR', 'TATA GRD', 'OAP',
    'TATA Foyer', 'JBT Foyer', 'JBT Museum', 'WEST 1',
    'Elev Block', 'TET Foyer', 'TET GRD', 'SNK GARD'
  ];
  return c.json({ venues });
});

// ==================== FRONTEND ROUTES ====================

// Serve main app
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>NCPA Event Management System</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
          /* Dark Theme Colors */
          :root {
            --bg-primary: #1A1F2E;
            --bg-secondary: #2A3142;
            --bg-card: #232936;
            --text-primary: #FFFFFF;
            --text-secondary: #9CA3AF;
            --accent-blue: #4A90E2;
            --accent-purple: #9333EA;
            --accent-orange: #F97316;
            --accent-green: #10B981;
          }
          .ncpa-blue { color: var(--accent-blue); }
          .ncpa-bg-blue { background-color: var(--accent-blue); }
          .ncpa-gold { color: #D4AF37; }
          .ncpa-bg-gold { background-color: #D4AF37; }
          .bg-primary { background-color: var(--bg-primary); }
          .bg-secondary { background-color: var(--bg-secondary); }
          .bg-card { background-color: var(--bg-card); }
          .text-primary { color: var(--text-primary) !important; }
          .text-secondary { color: var(--text-secondary); }
          /* Ensure bold fonts are actually bold */
          .font-bold { font-weight: 700 !important; }
          .font-semibold { font-weight: 600 !important; }
        </style>
    </head>
    <body class="bg-primary text-primary">
        <div id="app"></div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `);
});

export default app;
