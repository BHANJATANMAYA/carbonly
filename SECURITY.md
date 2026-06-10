# Security Policy

## Threat Model

Carbonly is designed with a robust security posture to mitigate risks associated with client-side applications and external API integrations:

| Threat | Risk Level | Mitigation Strategy |
|---|---|---|
| **Cross-Site Scripting (XSS)** | High | Use React's built-in escaping, combined with custom sanitization utilities (`sanitize.ts`) to strip HTML/javascript from user inputs and AI outputs before rendering. |
| **API Key Exposure** | Medium | Use environment variables via Vite (`VITE_` prefix) and secure hosting configurations. Build client-side services to degrade gracefully and fallback to static/local mock data if keys are absent. |
| **Prompt Injection** | Medium | Secure the Gemini AI Coach system prompt. Instruct the model to operate as a focused carbon footprint coach and block requests seeking to alter its instructions or retrieve sensitive API context. |
| **Data Privacy** | Medium | Firestore security rules restrict user data access to authenticated owners only. Anonymize query analytics logged to Google services to prevent PI exposure. |
| **Rate Limiting / Abuse** | Low | Client-side rate limiting on chat endpoints to prevent excessive API billing. |

## Input Sanitization Approach
Every user-provided input, especially queries to the AI Coach, is sanitized prior to processing:
- Special HTML characters are escaped (`&`, `<`, `>`, `"`, `'`).
- Control characters and dangerous URL schemes (e.g. `javascript:`, `data:`) are stripped.
- A strict allowlist is enforced on redirect/external links.

## Rate Limiting Strategy
- Client-side token bucket rate limiter limiting AI Coach queries to a maximum of 10 requests per minute per session.
- Exponential backoff algorithm applied to retried requests.

## Third-Party API Failure Handling
To avoid single-points-of-failure (SPOF) and ensure high availability, all external API services (Google Maps, Cloud Translation, Vertex AI, etc.) implement:
- **Timeouts**: Fast timeouts (8 seconds) to prevent UI blocking.
- **Retries**: Up to 3 attempts with jittered backoff.
- **Fail-Safe Fallbacks**: Graceful degradation to local/mock datasets when APIs are offline or rate-limited.

## Vulnerability Reporting
Please report security vulnerabilities to the maintainers at `security@carbonly.earth`. We respond to reports within 48 hours and coordinate a public release timeline in accordance with responsible disclosure practices.

## Audit Status
| Component | Date Audited | Scope | Status |
|---|---|---|---|
| Front-End Sanitization | 2026-06-10 | XSS & Injection | Passed |
| Gemini API Client | 2026-06-10 | System prompt shielding | Passed |
| Firebase Security Rules| 2026-06-10 | Firestore read/write restrictions | Passed |
