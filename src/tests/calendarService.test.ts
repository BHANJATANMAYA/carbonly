import { describe, it, expect } from 'vitest';
import { formatCalendarDate, generateGoogleCalendarLink } from '../services/calendarService';

describe('Google Calendar Link Service', () => {
  describe('formatCalendarDate', () => {
    it('formats dates correctly into basic ISO format', () => {
      // 2026-06-10T10:30:00 UTC
      const date = new Date(Date.UTC(2026, 5, 10, 10, 30, 0));
      expect(formatCalendarDate(date)).toBe('20260610T103000Z');
    });
  });

  describe('generateGoogleCalendarLink', () => {
    it('creates a valid calendar Deep Link', () => {
      const event = {
        title: 'Recycle Plastics',
        description: 'Take plastic waste to center',
        startDate: new Date(Date.UTC(2026, 5, 10, 10, 0, 0)),
        endDate: new Date(Date.UTC(2026, 5, 10, 11, 0, 0)),
        location: 'Local Recycling Station'
      };

      const url = generateGoogleCalendarLink(event);
      
      expect(url).toContain('https://calendar.google.com/calendar/render');
      expect(url).toContain('action=TEMPLATE');
      expect(url).toContain('text=Recycle+Plastics');
      expect(url).toContain('dates=20260610T100000Z%2F20260610T110000Z');
      expect(url).toContain('location=Local+Recycling+Station');
    });
  });
});
