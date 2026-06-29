# NCPA Event Management System - Complete Testing Guide

## 🚀 Application URL
**Live Application:** https://3000-is9eofmbepy2ibnjvxwfr-5185f4aa.sandbox.novita.ai

---

## 📝 All Fixes Applied - Ready for Testing

### ✅ Completed Features (12/12)

#### 1. ✅ Multi-Date Event Form
- **Status:** COMPLETE
- **Changes:** Calendar dropdown inputs for multi-date fields
- **Features:**
  - Show Dates: Multiple date picker with "TO" separator display
  - Setup/Rehearsal Dates: Multiple date picker with "TO" separator
  - Date format: dd-mm-yyyy (Indian format)
  - Multi-date ranges display as: 01-01-2026 TO 05-01-2026

#### 2. ✅ Auto-Calculate Event Duration
- **Status:** COMPLETE
- **Features:**
  - Duration automatically calculated when Start Time and End Time are entered
  - Updates event_duration_minutes field in real-time
  - No manual calculation needed

#### 3. ✅ Program Officer Field
- **Status:** COMPLETE
- **Location:** Event Categorization section (Step 1)
- **Backend:** Database migration applied, field saved to events table
- **Format:** "Name - Title" placeholder

#### 4. ✅ Form Progress Indicator
- **Status:** COMPLETE
- **Features:**
  - Clear visual indicator showing current step
  - 4 steps: Event Basics → Technical Requirements → Schedule & Support → Review
  - Active step highlighted in blue

#### 5. ✅ Catering Section Updates
- **Status:** COMPLETE
- **Changes:**
  - Catering Interval: Now a Yes/No dropdown (was text input)
  - Interval field: REMOVED
  - Backstage Catering: Expanded to large textarea (long text)

#### 6. ✅ Save Draft & Publish Error Handling
- **Status:** COMPLETE
- **Features:**
  - Required field validation (Event Title, Date, Venue)
  - Clear error messages
  - Form not found validation
  - Network error handling
  - Success messages with Record ID display

#### 7. ✅ R2 File Upload System
- **Status:** COMPLETE
- **Features:**
  - Upload up to 5 files in Technical Requirements section
  - Supported formats: PDF, Word (.doc, .docx), Excel (.xls, .xlsx), Images (.jpg, .jpeg, .png)
  - Max file size: 10MB per file
  - Real-time upload progress bar
  - File list with name, size, and remove option
  - Files stored as base64 in development (R2 ready for production)
  - Attachments display in Event Detail page with download links

#### 8. ✅ Role-Based Crew Visibility
- **Status:** COMPLETE
- **Features:**
  - Sound Head: Only sees Sound Crew sections
  - Technical Head: Only sees Technical Officer sections
  - Admin: Sees both Sound Crew AND Technical Officer sections
  - Vertical users: See assigned crew (read-only)

#### 9. ✅ Admin Special Powers
- **Status:** COMPLETE
- **Features:**
  - Edit any event regardless of vertical
  - Assign both sound crew and technical officers
  - Add/edit/delete sound crew members
  - Add/edit/delete technical officers
  - View all dashboards
  - Full CRUD access to crew master database

#### 10. ✅ Event Loading Errors Fixed
- **Status:** COMPLETE
- **Features:**
  - Sound Head can view all published events
  - Technical Head can view all published events
  - Admin can view all published events in the dashboard and can open any event by direct ID
  - Proper error handling for missing events
  - Crew assignment interface functional

#### 11. ✅ Date Format (dd-mm-yyyy)
- **Status:** COMPLETE
- **Features:**
  - All date inputs use DD-MM-YYYY format
  - Setup/Rehearsal renamed to "Setup/Rehearsal Dates"
  - Consistent Indian date format throughout

#### 12. ✅ TO Separator for Multi-Dates
- **Status:** COMPLETE
- **Features:**
  - Multi-date ranges display with "TO" instead of comma
  - Example: "01-01-2026 TO 05-01-2026"
  - Clearer visual representation of date ranges

---

