// The voices the sample script records, the request for each, and the page to listen on (scripts/voice-samples.mts).
export type Model = 'kokoro' | 'xai' | 'aura-1' | 'aura-2';
export interface Voice { model: Model; voice: string; trial?: 'plain' | 'slow' | 'tags' | 'punct' }
export interface Keys { venice?: string; cfToken?: string; cfAccount?: string }

export const SAMPLE_TEXT = 'Take a moment to notice your breath. There is no rush. When you are ready, you can tell me what is on your mind, or we can simply sit quietly for a while.';

const list = (model: Model, names: string): Voice[] => names.split(' ').map((voice) => ({ model, voice }));

// Read from each service's published voice list on 2026-12-30.
export const VOICES: Voice[] = [
  ...list('kokoro', 'af_alloy af_aoede af_bella af_heart af_jadzia af_jessica af_kore af_nicole af_nova af_river af_sarah af_sky am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa bf_alice bf_emma bf_lily bm_daniel bm_fable bm_george bm_lewis'),
  ...list('xai', 'altair ara atlas carina castor celeste cosmo eve helios helix iris kepler leo lumen luna lux naksh orion perseus rex rigel sal sirius ursa zagan zenith'),
  ...list('aura-1', 'angus asteria arcas orion orpheus athena luna zeus perseus helios hera stella'),
  ...list('aura-2', 'amalthea andromeda apollo arcas aries asteria athena atlas aurora callista cora cordelia delia draco electra harmonia helena hera hermes hyperion iris janus juno jupiter luna mars minerva neptune odysseus ophelia orion orpheus pandora phoebe pluto saturn thalia theia vesta zeus'),
];

// Can delivery be directed? One voice of each model, several ways. Venice documents speed; neither service documents tags, which may be read aloud as words.
// Aura has no speed or style setting; Deepgram suggests punctuation for pauses.
const TAGGED = '<soft>Take a moment to notice your breath.</soft> [pause] There is no rush. [long-pause] <slow>When you are ready, you can tell me what is on your mind, or we can simply sit quietly for a while.</slow>';
const PUNCTUATED = 'Take a moment... to notice your breath. There is no rush - none at all. When you are ready... you can tell me what is on your mind - or we can simply sit quietly, for a while.';
type Trial = NonNullable<Voice['trial']>;
const tried = (model: Model, voice: string, trials: string): Voice[] => trials.split(' ').map((trial) => ({ model, voice, trial: trial as Trial }));
export const DELIVERY: Voice[] = [
  ...tried('xai', 'eve', 'plain slow tags'), // no punctuation trial: its tags were already heard to work
  ...tried('kokoro', 'af_sky', 'plain slow tags punct'),
  ...tried('aura-1', 'athena', 'plain tags punct'),
  ...tried('aura-2', 'asteria', 'plain tags punct'),
];
const TRIAL_NAMES: Record<Trial, string> = { plain: 'as usual', slow: 'slower (speed 0.85)', tags: 'with pause and soft tags', punct: 'with pauses written as punctuation' };
const wordsFor = (v: Voice): string => (v.trial === 'tags' ? TAGGED : v.trial === 'punct' ? PUNCTUATED : SAMPLE_TEXT);

export const MODEL_NAMES: Record<Model, string> = { kokoro: 'Kokoro (Venice)', xai: 'xAI (Venice)', 'aura-1': 'Aura-1 (Cloudflare)', 'aura-2': 'Aura-2 (Cloudflare)' };
export const onVenice = (m: Model): boolean => m === 'kokoro' || m === 'xai';
export const fileFor = (v: Voice): string => `${v.model}-${v.voice}${v.trial ? `-${v.trial}` : ''}.mp3`;

export function sampleRequest(v: Voice, keys: Keys): { url: string; init: RequestInit } {
  const post = (key: string | undefined, body: unknown): RequestInit => ({ method: 'POST', signal: AbortSignal.timeout(60_000), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body) });
  if (onVenice(v.model)) {
    return { url: 'https://api.venice.ai/api/v1/audio/speech', init: post(keys.venice, { model: v.model === 'kokoro' ? 'tts-kokoro' : 'tts-xai-v1', voice: v.voice, input: wordsFor(v), ...(v.trial === 'slow' ? { speed: 0.85 } : {}), response_format: 'mp3' }) };
  }
  return { url: `https://api.cloudflare.com/client/v4/accounts/${keys.cfAccount}/ai/run/@cf/deepgram/${v.model === 'aura-1' ? 'aura-1' : 'aura-2-en'}`, init: post(keys.cfToken, { text: wordsFor(v), speaker: v.voice, encoding: 'mp3' }) };
}

export function samplePage(made: Voice[]): string {
  const sections = (Object.keys(MODEL_NAMES) as Model[]).map((m) => {
    const rows = made.filter((v) => v.model === m && !v.trial).map((v) => `<li><label><input type="checkbox" value="${m} ${v.voice}"> ${v.voice}</label><audio controls preload="none" src="${fileFor(v)}"></audio></li>`);
    return rows.length ? `<h2>${MODEL_NAMES[m]}</h2><ul>${rows.join('')}</ul>` : '';
  });
  const trials = (Object.keys(MODEL_NAMES) as Model[]).map((m) => {
    const rows = made.filter((v) => v.model === m && v.trial).map((v) => `<li><label>${v.voice}, ${TRIAL_NAMES[v.trial!]}</label><audio controls preload="none" src="${fileFor(v)}"></audio></li>`);
    return rows.length ? `<h3>${MODEL_NAMES[m]}</h3><ul>${rows.join('')}</ul>` : '';
  }).join('');
  if (trials) sections.unshift(`<h2>How it reads</h2><p>Listen for pauses and pace, and whether any tag or punctuation mark is spoken as a word.</p>${trials}`);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Voice samples</title>
<style>body{font:16px system-ui;margin:2rem auto;max-width:36rem;padding:0 1rem}ul{list-style:none;padding:0}li{display:flex;gap:1rem;align-items:center;justify-content:space-between;margin:.4rem 0}#picked{position:sticky;bottom:0;background:#F5F1ED;color:#222;padding:.8rem}</style>
<h1>Voice samples</h1><p>Every voice reads: “${SAMPLE_TEXT}” Tick the ones you like.</p>
${sections.join('\n')}
<p id="picked">Picked: none yet</p>
<script>
const box = document.getElementById('picked');
document.addEventListener('change', () => { box.textContent = 'Picked: ' + ([...document.querySelectorAll('input:checked')].map((i) => i.value).join(', ') || 'none yet'); });
document.addEventListener('play', (e) => { for (const a of document.querySelectorAll('audio')) if (a !== e.target) a.pause(); }, true);
</script></html>
`;
}
