// The AI voice for coach replies (docs/coach-voice-scope.md). Two ways in: the test switch COACH_AI_VOICE (free: staging, or the owner's token), and,
// with VOICE_SALES on, a voice code that was paid for (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). Neither is for production yet.
// The audio comes from the same service the conversation runs on. Kept: an anonymous count of characters for the day, and what is left on a code.
import { getStore } from '@netlify/blobs';
import { coachProvider, offeredProviders, pickerOn, type CoachProvider } from '../../src/lib/coachProvider.ts';
import { regionDecision, type HostGeo } from '../../src/lib/coachRegion.ts';
import { hostAllowed, storeNameFrom } from '../../src/lib/originHosts.ts';
import { tokenMatches } from '../../src/lib/ownerAuth.ts';
import { checkVoiceProof, speakable } from '../../src/lib/voiceProof.ts';
import { greetingText, CLOSING_TEXT } from '../../src/lib/siteMessages.ts';
import { capDay, type CounterStore } from '../../src/lib/dailyCap.ts';
import { forSpeech } from '../../src/lib/forSpeech.ts';
import { balanceOf, giveBack, normalizeCode, spend } from '../../src/lib/voiceBalance.ts';
import { addCount } from '../../src/lib/counters.ts';
import { noticeDecoyCode } from '../../src/lib/decoyCheck.ts';
import { salesMode } from '../../src/lib/voiceSales.ts';
import { defaultVoice, tierOfCode, voicesFor, type PaidVoice } from '../../src/lib/voiceCatalog.ts';
import { directed } from '../../src/lib/voiceDelivery.ts';

const ROUTE = '/api/speak';
const KEY = 'voice-chars';
/** Characters a day for each service. Cloudflare's free daily allowance is shared with the coach (3,000 characters of Aura-1 is about 4,100 of its 10,000 Neurons), so its limit is small; Venice's costs about 7 cents. COACH_VOICE_DAILY_CHARS changes both. */
const DEFAULT_DAILY_CHARS: Record<CoachProvider, number> = { venice: 20000, 'workers-ai': 3000, greenpt: 0 };
/** Paid characters a day for each service, so a fault cannot run up the bill. COACH_VOICE_PAID_DAILY_CHARS changes it. */
const DEFAULT_PAID_DAILY_CHARS = 200000;
const TIMEOUT_MS = 20000;
const SITE_TEXTS = [greetingText(5), CLOSING_TEXT];

interface Deps { fetch: (url: string, init: RequestInit) => Promise<Response>; store: CounterStore; voice?: CounterStore }

