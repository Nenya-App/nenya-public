// Numbers the reviewer application form and the server share (no server-only imports, so the page can use them).
/** Days an application is kept when the owner has not decided it. */
export const APPLY_KEEP_DAYS = 30;
/** Longest each field may be. */
export const LIMITS = { name: 100, email: 200, about: 1000 } as const;
