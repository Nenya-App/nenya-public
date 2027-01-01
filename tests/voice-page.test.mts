// The buying page, /voice (docs/superpowers/specs/2026-12-29-voice-buy-page-design.md): Stripe's form on Nenya's own page, and nowhere else.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ok } from './helpers.mts';
import { checkoutParams } from '../src/lib/voiceSales.ts';
import voiceHeaders from '../netlify/edge-functions/voice-headers.ts';

const src = (f: string) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const toml = src('netlify.toml');

const p: any = checkoutParams('https://nenya.biz', 's');
ok('the session is for the embedded page and comes back to the code screen', p.ui_mode === 'embedded_page' && p.return_url === 'https://nenya.biz/coach#voice={CHECKOUT_SESSION_ID}' && !('success_url' in p) && !('cancel_url' in p));

ok('/voice is its own built page, rewritten like the others', existsSync(new URL('../voice/index.html', import.meta.url)) && /from = "\/voice"\s*\n\s*to = "\/voice\/index\.html"\s*\n\s*status = 200/.test(toml) && /'voice\/index\.html'/.test(src('vite.config.ts')));
ok('its own headers come from a function on /voice only', [...toml.matchAll(/path = "([^"]*)"\s*\n\s*function = "voice-headers"/g)].map((m) => m[1]).join() === '/voice,/voice/*');

const strict = /Content-Security-Policy = "([^"]*)"/.exec(toml)![1];
const out = await voiceHeaders(new Request('https://nenya.biz/voice'), { next: async () => new Response('x', { headers: { 'Content-Security-Policy': strict, 'Permissions-Policy': 'payment=()', 'Cross-Origin-Opener-Policy': 'same-origin', 'X-Frame-Options': 'DENY' } }) });
const csp = out.headers.get('content-security-policy') ?? '';
const directive = (d: string) => csp.split(';').map((x) => x.trim()).find((x) => x.startsWith(d + ' ')) ?? '';
ok('the page may load Stripe’s script and frames, and Link', /https:\/\/js\.stripe\.com/.test(directive('script-src')) && /https:\/\/checkout\.stripe\.com/.test(directive('frame-src')) && /https:\/\/link\.com/.test(directive('frame-src')) && /https:\/\/api\.stripe\.com/.test(directive('connect-src')));
ok('and nothing else is loosened: no inline or eval scripts, still unframeable', !/unsafe|\*\s|\shttps:(\s|;|$)/.test(directive('script-src')) && directive('frame-ancestors') === "frame-ancestors 'none'" && directive('default-src') === "default-src 'self'" && out.headers.get('x-frame-options') === 'DENY');
ok('payment is allowed to Stripe there, and its pop-ups can answer', /payment=\(self "https:\/\/js\.stripe\.com" "https:\/\/checkout\.stripe\.com"\)/.test(out.headers.get('permissions-policy') ?? '') && /camera=\(\)/.test(out.headers.get('permissions-policy') ?? '') && out.headers.get('cross-origin-opener-policy') === 'same-origin-allow-popups');
ok('no other page’s policy names Stripe', !/stripe|link\.com/.test(strict));

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const q = join(d, f); return statSync(q).isDirectory() ? walk(q) : /\.(tsx?|html)$/.test(f) ? [q] : []; });
const loads = walk('src').filter((f) => /js\.stripe\.com/.test(readFileSync(f, 'utf8')));
ok('only the buying page loads Stripe’s script, with extra fraud signals off', loads.join() === 'src/voice/stripeForm.ts' && /advancedFraudSignals=false/.test(src('src/voice/stripeForm.ts')));
const ui = src('src/coach/ReadAloud.tsx');
ok('the coach opens /voice and starts no checkout itself', /\/voice\?tier=basic/.test(ui) && /\/voice\?tier=premium/.test(ui) && !/api\/voice-checkout/.test(ui) && /api\/voice-checkout/.test(src('src/voice/VoicePage.tsx')));