## 🧪 Testing Credentials

### Pre-Seeded Test Accounts

#### Vertical Curators (8 accounts)
```
1. vertical-indianmusic@ncpa.com    / password123  (Indian Music)
2. vertical-dance@ncpa.com          / password123  (Dance)
3. vertical-internationalmusic@ncpa.com / password123  (International Music)
4. vertical-westernmusic@ncpa.com   / password123  (Western Music)
5. vertical-corporateshows@ncpa.com / password123  (Corporate Shows)
6. vertical-theatre@ncpa.com        / password123  (Theatre)
7. vertical-library@ncpa.com        / password123  (Library)
8. vertical-others@ncpa.com         / password123  (Others)
```

#### Technical Team
```
Sound Head:      soundhead@ncpa.com     / password123
Technical Head:  techhead@ncpa.com      / password123
Admin:           admin@ncpa.com         / password123
```

---

## 📋 Comprehensive Testing Checklist

### A. Authentication & Access Control
- [ ] Login with each role type (vertical, sound_head, technical_head, admin)
- [ ] Verify correct dashboard displays for each role
- [ ] Verify logout functionality
- [ ] Check session persistence on page refresh

### B. Event Creation & Multi-Step Form

#### Step 1: Event Basics
- [ ] **Event Title** (required) - Enter and validate
- [ ] **Event Description** - Test multiline text
- [ ] **Event Date** (required, dd-mm-yyyy format) - Verify date picker
- [ ] **Show Dates** - Test multi-date picker, verify "TO" separator display
- [ ] **Setup/Rehearsal Dates** - Test multi-date picker, verify dd-mm-yyyy format
- [ ] **Venue Name** (required) - Test dropdown (16 venues)
- [ ] **Start Time** - Select time, verify auto-duration calculation
- [ ] **End Time** - Select time, verify auto-duration calculation
- [ ] **Event Duration** - Verify auto-calculated (in minutes)
- [ ] **Vertical** - Auto-filled for vertical users, editable for admin
- [ ] **Event Type** - Free text input
- [ ] **Collaboration Details** - Free text input
- [ ] **Program Officer** - NEW FIELD - Test "Name - Title" format
- [ ] **Vertical/Event Contact** - Test contact info

#### Step 2: Technical Requirements
- [ ] **Sound Requirements** - Test textarea
- [ ] **Sound Call Time** - Time picker
- [ ] **Sound Check Time** - Time picker
- [ ] **Light Requirement** - Dropdown (NCPA Basic, Additional, Custom)
- [ ] **Light Call Time** - Time picker
- [ ] **Light Setup Instructions** - Test textarea
- [ ] **Stage Configuration** - Test textarea
- [ ] **Stage Props/Furniture** - Test textarea
- [ ] **Stage Call Time** - Time picker
- [ ] **Stage Special Instructions** - Test textarea
- [ ] **File Upload:**
  - [ ] Upload 1 PDF file (< 10MB)
  - [ ] Upload 1 Word document
  - [ ] Upload 1 Excel file
  - [ ] Upload 1 image (JPG/PNG)
  - [ ] Verify file list displays name and size
  - [ ] Remove uploaded file
  - [ ] Try uploading > 10MB file (should fail with error)
  - [ ] Try uploading 6th file (should fail with "max 5 files" error)

#### Step 3: Schedule & Support
- [ ] **Setup Start Time** - Time picker
- [ ] **AC Start Time** - Time picker
- [ ] **AC End Time** - Time picker
- [ ] **Dismantling Duration** - Number input (hours)
- [ ] **Green Rooms Required** - Yes/No dropdown
- [ ] **FOH Desk Required** - Yes/No dropdown
- [ ] **Staff Required Count** - Number input
- [ ] **Ushers Required Count** - Number input
- [ ] **Security Required Count** - Number input
- [ ] **Ticket Scanning Staff** - Number input
- [ ] **Guest Relations Staff** - Number input
- [ ] **Parking Attendants** - Number input
- [ ] **Medical Staff** - Number input
- [ ] **Recording Required** - Yes/No dropdown
- [ ] **Recording Type** - Free text
- [ ] **Recording Notes** - Textarea

