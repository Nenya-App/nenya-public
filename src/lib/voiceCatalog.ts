// The voices for sale and the two tiers (docs/superpowers/specs/2026-12-30-voice-tiers-design.md). One list for the page
// and the server, so this file stays safe for the browser: no node: imports.
export type Tier = 'basic' | 'premium';
export type VoiceModel = 'kokoro' | 'xai' | 'aura-1' | 'aura-2';
export interface PaidVoice { id: string; model: VoiceModel; voice: string; provider: 'venice' | 'workers-ai'; tier: Tier; label: string }

export const PRICE_CENTS: Record<Tier, number> = { basic: 500, premium: 800 };
/** The tier is part of the code. Expects a code as normalizeCode (voiceBalance.ts) writes it. */
export const tierOfCode = (code: string): Tier => (code.startsWith('NVP-') ? 'premium' : 'basic');

export const CODE_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O or U: they are misread
export const formatCode = (body: string, tier: Tier): string => `${tier === 'premium' ? 'NVP' : 'NVA'}-${body.match(/.{5}/g)!.join('-')}`;

/** A code as typed, in the one written form, or null if it cannot be a code. The page and the server read codes the same way. */
export function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 80) return null;
  let body = raw.toUpperCase().replace(/[\s-]/g, '');
  let tier: Tier = 'basic';
  // Only a 23-character code carries a prefix: a bare 20-character one may itself begin NVA or NVP.
  if (body.length === 23 && /^NV[AP]/.test(body)) {
    if (body.startsWith('NVP')) tier = 'premium';
    body = body.slice(3);
  }
  body = body.replace(/O/g, '0').replace(/[IL]/g, '1');
  return body.length === 20 && [...body].every((c) => CODE_ALPHABET.includes(c)) ? formatCode(body, tier) : null;
}

const MODELS: Record<VoiceModel, { provider: PaidVoice['provider']; tier: Tier; voices: string }> = {
  kokoro: { provider: 'venice', tier: 'basic', voices: 'af_aoede af_heart af_nicole af_sarah af_sky am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa bf_alice bf_emma bf_lily bm_fable bm_george bm_lewis' },
  xai: { provider: 'venice', tier: 'premium', voices: 'altair ara atlas carina castor celeste cosmo eve helios helix iris kepler leo lumen luna lux naksh orion rex rigel sal ursa zagan zenith' },
  'aura-1': { provider: 'workers-ai', tier: 'basic', voices: 'angus arcas athena zeus helios stella' },
  'aura-2': { provider: 'workers-ai', tier: 'premium', voices: 'amalthea apollo arcas aries asteria athena callista cora cordelia delia draco electra hyperion iris janus jupiter minerva neptune odysseus orion pandora phoebe pluto saturn thalia theia vesta' },
};
const KOKORO_SPEAKERS: Record<string, string> = { af: 'US woman', am: 'US man', bf: 'British woman', bm: 'British man' };
const capital = (s: string): string => s[0].toUpperCase() + s.slice(1);
function labelFor(model: VoiceModel, voice: string): string {
  if (model !== 'kokoro') return capital(voice);
  const [prefix, name] = voice.split('_');
  return `${capital(name)}, ${KOKORO_SPEAKERS[prefix]}`;
}

export const PAID_VOICES: PaidVoice[] = (Object.keys(MODELS) as VoiceModel[]).flatMap((model) => {
  const { provider, tier, voices } = MODELS[model];
  return voices.split(' ').map((voice) => ({ id: `${model}:${voice}`, model, voice, provider, tier, label: labelFor(model, voice) }));
});

/** The voices a code of this tier may use on this service. Premium includes Basic. */
export const voicesFor = (provider: string, tier: Tier): PaidVoice[] =>
  PAID_VOICES.filter((v) => v.provider === provider && (tier === 'premium' || v.tier === 'basic'));

const byId = (id: string): PaidVoice => PAID_VOICES.find((v) => v.id === id)!;
const DEFAULTS: Record<string, Record<Tier, string>> = {
  venice: { basic: 'kokoro:af_sky', premium: 'xai:eve' },
  'workers-ai': { basic: 'aura-1:athena', premium: 'aura-2:asteria' },
};
/** For 'venice' or 'workers-ai'. */
export const defaultVoice = (provider: string, tier: Tier): PaidVoice => byId(DEFAULTS[provider][tier]);

const SHORTLISTS: Record<string, string[]> = {
  venice: ['xai:eve', 'xai:ara', 'xai:leo', 'xai:rex', 'kokoro:af_heart', 'kokoro:am_michael'],
  'workers-ai': ['aura-2:asteria', 'aura-2:thalia', 'aura-2:orion', 'aura-2:apollo', 'aura-1:athena', 'aura-1:arcas'],
};
/** The few voices shown before "Show all voices". */
export const shortlist = (provider: string): PaidVoice[] => (SHORTLISTS[provider] ?? []).map(byId);

/** A voice's name where it is read out alone: a name can be in both tiers of a service. */
export const spokenName = (v: PaidVoice): string => (v.tier === 'premium' ? `${v.label}, Premium` : v.label);

/** The fixed recording of a voice, stored on the site. */
export const sampleUrl = (v: PaidVoice): string => `/voice-samples/${v.model}-${v.voice}.mp3`;

/** The voice a conversation reads with: the visitor's pick while their code (none yet: either tier) allows it, otherwise the service's default. */
export function chosenVoice(provider: string | undefined, code: string, picked: string | null): PaidVoice | undefined {
  if (!provider || !DEFAULTS[provider]) return undefined;
  return voicesFor(provider, code ? tierOfCode(code) : 'premium').find((v) => v.id === picked) ?? defaultVoice(provider, code ? tierOfCode(code) : 'basic');
}
