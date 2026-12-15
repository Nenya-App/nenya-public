// VITE_BREATHING_SHARE (off by default; docs/breathing-choices-share-scope.md, step 2): the coach's opening picker "I'd like to talk about…",
// with breathing and look choices. It stays off until the Terms name what is sent and it has been tried on staging.
export const breathingShareOn = (): boolean => import.meta.env?.VITE_BREATHING_SHARE === 'on';