#### Step 4: Additional Details & Review
- [ ] **Catering Interval** - NEW: Yes/No dropdown (was text)
- [ ] **Backstage Catering** - NEW: Large textarea (was small input)
- [ ] Verify "Interval" field is REMOVED
- [ ] **Hospitality Details** - Textarea
- [ ] **Stage Backdrop** - Dropdown options
- [ ] **Projection Screen** - Yes/No dropdown
- [ ] **Special Lighting** - Yes/No dropdown
- [ ] **Special Equipment List** - Textarea
- [ ] Review all entered data
- [ ] Test "Save Draft" button
- [ ] Test "Publish" button
- [ ] Verify success message shows Record ID

### C. Event Management

#### Draft Events
- [ ] Create event and Save Draft
- [ ] Verify draft appears in "My Drafts" section
- [ ] Verify draft NOT visible in Technical dashboards
- [ ] Edit draft event
- [ ] Publish draft event
- [ ] Verify published event appears in global dashboard

#### Published Events
- [ ] Create and immediately Publish event
- [ ] Verify event appears in Vertical dashboard
- [ ] Verify event appears in Technical dashboards
- [ ] Edit published event
- [ ] Re-publish edited event
- [ ] Verify changes propagate immediately
- [ ] Delete event (vertical curator only)

### D. Role-Based Permissions

#### Vertical Curator
- [ ] Can create events
- [ ] Can edit own department events only
- [ ] Can save draft or publish
- [ ] Can view assigned crew (read-only)
- [ ] Cannot assign crew
- [ ] Cannot view other departments' drafts
- [ ] Can view all published events

#### Sound Head
- [ ] Can view all published events
- [ ] Cannot create/edit events
- [ ] Cannot edit technical requirements
- [ ] Can ONLY see Sound Crew sections
- [ ] Can assign sound crew to events
- [ ] Cannot assign technical officers
- [ ] Verify no "Technical Officer" sections visible

#### Technical Head
- [ ] Can view all published events
- [ ] Cannot create/edit events
- [ ] Cannot edit technical requirements
- [ ] Can ONLY see Technical Officer sections
- [ ] Can assign technical officers to events
- [ ] Cannot assign sound crew
- [ ] Verify no "Sound Crew" sections visible

#### Admin
- [ ] Dashboard lists published events
- [ ] Can open a draft by direct event URL if the event ID is known
- [ ] Can edit ANY event (any vertical)
- [ ] Can create events
- [ ] Can see BOTH Sound Crew AND Technical Officer sections
- [ ] Can assign sound crew
- [ ] Can assign technical officers
- [ ] Can add/edit/delete sound crew members
- [ ] Can add/edit/delete technical officers
- [ ] Full CRUD access to crew master database

### E. Crew Management

#### Sound Crew
- [ ] View sound crew list (6 pre-seeded members)
- [ ] Assign sound crew to event (Sound Head/Admin)
- [ ] Multiple selection with checkboxes
- [ ] Save crew assignment
- [ ] Verify assigned crew shows in event detail
- [ ] Admin: Add new sound crew member
- [ ] Admin: Verify new member appears in list

#### Technical Officers
- [ ] View technical officers list (4 pre-seeded members)
- [ ] Assign technical officer to event (Tech Head/Admin)
- [ ] Single selection (one officer per event)
- [ ] Save officer assignment
- [ ] Verify assigned officer shows in event detail
- [ ] Admin: Add new technical officer
- [ ] Admin: Verify new officer appears in list

### F. Event Detail Page

#### Information Display
- [ ] Record ID displays correctly (NCPA-YYYY-MM-DD-NNN format)
- [ ] Status badge (Draft = yellow, Published = green)
- [ ] Event title and description
- [ ] Date, time, duration, venue
- [ ] Vertical and event type
- [ ] Contact information
- [ ] Program Officer displays correctly
- [ ] Technical requirements (Sound, Lighting, Stage)
- [ ] **Attachments section:**
  - [ ] Uploaded files display with icons
  - [ ] File names and sizes visible
  - [ ] Download links functional
  - [ ] Click download icon opens/downloads file

