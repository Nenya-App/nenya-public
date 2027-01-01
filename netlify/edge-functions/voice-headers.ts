// The buying page, /voice, is the one page that loads Stripe's script and form, so it alone gets a wider policy (netlify.toml has the policy every other page
// keeps). Set here, not in netlify.toml: two header rules on one path would both be enforced, and the stricter one would block the form.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://js.stripe.com https://*.js.stripe.com https://checkout.stripe.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob: https://*.stripe.com https://*.link.com",
  "connect-src 'self' https://api.stripe.com https://checkout.stripe.com https://link.com https://*.link.com",
  "frame-src https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://checkout.stripe.com https://link.com https://*.link.com",
  "frame-ancestors 'none'",
  "worker-src 'none'",
  "form-action 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

export default async (_req: Request, context: { next(): Promise<Response> }) => {
  const page = await context.next();
  const res = new Response(page.body, page);
  res.headers.set('Content-Security-Policy', CSP);
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com" "https://checkout.stripe.com"), usb=(), interest-cohort=(), browsing-topics=()');
  res.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  return res;
};
