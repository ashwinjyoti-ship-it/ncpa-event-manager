# Part 2: Dashboard Redesign Implementation

## Overview
Redesign dashboard with dark theme, call times timeline, today's events cards, and upcoming events sidebar.

## Components to Build

### 1. Dark Theme Dashboard Wrapper
- Apply `bg-primary` (dark background) only to dashboard
- Keep forms/details pages in light theme
- Scoped dark theme classes

### 2. Call Times Timeline
- Horizontal timeline showing events with call times today
- Display: sound_call_time, light_call_time, stage_call_time
- Visual timeline with time markers
- Show event title, venue, and call type

### 3. Today's Events Section
- Filter events where event_date = today
- Include events with setup/rehearsal today
- Cards with: title, time, venue, status badge, crew indicators
- Color-coded status badges

### 4. Upcoming Events Sidebar
- Show events for next 5 days
- Compact card design
- Date grouping
- Scrollable if many events

### 5. Role-Based Content
- Maintain existing role separation:
  - Verticals: their events (draft + published)
  - Sound/Tech: published events only
  - Admin: all events

## Implementation Steps
1. Create helper functions for date filtering
2. Build call times timeline component
3. Build today's events cards
4. Build upcoming events sidebar
5. Wrap in dark theme container
6. Test with all roles

## Files Modified
- `/home/user/webapp/public/static/app.js` - renderDashboard()