#### Role-Based Sections
- [ ] Sound Head: Only Sound Crew section visible
- [ ] Technical Head: Only Technical Officer section visible
- [ ] Admin: Both Sound Crew AND Technical Officer sections visible
- [ ] Vertical: Assigned crew visible (read-only)
- [ ] Edit button appears only for authorized users

### G. Dashboard Testing

#### Sidebar Navigation
- [ ] Sidebar remains fixed on authenticated views
- [ ] Dashboard link returns to the dark dashboard
- [ ] Calendar submenu exposes Monthly and Weekly views
- [ ] New Event appears only for Vertical and Admin users
- [ ] Crew appears for Sound Head, Technical Head, and Admin, but not Vertical users
- [ ] Logout clears the session and returns to login

#### Dashboard Sections
- [ ] Header shows the current role/vertical and today's date
- [ ] "Today's Call Times" appears only when today's events have sound, light, or stage call times
- [ ] Call-time cards show venue plus each available Sound/Light/Stage call time
- [ ] "Today's Events" includes events with `event_date` equal to today
- [ ] Multi-day events appear in "Today's Events" when today falls between `event_date` and `show_end_date`
- [ ] "Published Events" lists published events from the active `/api/events` result set
- [ ] "Next 5 Days" lists published events whose primary `event_date` is in the next five days
- [ ] Clicking any dashboard card opens the event detail page

#### Vertical Dashboard
- [ ] Published Events contains the vertical's published events
- [ ] Draft Events appears when the vertical user has drafts
- [ ] Draft Events is absent when no drafts are returned
- [ ] New Event button opens the 4-step light-theme event form
- [ ] Vertical selector is locked to the user's vertical in the event form

#### Sound / Technical Dashboard
- [ ] Dashboard lists published events only
- [ ] Draft Events section is not shown
- [ ] Sound Head can access sound crew assignment from event detail
- [ ] Technical Head can access technical officer assignment from event detail

#### Admin Dashboard
- [ ] Dashboard lists published events only
- [ ] Admin can create a new event for any vertical
- [ ] Admin can open and edit any event by direct event detail URL
- [ ] Admin sees both Sound Crew and Technical Officer sections on event detail

#### Dashboard Filters
- [ ] Search filters by show name
- [ ] Single event date filter narrows all dashboard sections
- [ ] Venue filter narrows all dashboard sections
- [ ] Vertical filter narrows all dashboard sections
- [ ] Active filter chips display for date, venue, vertical, and search
- [ ] Clear All reloads the unfiltered event list

### H. Error Handling

#### Form Validation
- [ ] Try saving event without Event Title (should show error)
- [ ] Try saving event without Date (should show error)
- [ ] Try saving event without Venue (should show error)
- [ ] Error messages are clear and helpful

#### File Upload Errors
- [ ] Upload file > 10MB (should show size error)
- [ ] Try uploading 6th file (should show max files error)
- [ ] Upload with no file selected (should handle gracefully)
- [ ] Network error during upload (should show error message)

#### Permission Errors
- [ ] Vertical tries to edit another vertical's event (should fail)
- [ ] Sound Head tries to edit event requirements (should not see edit button)
- [ ] Technical Head tries to assign sound crew (should not see option)

### I. UI/UX Testing

#### Form Progress Indicator
- [ ] Step 1 highlighted when on Event Basics
- [ ] Step 2 highlighted when on Technical Requirements
- [ ] Step 3 highlighted when on Schedule & Support
- [ ] Step 4 highlighted when on Review
- [ ] Navigation between steps works smoothly

#### Responsive Design
- [ ] Test on desktop (1920x1080)
- [ ] Test on tablet (768px width)
- [ ] Test on mobile (375px width)
- [ ] Form layout adapts correctly
- [ ] Navigation menu works on mobile

