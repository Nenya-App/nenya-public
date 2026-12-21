// Keeps strangers out of the two Netlify forms (verified-transcript, submission-alert). Those forms take a POST to "/" from anyone who knows the form name, which
// is how an advertisement reached the owner's inbox on 2026-12-20. Our own functions (report, submit) post their alerts with this header; the edge function in
// netlify/edge-functions/form-guard.ts refuses any other POST to "/". The header is derived from a secret the site already holds (COACH_SIGNING_KEY), so no new
// setting is needed. With no key set, nothing is blocked (the same open behaviour as before), so a missing key never stops an alert from the site itself.
export const FORM_POST_HEADER = 'x-nenya-form';

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

/** The header value for a secret, or null when there is no secret. */
export async function formPostKey(secret: string | undefined): Promise<string | null> {
  if (!secret) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode('nenya-form-post-v1')));
}

/** Whether a request may go on: anything but a POST, any request when there is no secret, or a POST carrying the right header. */
export async function formPostAllowed(method: string, header: string | null, secret: string | undefined): Promise<boolean> {
  if (method.toUpperCase() !== 'POST') return true;
  const want = await formPostKey(secret);
  if (want === null) return true;
  return header !== null && header.length === want.length && header === want;
}

/** Headers for the site's own alert POST: the key header when a secret is set, otherwise none. */
export async function formHeaders(secret: string | undefined = process.env.COACH_SIGNING_KEY): Promise<Record<string, string>> {
  const k = await formPostKey(secret);
  return k ? { [FORM_POST_HEADER]: k } : {};
}
