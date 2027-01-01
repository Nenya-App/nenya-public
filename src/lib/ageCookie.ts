// The name and erasing line of the coach's adult-pass cookie, on their own so the page can use them (src/lib/agePass.ts signs with node:crypto).
export const AGE_COOKIE = 'nenya_age';
/** Expires the pass. The same path it was set with, or the browser would keep it. */
export const clearedCookie = `${AGE_COOKIE}=; Max-Age=0; Path=/api/; Secure; SameSite=Strict`;