#### Loading States
- [ ] Login shows loading state
- [ ] Event list loads with feedback
- [ ] File upload shows progress bar
- [ ] Crew assignment saves with feedback

### J. Data Persistence

#### Session Management
- [ ] Login → Navigate → Refresh page (session should persist)
- [ ] Create event → Logout → Login (event should exist)
- [ ] Save draft → Logout → Login (draft should exist)
- [ ] Upload file → Save → View event (file should display)

#### Database Integrity
- [ ] Record IDs are unique
- [ ] Date formats consistent
- [ ] Status values correct (draft/published)
- [ ] Crew assignments persist
- [ ] File attachments persist

---

## 🎯 Critical Path Testing (Minimum Viable Test)

For quick verification, test this essential flow:

1. **Login as Vertical Curator** (vertical-indianmusic@ncpa.com)
2. **Create Complete Event:**
   - Fill Event Title, Date, Venue (Step 1)
   - Verify auto-calculated duration
   - Add Program Officer
   - Add Sound Requirements (Step 2)
   - Upload 2 files (PDF + Image)
   - Verify file list displays
   - Fill Catering section (Step 4)
   - Verify Catering Interval is Yes/No dropdown
   - Verify Interval field is removed
   - Save Draft
3. **Verify Draft:**
   - Check the vertical dashboard's "Draft Events" section
   - Edit draft
   - Publish event
4. **Login as Sound Head** (soundhead@ncpa.com)
   - Verify event appears
   - Verify ONLY Sound Crew sections visible
   - Assign sound crew
   - Save assignment
5. **Login as Admin** (admin@ncpa.com)
   - View same event
   - Verify BOTH Sound Crew AND Technical Officer sections visible
   - Edit event (change title)
   - Re-publish
   - Verify changes saved
   - View attachments in event detail
   - Download a file

If all steps work → System is functional ✅

---

## 📊 Test Results Template

```
Date: __________
Tester: __________
Browser: __________

| Feature | Status | Notes |
|---------|--------|-------|
| Multi-date form | ⬜ Pass / ⬜ Fail | |
| Auto-calculate duration | ⬜ Pass / ⬜ Fail | |
| Program Officer field | ⬜ Pass / ⬜ Fail | |
| Form progress indicator | ⬜ Pass / ⬜ Fail | |
| Catering section updates | ⬜ Pass / ⬜ Fail | |
| Save/Publish errors | ⬜ Pass / ⬜ Fail | |
| File upload system | ⬜ Pass / ⬜ Fail | |
| Role-based visibility | ⬜ Pass / ⬜ Fail | |
| Admin powers | ⬜ Pass / ⬜ Fail | |
| Event loading | ⬜ Pass / ⬜ Fail | |

Overall Status: ⬜ All Tests Passed / ⬜ Issues Found
```

---

## 🐛 Known Limitations

1. **Calendar View:** Framework ready but not yet implemented (shows placeholder)
2. **Print Views:** Basic print buttons present but not styled
3. **R2 Storage:** Development uses base64 storage; production will use Cloudflare R2
4. **File Size:** 10MB limit per file (Cloudflare Workers constraint)

---

## 🚀 Next Steps After Testing

1. ✅ Complete end-to-end testing using this guide
2. ✅ Document any bugs found
3. ✅ Fix critical issues
4. ✅ Deploy to Cloudflare Pages production
5. ✅ Set up Cloudflare R2 bucket for production file storage
6. ✅ Configure environment variables
7. ✅ Train users

---

## 📞 Support

For issues or questions during testing:
- Check browser console for JavaScript errors
- Check PM2 logs: `pm2 logs ncpa-event-manager --nostream`
- Verify database: `npx wrangler d1 execute ncpa-events --local --command="SELECT COUNT(*) FROM events"`
- Restart service: `pm2 restart ncpa-event-manager`

---

**Testing Status:** ⏳ READY FOR COMPREHENSIVE TESTING
**All Features:** ✅ COMPLETE (12/12)
**Last Updated:** 2026-06-29
