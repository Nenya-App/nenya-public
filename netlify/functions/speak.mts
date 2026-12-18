// The AI voice for coach replies (docs/coach-voice-scope.md). A test build of the paid voice: there is no payment step, so it must stay off in production.
// The audio comes from the same service the conversation runs on. Nothing is stored or logged but one anonymous count of characters for the day.
import { getStore } from '@netlify/blobs';
import { coachProvider, offeredProviders, pickerOn, type CoachProvider } from '../../src/lib/coachProvider.ts';
import { regionDecision, type HostGeo } from '../../src/lib/coachRegion.ts';
import { hostAllowed, storeNameFrom } from '../../src/lib/originHosts.ts';
import { tokenMatches } from '../../src/lib/ownerAuth.ts';
import { checkVoiceProof, speakable } from '../../src/lib/voiceProof.ts';
import { greetingText, CLOSING_TEXT } from '../../src/lib/siteMessages.ts';
import { capDay, type CounterStore } from '../../src/lib/dailyCap.ts';
import { forSpeech } from '../../src/lib/forSpeech.ts';

const ROUTE = '/api/speak';
const KEY = 'voice-chars';
/** Characters a day for each service. Cloudflare's free daily allowance is shared with the coach (3,000 characters of Aura-1 is about 4,100 of its 10,000 Neurons), so its limit is small; Venice's costs about 7 cents. COACH_VOICE_DAILY_CHARS changes both. */
const DEFAULT_DAILY_CHARS: Record<CoachProvider, number> = { venice: 20000, 'workers-ai': 3000, greenpt: 0 };
const TIMEOUT_MS = 20000;
const SITE_TEXTS = [greetingText(5), CLOSING_TEXT];

interface Deps { fetch: (url: string, init: RequestInit) => Promise<Response>; store: CounterStore }

const json = (status: number, error: string): Response => new Response(JSON.stringify({ error }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

/** Takes `n` characters from today's allowance. Refuses when the store cannot be used: this spends money, unlike the breathing tool. */
async function take(store: CounterStore, provider: CoachProvider, n: number): Promise<boolean> {
  const key = `${KEY}-${provider}`;
  const limit = Number(process.env.COACH_VOICE_DAILY_CHARS) > 0 ? Number(process.env.COACH_VOICE_DAILY_CHARS) : DEFAULT_DAILY_CHARS[provider];
  const day = capDay();
  try {
    for (let i = 0; i < 4; i++) {
      const cur = await store.getWithMetadata(key, { type: 'text' });
      const [d, c] = (cur?.data ?? '').split(':');
      const used = d === day ? Number(c) || 0 : 0;
      if (used + n > limit) return false;
      const res = await store.set(key, `${day}:${used + n}`, cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
      if (res.modified) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function request(provider: CoachProvider, text: string): { url: string; init: RequestInit } | null {
  if (provider === 'greenpt') return null; // GreenPT lists no speech model: a GreenPT conversation has the device voice only
  const post = (key: string | undefined, body: unknown): RequestInit => ({ method: 'POST', signal: AbortSignal.timeout(TIMEOUT_MS), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body) });
  if (provider === 'venice') {
    const key = process.env.VENICE_API_KEY;
    return key ? { url: 'https://api.venice.ai/api/v1/audio/speech', init: post(key, { model: 'tts-kokoro', voice: process.env.COACH_VOICE_VENICE || 'af_sky', input: text, response_format: 'mp3' }) } : null;
  }
  const key = process.env.CF_AI_TOKEN;
  const account = process.env.CF_AI_ACCOUNT_ID ?? '';
  return key && /^[0-9a-f]{32}$/i.test(account)
    ? { url: `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/deepgram/aura-1`, init: post(key, { text, speaker: process.env.COACH_VOICE_CLOUDFLARE || 'asteria', encoding: 'mp3' }) }
    : null;
}

export async function handleSpeak(req: Request, netlify: { geo?: HostGeo } | undefined, deps: Deps): Promise<Response> {
  if (new URL(req.url).pathname !== ROUTE) return json(404, 'not found');
  if (req.method !== 'POST') return json(405, 'method');
  const mode = process.env.COACH_AI_VOICE; // 'on': anyone (staging, behind its password); 'owner': only with the owner's token (the plan for production)
  if (process.env.COACH_ENABLED !== 'true' || (mode !== 'on' && mode !== 'owner')) return json(503, 'off');
  if (mode === 'owner' && !tokenMatches(req.headers.get('x-nenya-owner'), process.env.COACH_OWNER_TOKEN_HASH)) return json(403, 'owner');
  if (regionDecision(netlify?.geo) === 'denied') return json(403, 'region');
  let host = '';
  try { host = new URL(req.headers.get('origin') ?? '').hostname; } catch { host = ''; }
  if (!hostAllowed(host, process.env.COACH_EXTRA_HOSTS)) return json(403, 'origin');
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json(415, 'type');
  const raw = await req.text();
  if (raw.length > 8000) return json(413, 'size');
  let body: { text?: unknown; proof?: unknown; provider?: unknown };
  try { body = JSON.parse(raw); } catch { return json(400, 'json'); }
  const { text } = body;
  if (!speakable(text)) return json(400, 'text');
  const provider: CoachProvider = pickerOn() ? (body.provider as CoachProvider) : coachProvider();
  if (pickerOn() && !offeredProviders().includes(provider)) return json(400, 'provider');
  const secret = process.env.COACH_TICKET_SECRET;
  if (!secret) return json(500, 'config');
  if (!SITE_TEXTS.includes(text) && !checkVoiceProof(secret, provider, text, body.proof)) return json(403, 'proof');
  if (provider === 'greenpt') return json(400, 'no-voice'); // after the proof check; nothing is sent anywhere
  const call = request(provider, forSpeech(text)); // after the proof check, which is against the text as shown
  if (!call) return json(500, 'config');
  if (!(await take(deps.store, provider, text.length))) return json(429, 'cap');
  try {
    const res = await deps.fetch(call.url, call.init);
    // An error comes back as JSON or text; audio may be labelled audio/* or as plain bytes.
    if (!res.ok || /json|text/i.test(res.headers.get('content-type') ?? '')) {
      console.error(`speak: ${provider} answered ${res.status} ${res.headers.get('content-type')}`);
      return json(502, 'voice');
    }
    return new Response(await res.arrayBuffer(), { status: 200, headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
  } catch {
    console.error(`speak: ${provider} did not answer`);
    return json(502, 'voice');
  }
}

export default (req: Request, netlify?: { geo?: HostGeo }): Promise<Response> =>
  handleSpeak(req, netlify, { fetch, store: getStore(storeNameFrom(process.env.COACH_STORE_NAME)) as unknown as CounterStore });

// Spelled out, not ROUTE: Netlify reads this without running the file (tests/function-routes.test.mts).
export const config = { path: '/api/speak', rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
