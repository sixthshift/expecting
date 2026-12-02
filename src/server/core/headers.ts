// What every response Expecting draws carries, whatever drew it: no page of
// Expecting may be shown inside another site's frame, where a click meant for
// that site could land on Allow at /connect, or on anything else (clickjacking).

/** The headers set on every response. */
export const ALWAYS = {
  "content-security-policy": "frame-ancestors 'none'",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
} as const;

/** `response` with ALWAYS set. A copy: some responses' headers can't be changed (Response.redirect's). */
export function hardened(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(ALWAYS)) if (!headers.has(key)) headers.set(key, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
