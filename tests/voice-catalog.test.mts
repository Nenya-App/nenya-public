// The voices for sale and the two kinds of code (docs/superpowers/specs/2026-12-30-voice-tiers-design.md).
import { ok } from './helpers.mts';
import { codeFor, normalizeCode, tierOfCode } from '../src/lib/voiceBalance.ts';
import { PAID_VOICES, PRICE_CENTS, defaultVoice, shortlist, voicesFor } from '../src/lib/voiceCatalog.ts';

const n = (m: string) => PAID_VOICES.filter((v) => v.model === m).length;
ok('the picked voices', n('kokoro') === 20 && n('aura-1') === 6 && n('xai') === 24 && n('aura-2') === 27);
ok('every voice once, with its service and tier', new Set(PAID_VOICES.map((v) => v.id)).size === PAID_VOICES.length && PAID_VOICES.every((v) => v.id === `${v.model}:${v.voice}` && v.provider === (v.model === 'kokoro' || v.model === 'xai' ? 'venice' : 'workers-ai') && v.tier === (v.model === 'kokoro' || v.model === 'aura-1' ? 'basic' : 'premium')));
ok('premium includes basic, on the same service only', voicesFor('venice', 'premium').length === 44 && voicesFor('venice', 'basic').length === 20 && voicesFor('workers-ai', 'premium').length === 33 && voicesFor('workers-ai', 'basic').length === 6 && voicesFor('venice', 'premium').every((v) => v.provider === 'venice'));
ok('defaults', defaultVoice('venice', 'basic').voice === 'af_sky' && defaultVoice('workers-ai', 'basic').voice === 'athena' && defaultVoice('venice', 'premium').voice === 'eve' && defaultVoice('workers-ai', 'premium').id === 'aura-2:asteria');
ok('the shortlist', shortlist('venice').map((v) => v.id).join() === 'xai:eve,xai:ara,xai:leo,xai:rex,kokoro:af_heart,kokoro:am_michael' && shortlist('workers-ai').map((v) => v.id).join() === 'aura-2:asteria,aura-2:thalia,aura-2:orion,aura-2:apollo,aura-1:athena,aura-1:arcas');
const label = (id: string) => PAID_VOICES.find((v) => v.id === id)!.label;
ok('Kokoro names say accent and speaker', label('kokoro:af_heart') === 'Heart, US woman' && label('kokoro:am_adam') === 'Adam, US man' && label('kokoro:bf_emma') === 'Emma, British woman' && label('kokoro:bm_lewis') === 'Lewis, British man');
ok('other names are capitalised', label('xai:eve') === 'Eve' && label('aura-2:asteria') === 'Asteria');
ok('prices', PRICE_CENTS.basic === 500 && PRICE_CENTS.premium === 800);

const a = codeFor('s', 'r'), p = codeFor('s', 'r', 'premium');
ok('tiers', a.startsWith('NVA-') && p.startsWith('NVP-') && a.slice(4) !== p.slice(4) && tierOfCode(a) === 'basic' && tierOfCode(p) === 'premium');
ok('typed back', normalizeCode(p.toLowerCase()) === p && normalizeCode(a.slice(4)) === a && normalizeCode(p.replace(/-/g, ' ')) === p);
ok('the basic value is what was already sold', a === 'NVA-A2S9D-4ATJH-9HPDC-5J84E' && a === codeFor('s', 'r', 'basic'));
// A code sold without tiers may itself begin with these letters: typed without its prefix, they are not a prefix.
ok('a bare code that begins NVA or NVP is kept whole', normalizeCode('NVPAB-CDEFG-HJKMN-PQRST') === 'NVA-NVPAB-CDEFG-HJKMN-PQRST' && normalizeCode('NVAAB-CDEFG-HJKMN-PQRST') === 'NVA-NVAAB-CDEFG-HJKMN-PQRST');
