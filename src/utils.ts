import { Context } from 'hono';
import { Bindings } from './types';

// Generate Record ID: NCPA-YYYY-MM-DD-NNN
export async function generateRecordId(
  c: Context<{ Bindings: Bindings }>,
  eventDate: string
): Promise<string> {
  const db = c.env.DB;
  
  // Parse date
  const date = new Date(eventDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const datePrefix = `${year}-${month}-${day}`;
  
  // Get count of events on this date
  const result = await db.prepare(
    `SELECT COUNT(*) as count FROM events WHERE event_date = ?`
  ).bind(eventDate).first<{ count: number }>();
  
  const sequence = String((result?.count || 0) + 1).padStart(3, '0');
  
  return `NCPA-${datePrefix}-${sequence}`;
}

// Get day of week from date
export function getDayOfWeek(dateString: string): string {
  const date = new Date(dateString);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()];
}

// Format date for display
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Format time for display
export function formatTime(timeString: string | null): string {
  if (!timeString) return '';
  return timeString;
}

// Check if user can edit event
export function canEditEvent(userRole: string, userVertical: string | null, eventVertical: string): boolean {
  if (userRole === 'admin') return true;
  if (userRole === 'vertical' && userVertical === eventVertical) return true;
  return false;
}

// Check if user can assign crew
export function canAssignCrew(userRole: string): boolean {
  return userRole === 'sound_head' || userRole === 'technical_head' || userRole === 'admin';
}

// Check if user can view event
export function canViewEvent(
  userRole: string,
  userVertical: string | null,
  eventStatus: string,
  eventVertical: string,
  eventCreatedBy: number,
  userId: number
): boolean {
  // Admin can view everything
  if (userRole === 'admin') return true;
  
  // Published events visible to all
  if (eventStatus === 'published') return true;
  
  // Draft events only visible to creator
  if (eventStatus === 'draft') {
    return eventCreatedBy === userId;
  }
  
  return false;
}
