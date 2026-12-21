// Refuses a POST to "/" that did not come from this site's own functions (src/lib/formPostKey.ts). Only the two hidden Netlify forms in index.html take a POST there.
import { formPostAllowed, FORM_POST_HEADER } from '../../src/lib/formPostKey.ts';

declare const Netlify: { env: { get(name: string): string | undefined } };

export default async (req: Request, context: { next(): Promise<Response> }) => {
  const ok = await formPostAllowed(req.method, req.headers.get(FORM_POST_HEADER), Netlify.env.get('COACH_SIGNING_KEY'));
  if (!ok) return new Response(null, { status: 403, headers: { 'Cache-Control': 'no-store' } });
  return context.next();
};