const json = (status: number, error: string): Response => new Response(JSON.stringify({ error }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

/** Takes `n` characters from today's allowance. Refuses when the store cannot be used: this spends money, unlike the breathing tool. */
async function take(store: CounterStore, provider: CoachProvider, n: number, paid: boolean): Promise<boolean> {
  const key = `${KEY}-${paid ? 'paid-' : ''}${provider}`;
  const set = Number(paid ? process.env.COACH_VOICE_PAID_DAILY_CHARS : process.env.COACH_VOICE_DAILY_CHARS);
  const limit = set > 0 ? set : paid ? DEFAULT_PAID_DAILY_CHARS : DEFAULT_DAILY_CHARS[provider];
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

/** Without a chosen voice, the site's one voice for the service. */
function request(provider: CoachProvider, text: string, chosen?: PaidVoice): { url: string; init: RequestInit } | null {
  if (provider === 'greenpt') return null; // GreenPT lists no speech model: a GreenPT conversation has the device voice only
  const post = (key: string | undefined, body: unknown): RequestInit => ({ method: 'POST', signal: AbortSignal.timeout(TIMEOUT_MS), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body) });
  if (provider === 'venice') {
    const key = process.env.VENICE_API_KEY;
    return key ? { url: 'https://api.venice.ai/api/v1/audio/speech', init: post(key, { model: chosen?.model === 'xai' ? 'tts-xai-v1' : 'tts-kokoro', voice: chosen?.voice ?? (process.env.COACH_VOICE_VENICE || 'af_sky'), input: chosen?.model === 'xai' ? directed(text) : text, response_format: 'mp3' }) } : null;
  }
  const key = process.env.CF_AI_TOKEN;
  const account = process.env.CF_AI_ACCOUNT_ID ?? '';
  return key && /^[0-9a-f]{32}$/i.test(account)
    ? { url: `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/deepgram/${chosen?.model === 'aura-2' ? 'aura-2-en' : 'aura-1'}`, init: post(key, { text, speaker: chosen?.voice ?? (process.env.COACH_VOICE_CLOUDFLARE || 'asteria'), encoding: 'mp3' }) }
    : null;
}

export async function handleSpeak(req: Request, netlify: { geo?: HostGeo } | undefined, deps: Deps): Promise<Response> {
  if (new URL(req.url).pathname !== ROUTE) return json(404, 'not found');
  if (req.method !== 'POST') return json(405, 'method');
  const mode = process.env.COACH_AI_VOICE; // 'on': anyone (staging, behind its password); 'owner': only with the owner's token (the plan for production)
  const free = mode === 'on' || mode === 'owner';
  const selling = salesMode(process.env) !== 'off';
  if (process.env.COACH_ENABLED !== 'true' || (!free && !selling)) return json(503, 'off');
  if (regionDecision(netlify?.geo) === 'denied') return json(403, 'region');
  let host = '';
  try { host = new URL(req.headers.get('origin') ?? '').hostname; } catch { host = ''; }
  if (!hostAllowed(host, process.env.COACH_EXTRA_HOSTS)) return json(403, 'origin');
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json(415, 'type');
  const raw = await req.text();
  if (raw.length > 8000) return json(413, 'size');
  let body: { text?: unknown; proof?: unknown; provider?: unknown; code?: unknown; voice?: unknown };
  try { body = JSON.parse(raw); } catch { return json(400, 'json'); }
  const { text } = body;
  const paid = body.code !== undefined;
  if (paid ? !selling : !free) return json(503, 'off');
  if (!paid && mode === 'owner' && !tokenMatches(req.headers.get('x-nenya-owner'), process.env.COACH_OWNER_TOKEN_HASH)) return json(403, 'owner');
  const code = paid ? normalizeCode(body.code) : null;
  if (paid && !code) return json(402, 'code');
  if (!speakable(text)) return json(400, 'text');
  const provider: CoachProvider = pickerOn() ? (body.provider as CoachProvider) : coachProvider();
  if (pickerOn() && !offeredProviders().includes(provider)) return json(400, 'provider');
  const secret = process.env.COACH_TICKET_SECRET;
  if (!secret) return json(500, 'config');
  if (!SITE_TEXTS.includes(text) && !checkVoiceProof(secret, provider, text, body.proof)) return json(403, 'proof');
  if (provider === 'greenpt') return json(400, 'no-voice'); // after the proof check; nothing is sent anywhere
  // A buyer's choice of voice, checked before anything is spent. The free test voice has no choice.
  let chosen: PaidVoice | undefined;
  if (code && body.voice !== undefined) {
    chosen = voicesFor(provider, tierOfCode(code)).find((v) => v.id === body.voice);
    if (!chosen) return json(403, 'voice');
  } else if (code && process.env.VOICE_TIERS === 'on') chosen = defaultVoice(provider, tierOfCode(code));
  const call = request(provider, forSpeech(text), chosen); // after the proof check, which is against the text as shown
  if (!call) return json(500, 'config');
  // The buyer's balance first, so a request with an empty code cannot use up the day's limit.
  if (code && !(await spend(deps.voice!, code, text.length).catch(() => false))) {
    // A well-formed code that was never granted: a plain count, and a question to the decoys (docs/decoys.md). The answer is the same either way.
    if ((await balanceOf(deps.voice!, code).catch(() => undefined)) === null) {
      await addCount(deps.store, 'voice.code.unknown');
      await noticeDecoyCode('nenya_voice', code, (e) => addCount(deps.store, e), { fetchFn: deps.fetch });
    }
    return json(402, 'balance');
  }
  const refund = async () => { if (code) await giveBack(deps.voice!, code, text.length).catch(() => console.error('speak: could not return characters')); };
  if (!(await take(deps.store, provider, text.length, paid))) { await refund(); return json(429, 'cap'); }
  try {
    const res = await deps.fetch(call.url, call.init);
    // An error comes back as JSON or text; audio may be labelled audio/* or as plain bytes.
    if (!res.ok || /json|text/i.test(res.headers.get('content-type') ?? '')) {
      console.error(`speak: ${provider} answered ${res.status} ${res.headers.get('content-type')}`);
      await refund();
      return json(502, 'voice');
    }
    return new Response(await res.arrayBuffer(), { status: 200, headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
  } catch {
    await refund();
    console.error(`speak: ${provider} did not answer`);
    return json(502, 'voice');
  }
}

export default (req: Request, netlify?: { geo?: HostGeo }): Promise<Response> =>
  handleSpeak(req, netlify, {
    fetch,
    store: getStore(storeNameFrom(process.env.COACH_STORE_NAME)) as unknown as CounterStore,
    voice: getStore({ name: `${storeNameFrom(process.env.COACH_STORE_NAME)}-voice`, consistency: 'strong' }) as unknown as CounterStore,
  });

// Spelled out, not ROUTE: Netlify reads this without running the file (tests/function-routes.test.mts).
export const config = { path: '/api/speak', rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
