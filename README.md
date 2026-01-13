# NCPA Event Management System

A comprehensive event management system for the National Centre for the Performing Arts (NCPA), Mumbai. This system replaces email-based workflows with a centralized, role-based platform for event creation, technical requirements management, and crew assignment.

## 🌐 Live Application

**Public URL**: https://3000-is9eofmbepy2ibnjvxwfr-5185f4aa.sandbox.novita.ai

## ✨ Key Features

### Core Principles
- **Authority Boundaries**: Verticals (Curators) define requirements; Technical teams assign crew
- **Single Source of Truth**: Eliminates email chaos with a centralized database
- **Role-Based Access Control**: Strict permissions based on user roles
- **Draft & Publish Workflow**: Events stay draft until explicitly published

### User Roles

1. **Vertical (Curator)**
   - Create and edit events for their vertical only
   - Define all event requirements (Sound, Light, Stage)
   - Save drafts or publish events
   - View global calendar (read-only), edit department calendar
   - Upload attachments

2. **Sound Head**
   - View all published events
   - Assign sound crew to events (tick boxes)
   - View global calendar (edit crew assignments)

3. **Technical Head**
   - View all published events
   - Assign technical officers to events
   - View global calendar (edit crew assignments)

4. **Admin**
   - Full access to all features
   - Manage crew master database

### Completed Features

✅ **Authentication System**
- Role-based login with session management
- Pre-seeded test accounts for all roles
- Secure cookie-based sessions

✅ **Multi-Step Event Form** (4 steps)
1. Event Basics: Title, date, venue, timing, categorization
2. Technical Requirements: Sound, lighting, stage, attachments
3. Schedule & Support: Logistics, facilities, staffing, recording
4. Additional Details: Catering, logistics, special equipment, review

✅ **Event Management**
- Create, edit, delete events
- Draft and publish workflow
- Record ID generation (NCPA-YYYY-MM-DD-NNN)
- Auto-calculate week day from date
- Filter by date, venue, vertical, status

✅ **Dashboards**
- Vertical Dashboard: Own vertical's published events + drafts
- Technical Dashboard: All published events with crew filters
- Status indicators (Draft/Published)
- Event cards with key information

✅ **Event Detail Page**
- Full event information display
- Technical requirements summary
- Crew assignments display
- Permission-based editing controls
- Print-friendly views

✅ **Crew Management**
- Sound Crew master database
- Technical Officers master database
- Assign sound crew to events (multiple crew members)
- Assign technical officer to events (one officer per event)
- Modal-based assignment interface

✅ **Calendar Views**
- Month/Week/Day view structure (placeholder)
- Permission-based editing capabilities
- Event visibility based on role

### Features Not Yet Implemented

⏳ **File Upload System**
- R2 bucket integration for attachments
- Support for PDF, Word, Excel files
- URL attachment support (coming soon)

⏳ **Enhanced Print Views**
- Dedicated print layouts for event sheets
- Technical summary reports
- Daily/weekly schedules
- Venue-wise listings

⏳ **Calendar Implementation**
- Interactive month/week/day calendar
- Drag-and-drop event scheduling
- Click-to-view event details
- Permission-based editing

## 📊 Database Architecture

### Data Models

**Users Table**
- Email, password_hash, role, vertical_name, full_name
- Roles: vertical, sound_head, technical_head, admin

**Events Table** (56 Excel fields + 8 system fields)
- Basic Information: title, description, date, venue
- Multi-day Settings: end date, rehearsal dates, show dates
- Venue & Timing: venue, start/end time, duration
- Categorization: vertical, event type, contact
- Technical Requirements: sound, light, stage (15 fields)
- Schedule & Logistics: setup, AC, dismantling
- Facilities: green rooms, foyer
- Staffing: ushers, photographer, loaders
- Recording: audio, video, cameras
- Catering: provider, timing, interval
- Logistics: parking, transport, security
- Special Equipment: piano, equipment list
- System Fields: record_id, status, created_by, timestamps

**Crew Tables**
- sound_crew: name, email, phone, active
- technical_officers: name, email, phone, active

**Assignment Tables**
- event_sound_crew: Many-to-many event-crew mapping
- event_technical_officers: One-to-one event-officer mapping

**Attachments Table**
- file_name, file_type, file_url, file_size
- Linked to events

### Storage Services

**Cloudflare D1 Database**
- SQLite-based relational database
- Local development with `--local` flag
- Migrations for schema management
- Seeded with test data

**Cloudflare R2 Storage** (Not yet implemented)
- S3-compatible object storage
- File attachments (PDF, Word, Excel)

## 🛠️ Tech Stack

- **Backend**: Hono (lightweight web framework)
- **Database**: Cloudflare D1 (SQLite)
- **Storage**: Cloudflare R2 (planned)
- **Frontend**: Vanilla JavaScript + TailwindCSS
- **Deployment**: Cloudflare Pages
- **Build Tool**: Vite
- **Package Manager**: npm

