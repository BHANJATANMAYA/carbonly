import { describe, it, expect } from 'vitest';
import { escapeHtml, sanitizeFull, sanitizeUrl } from '../utils/sanitize';

describe('Security Input Sanitizer', () => {
  describe('escapeHtml', () => {
    it('escapes typical XSS HTML characters', () => {
      const input = '<script>alert("XSS")</script>';
      const expected = '&lt;script&gt;alert(&quot;XSS&quot;)&lt;&#x2F;script&gt;';
      expect(escapeHtml(input)).toBe(expected);
    });

    it('escapes single and double quotes and slashes', () => {
      const input = "\"'//";
      const expected = '&quot;&#x27;&#x2F;&#x2F;';
      expect(escapeHtml(input)).toBe(expected);
    });
  });

  describe('sanitizeFull', () => {
    it('completely strips HTML tags and escapes characters', () => {
      const input = 'Hello <a href="http://evil.com">link</a> <script>danger</script>';
      const expected = 'Hello link danger';
      expect(sanitizeFull(input)).toBe(expected);
    });

    it('removes control characters from input strings', () => {
      const input = 'Text\x00with\x07control\x1Fchars';
      const expected = 'Textwithcontrolchars';
      expect(sanitizeFull(input)).toBe(expected);
    });
  });

  describe('sanitizeUrl', () => {
    it('allows valid http and https links', () => {
      expect(sanitizeUrl('https://google.com')).toBe('https://google.com');
      expect(sanitizeUrl('http://maps.google.com/test')).toBe('http://maps.google.com/test');
    });

    it('allows relative paths and anchors', () => {
      expect(sanitizeUrl('/dashboard')).toBe('/dashboard');
      expect(sanitizeUrl('#main-content')).toBe('#main-content');
    });

    it('neutralizes malicious javascript: or data: schemes', () => {
      expect(sanitizeUrl('javascript:alert(1)')).toBe('about:blank');
      expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('about:blank');
    });

    it('handles unexpected inputs gracefully', () => {
      expect(sanitizeUrl(null as any)).toBe('about:blank');
      expect(sanitizeUrl('')).toBe('');
    });
  });
});
