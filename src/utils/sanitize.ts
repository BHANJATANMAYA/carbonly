/**
 * Sanitizes and escapes user input to prevent Cross-Site Scripting (XSS) and injection attacks.
 */

/**
 * Escapes characters that have special meaning in HTML.
 */
export function escapeHtml(str: string): string {
  if (typeof str !== 'string') {
    return '';
  }
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Strips HTML tags and escapes special characters.
 */
export function sanitizeFull(str: string): string {
  if (typeof str !== 'string') {
    return '';
  }
  // Strip control characters (except tab and newline)
  const noControl = str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '');
  
  // Basic tag stripping
  const noTags = noControl.replace(/<[^>]*>/g, '');
  
  // Escape remaining characters
  return escapeHtml(noTags);
}

/**
 * Validates and sanitizes a URL to prevent javascript: or data: URI schemes.
 */
export function sanitizeUrl(url: string): string {
  if (typeof url !== 'string') {
    return 'about:blank';
  }
  
  const trimmed = url.trim();
  
  // Allow empty or relative paths
  if (trimmed === '' || trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }
  
  // Allow only http and https protocols
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch (_e) {
    // If it's not a valid absolute URL, it might be a relative path that didn't match startsWith('/')
    if (!trimmed.includes(':') && !trimmed.startsWith('//')) {
      return trimmed;
    }
  }
  
  return 'about:blank';
}
