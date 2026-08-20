import { getGoogleAccessToken } from './googleAuth';
import { Event as TournamentEvent, GoogleCalendarEvent } from '../types';

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

/**
 * Add a sports tournament to the user's primary Google Calendar
 */
export const addTournamentToGoogleCalendar = async (
  event: TournamentEvent,
  options?: { reminderMinutes?: number; category?: string }
): Promise<{ success: boolean; data?: GoogleCalendarEvent; error?: string }> => {
  const token = getGoogleAccessToken();
  if (!token) {
    return {
      success: false,
      error: 'Google Account not connected. Please connect your Google account first.',
    };
  }

  // Parse start date & end date into ISO formatted strings
  const startDateTime = event.startDate.includes('T')
    ? event.startDate
    : `${event.startDate}T08:00:00+05:30`;
  const endDateTime = event.endDate.includes('T')
    ? event.endDate
    : `${event.endDate}T18:00:00+05:30`;

  const descriptionLines = [
    `🏆 Sport: ${event.sport}`,
    `📍 Venue: ${event.venue}, ${event.city}, ${event.state}`,
    `🏢 Organizer: ${event.organizerName}`,
    `🎟️ Entry Fee: ₹${event.entryFee} | Prize Pool: ₹${event.prizePool.toLocaleString('en-IN')}`,
    options?.category ? `🏷️ Registered Category: ${options.category}` : '',
    '',
    'Description:',
    event.description || 'No description provided.',
    '',
    'Schedule:',
    ...(event.schedule || []).map((s) => `• ${s.time}: ${s.activity}`),
    '',
    'Registered via Spardha Sports Hub',
  ]
    .filter(Boolean)
    .join('\n');

  const calendarPayload: GoogleCalendarEvent = {
    summary: `[Spardha] ${event.title} (${event.sport})`,
    description: descriptionLines,
    location: `${event.venue}, ${event.city}, ${event.state}`,
    start: {
      dateTime: startDateTime,
      timeZone: 'Asia/Kolkata',
    },
    end: {
      dateTime: endDateTime,
      timeZone: 'Asia/Kolkata',
    },
  };

  try {
    const res = await fetch(`${CALENDAR_API_BASE}/calendars/primary/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...calendarPayload,
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'popup', minutes: options?.reminderMinutes || 1440 }, // 1 day before
            { method: 'email', minutes: 180 }, // 3 hours before
          ],
        },
      }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to create calendar event (${res.status})`);
    }

    const createdEvent = await res.json();
    return {
      success: true,
      data: createdEvent,
    };
  } catch (err: any) {
    console.error('Error adding tournament to Google Calendar:', err);
    return {
      success: false,
      error: err.message || 'Failed to sync tournament to Google Calendar',
    };
  }
};

/**
 * List upcoming tournament calendar events
 */
export const listTournamentCalendarEvents = async (
  timeMin?: string
): Promise<{ success: boolean; events?: GoogleCalendarEvent[]; error?: string }> => {
  const token = getGoogleAccessToken();
  if (!token) {
    return {
      success: false,
      error: 'Google Account not connected.',
    };
  }

  try {
    const minIso = timeMin || new Date().toISOString();
    const query = new URLSearchParams({
      timeMin: minIso,
      singleEvents: 'true',
      orderBy: 'startTime',
      maxResults: '25',
      q: 'Spardha',
    });

    const res = await fetch(`${CALENDAR_API_BASE}/calendars/primary/events?${query.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to fetch calendar events (${res.status})`);
    }

    const data = await res.json();
    return {
      success: true,
      events: data.items || [],
    };
  } catch (err: any) {
    console.error('Error listing calendar events:', err);
    return {
      success: false,
      error: err.message || 'Failed to list Google Calendar events',
    };
  }
};

/**
 * Remove an event from the user's primary Google Calendar with explicit confirmation
 */
export const deleteCalendarEvent = async (
  eventId: string,
  eventTitle?: string
): Promise<{ success: boolean; error?: string }> => {
  const token = getGoogleAccessToken();
  if (!token) {
    return { success: false, error: 'Google Account not connected.' };
  }

  try {
    const res = await fetch(`${CALENDAR_API_BASE}/calendars/primary/events/${eventId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok && res.status !== 204) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to delete calendar event (${res.status})`);
    }

    return { success: true };
  } catch (err: any) {
    console.error('Error deleting calendar event:', err);
    return {
      success: false,
      error: err.message || 'Failed to remove calendar event',
    };
  }
};