## 📋 Master Data

### Verticals (8)
1. Indian Music
2. Dance
3. International Music
4. Western Music
5. Corporate Shows
6. Theatre
7. Library
8. Others

### Venues (16)
1. JBT
2. TATA
3. TET
4. LT
5. GDT
6. SVR
7. TATA GRD
8. OAP
9. TATA Foyer
10. JBT Foyer
11. JBT Museum
12. WEST 1
13. Elev Block
14. TET Foyer
15. TET GRD
16. SNK GARD

## 🔐 Test Accounts

All passwords: `password123`

### Verticals (Curators)
- `vertical-indianmusic@ncpa.com` (Indian Music)
- `vertical-dance@ncpa.com` (Dance)
- `vertical-internationalmusic@ncpa.com` (International Music)
- `vertical-westernmusic@ncpa.com` (Western Music)
- `vertical-corporateshows@ncpa.com` (Corporate Shows)
- `vertical-theatre@ncpa.com` (Theatre)
- `vertical-library@ncpa.com` (Library)
- `vertical-others@ncpa.com` (Others)

### Technical Team
- `soundhead@ncpa.com` (Sound Head)
- `techhead@ncpa.com` (Technical Head)

### Admin
- `admin@ncpa.com` (System Administrator)

## 📝 User Guide

### For Verticals (Curators)

1. **Login** with your vertical email
2. **Dashboard** shows your published events and drafts
3. **Create Event**:
   - Click "New Event" button
   - Fill 4-step form (Basics → Technical → Schedule → Review)
   - Choose "Save Draft" (private) or "Publish" (visible to technical)
4. **Edit Event**: Click event card → Edit button
5. **Re-publish**: Edit published event → Update → Click "Publish"

### For Sound Head

1. **Login** with sound head email
2. **Dashboard** shows all published events
3. **Assign Crew**:
   - Click event card to view details
   - Click "Assign Crew" button
   - Select crew members (checkboxes)
   - Click "Save"

### For Technical Head

1. **Login** with technical head email
2. **Dashboard** shows all published events
3. **Assign Officer**:
   - Click event card to view details
   - Click "Assign Officer" button
   - Select one technical officer (radio button)
   - Click "Save"

## 🚀 Development

### Local Development Setup

```bash
# Install dependencies
cd /home/user/webapp
npm install

# Build project
npm run build

# Apply database migrations
npm run db:migrate:local

# Seed database with test data
npm run db:seed

# Start development server with PM2
fuser -k 3000/tcp 2>/dev/null || true
pm2 start ecosystem.config.cjs

# Test the application
curl http://localhost:3000
```

### Database Management

```bash
# Reset database (delete, migrate, seed)
npm run db:reset

# Execute SQL query locally
npx wrangler d1 execute ncpa-events --local --command="SELECT * FROM users"

# View database file
sqlite3 .wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite
```

### Available Scripts

```json
{
  "dev": "vite",
  "dev:sandbox": "wrangler pages dev dist --d1=ncpa-events --r2=ncpa-attachments --local --ip 0.0.0.0 --port 3000",
  "build": "vite build",
  "deploy": "npm run build && wrangler pages deploy dist --project-name ncpa-event-manager",
  "db:migrate:local": "wrangler d1 migrations apply ncpa-events --local",
  "db:migrate:prod": "wrangler d1 migrations apply ncpa-events",
  "db:seed": "wrangler d1 execute ncpa-events --local --file=./seed.sql",
  "db:reset": "rm -rf .wrangler/state/v3/d1 && npm run db:migrate:local && npm run db:seed",
  "clean-port": "fuser -k 3000/tcp 2>/dev/null || true",
  "test": "curl http://localhost:3000"
}
```

## 🎯 Next Steps for Production

1. **File Upload Implementation**
   - Integrate R2 bucket for attachments
   - Add file upload UI with progress bars
   - Support PDF, Word, Excel, and URLs

2. **Enhanced Print Views**
   - Create dedicated print CSS
   - Add QR codes for event records
   - Generate PDF exports

3. **Calendar Implementation**
   - Interactive calendar with FullCalendar.js
   - Drag-and-drop event scheduling
   - Conflict detection

4. **Production Deployment**
   - Set up Cloudflare API key
   - Create production D1 database
   - Create R2 bucket
   - Deploy to Cloudflare Pages

5. **Security Enhancements**
   - Implement proper bcrypt password hashing
   - Add CSRF protection
   - Rate limiting on login attempts
   - Audit logging for critical actions

6. **User Management**
   - Admin interface for creating users
   - Password reset functionality
   - User profile management

## 📄 License

Proprietary - National Centre for the Performing Arts (NCPA), Mumbai

## 👤 Contact

For questions or support, contact the NCPA IT Department.

---

**Last Updated**: 2026-01-13  
**Version**: 1.0.0 (Working Prototype)  
**Status**: ✅ Active - Development Complete
