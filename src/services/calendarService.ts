/**
 * Google Calendar deep link generation service.
 * Creates deep-link URLs to add sustainability challenge reminders to Google Calendar.
 */

export interface CalendarEvent {
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location?: string;
}

/**
 * Formats a Date object to the ISO 8601 basic format required by Google Calendar URL: YYYYMMDDTHHmmSSZ
 */
export function formatCalendarDate(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  
  const yyyy = date.getUTCFullYear();
  const mm = pad(date.getUTCMonth() + 1);
  const dd = pad(date.getUTCDate());
  const hh = pad(date.getUTCHours());
  const min = pad(date.getUTCMinutes());
  const ss = pad(date.getUTCSeconds());
  
  return `${yyyy}${mm}${dd}T${hh}${min}${ss}Z`;
}

/**
 * Generates a Google Calendar deep link URL.
 * Doesn't require any API key — works strictly via URL query parameters.
 */
export function generateGoogleCalendarLink(event: CalendarEvent): string {
  const baseUrl = 'https://calendar.google.com/calendar/render';
  
  const dates = `${formatCalendarDate(event.startDate)}/${formatCalendarDate(event.endDate)}`;
  
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    details: event.description,
    dates: dates,
  });

  if (event.location) {
    params.append('location', event.location);
  }

  return `${baseUrl}?${params.toString()}`;
}

/**
 * Generates a challenge reminder event link
 */
export function getChallengeCalendarLink(challengeTitle: string, durationDays = 7): string {
  const now = new Date();
  const start = new Date(now.getTime() + 15 * 60 * 1000); // starts in 15 mins
  const end = new Date(start.getTime() + durationDays * 24 * 60 * 60 * 1000); // finishes in X days

  return generateGoogleCalendarLink({
    title: `🌱 Carbonly: ${challengeTitle} Challenge`,
    description: `Time to start your "${challengeTitle}" challenge on Carbonly!\nTrack your daily progress and hit your carbon reduction targets.`,
    startDate: start,
    endDate: end,
    location: 'Carbonly App',
  });
}
