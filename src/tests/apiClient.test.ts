import { describe, it, expect, vi, beforeEach } from 'vitest';
import { safeRequest, sanitizeErrorMessage, APIError } from '../services/apiClient';

describe('Shared API Client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('sanitizeErrorMessage', () => {
    it('redacts Google API keys', () => {
      const mockKey = 'AIzaSy' + 'x'.repeat(33);
      const msg = `Failed call to https://googleapis.com?key=${mockKey}`;
      const clean = sanitizeErrorMessage(msg);
      expect(clean).toContain('[REDACTED_API_KEY]');
      expect(clean).not.toContain('AIzaSy');
    });

    it('redacts UUID-like patterns', () => {
      const msg = 'Error project-id 123e4567-e89b-12d3-a456-426614174000 not found';
      const clean = sanitizeErrorMessage(msg);
      expect(clean).toContain('[REDACTED_ID]');
      expect(clean).not.toContain('123e4567');
    });
  });

  describe('safeRequest', () => {
    it('successfully parses valid JSON response', async () => {
      const mockResponse = { data: 'test' };
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        headers: {
          get: () => 'application/json',
        },
        json: async () => mockResponse,
      });

      const res = await safeRequest('https://api.test.com');
      expect(res).toEqual(mockResponse);
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('throws APIError on non-ok statuses', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        text: async () => 'Resource not found',
      });

      await expect(safeRequest('https://api.test.com', { retries: 0 })).rejects.toThrow(APIError);
    });

    it('retries requests on network or timeout errors', async () => {
      // Return error for first 2 attempts, succeed on 3rd
      let count = 0;
      globalThis.fetch = vi.fn().mockImplementation(async () => {
        count++;
        if (count < 3) {
          throw new TypeError('Network error');
        }
        return {
          ok: true,
          headers: {
            get: () => 'application/json',
          },
          json: async () => ({ success: true }),
        };
      });

      const res = await safeRequest('https://api.test.com', { retries: 3, backoffMs: 1 });
      expect(res).toEqual({ success: true });
      expect(fetch).toHaveBeenCalledTimes(3);
    });
  });
});
