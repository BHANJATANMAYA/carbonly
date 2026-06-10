/**
 * Shared secure API client with timeout, retry logic, and error sanitization.
 */

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  backoffMs?: number;
}

export class APIError extends Error {
  public status?: number;
  public code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Sanitizes strings (like error messages) to remove potential API keys or sensitive project IDs.
 */
export function sanitizeErrorMessage(message: string): string {
  if (!message) {
    return 'Unknown API error';
  }
  // Replace anything that looks like an AIzaSy... Google API key (39 chars)
  let clean = message.replace(/AIzaSy[A-Za-z0-9_-]{33}/g, '[REDACTED_API_KEY]');
  
  // Replace typical Firebase project IDs (e.g. "carbonly-12345") or UUIDs
  clean = clean.replace(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/gi, '[REDACTED_ID]');
  
  return clean;
}

/**
 * Executes a fetch request with timeout, automatic retry, and clean error reporting.
 */
export async function safeRequest<T>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    timeoutMs = 8000, // 8 seconds default timeout
    retries = 3,      // 3 retry attempts
    backoffMs = 300,  // initial backoff
    ...fetchOptions
  } = options;

  let lastError: any = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);

    try {
      if (attempt > 0) {
        // Backoff delay before retry (with slight jitter)
        const delay = backoffMs * Math.pow(2, attempt - 1) * (0.8 + Math.random() * 0.4);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }

      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      });

      clearTimeout(id);

      if (!response.ok) {
        let errorBody = '';
        try {
          errorBody = await response.text();
        } catch (_e) {
          // ignore
        }
        throw new APIError(
          `Request failed with status ${response.status}: ${errorBody || response.statusText}`,
          response.status
        );
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return (await response.json()) as T;
      } else {
        return (await response.text()) as unknown as T;
      }
    } catch (error: any) {
      clearTimeout(id);
      
      let formattedError: APIError;
      if (error.name === 'AbortError') {
        formattedError = new APIError(`Request timed out after ${timeoutMs}ms`, 408, 'TIMEOUT');
      } else if (error instanceof APIError) {
        formattedError = error;
      } else {
        formattedError = new APIError(error.message || 'Network error', 500, 'NETWORK_ERROR');
      }

      lastError = formattedError;

      // Don't retry on certain client errors like 400, 401, 403, 404
      if (
        formattedError.status &&
        formattedError.status >= 400 &&
        formattedError.status < 500 &&
        formattedError.status !== 408 // retry on timeout
      ) {
        break;
      }
    }
  }

  // Sanitise the error message before throwing
  const sanitizedMessage = sanitizeErrorMessage(lastError?.message || 'Request failed');
  throw new APIError(sanitizedMessage, lastError?.status, lastError?.code);
}
