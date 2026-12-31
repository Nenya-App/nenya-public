// Reviews the PRODUCTION site's environment variables against docs/production-env.md: what must be unset or off, what needs a decision, and what must be present. Pure: the script
// (scripts/check-site-env.mts) fetches the variables and prints this; secret-looking variables are listed by NAME ONLY, their values are never printed.
export interface EnvVar { key: string; /** The value in the production context, when there is one and it is not secret. */ value?: string | null; isSecret?: boolean; /** Present in the production context. */ inProduction: boolean }

export type Finding = { level: 'TURN OFF' | 'REVIEW' | 'MISSING' | 'OK'; key: string; note: string };

const SECRET_LIKE = /SECRET|TOKEN|KEY|HASH|PASSWORD|OWNER/i;
export const showsValue = (v: EnvVar): boolean => !v.isSecret && !SECRET_LIKE.test(v.key) && v.value != null;

/** Variables that must NOT be set on production (docs/production-env.md, "Leave unset" and the switches that are not for production). */
const MUST_BE_UNSET: Record<string, string> = {
  COACH_CARD_DRAFTS: 'owner tool for unapproved card drafts; not for production',
  COACH_CANARY: 'the nightly canary belongs to a site that runs the coach on Workers AI, not production',
  COACH_CANARY_MODEL: 'canary comparison model; not for production',
  COACH_SELECT: 'selection by meaning is dev-only until its Terms wording is approved',
  COACH_HARM_CHECK: 'the harm check is dev and staging only until its Terms wording is approved',
  COACH_STRETCH_CARDS: "Stretch's pattern cards are dev and staging only until the owner says otherwise",
  COACH_SELECT_SECRET: 'selection by meaning is dev-only until its Terms wording is approved (and production needs its own secret then)',
  COACH_INCLUDE_VENICE_PROMPT: "adds Venice's own system prompt; leave off",
  COACH_E2EE_PLAIN_HISTORY: 'a diagnostic for the encrypted route',
  COACH_E2EE_MINIMAL: 'a diagnostic for the encrypted route',
  CELL_ENABLED: 'partner cells are not built for visitors',
  VITE_CELL_ENABLED: 'the Terms describe partner cells (Section 22) only with this on; set only together with CELL_ENABLED, after the owner approves the text',
};

/** Switches that are a decision: fine if the owner chose them, but they were meant to be turned on one at a time after the matching staging test. */
const REVIEW_IF_SET: Record<string, string> = {
  COACH_SCREEN: 'the screening model (shadow counts only; `on` makes it act)',
  COACH_CANARY_PAID_NEURONS: 'staging only: lets the nightly canary spend money (a cap in Neurons beyond the free allowance); not for production',
  COACH_ARC:'the practice arc ("later")',
  COACH_STANCES: 'the Learn stance ("later"); "stretch" in it adds Stretch, which is dev and staging only until the owner says otherwise',
  COACH_SEALED: 'sealed mode ("later")',
  COACH_MODULES: 'the private module set (upload it to production\'s store first)',
  COACH_LEARNING_OFFERS: 'learning-card offers (cards, list and wording must be approved)',
  COACH_JUDGMENT_CARDS: 'cards about judgment',
  COACH_VALUES: 'the stance on mass violence and contempt',
  COACH_BOUNDARY_GUARD: 'the boundary guards (sentences approved 2026-11-17)',
  VITE_BOUNDARY_GUARD: 'the boundary guards on the sealed path (a build switch)',
  COACH_ADDRESS_GUARD: 'the address guard (a web address the site does not use is swapped for findahelpline.com or taken out); turn on for staging first, production after the owner has read the staging results',
  VITE_ADDRESS_GUARD: 'the address guard on the sealed path (a build switch)',
  COACH_JUDGMENT: 'the note and Learn rule for harsh judgment; on unless set to off, which is for comparing replies only',
  COACH_FEEL_LIKE_GUARD: 'the "feel like" guard (a draft in the staging tests: one retry asks the coach to name the feeling word); turn on for staging first, production only after the owner has read the staging results',
  VITE_PALETTE_BANDS: 'the rough band note in the shared report words (a build switch; the map and the Terms sentence need the owner\'s approval first)',
  VITE_NEED_TALLY: '"What has come up so far" (wording not yet approved)',
  COACH_NEED_FOCUS: 'the need-focus sentence',
  COACH_FINAL_SUMMARY: 'the final-exchange summary',
  COACH_SUMMARY_REQUEST: 'the requested summary',
  VITE_SUMMARY_REQUEST: 'the summary button',
  COACH_PICKER: 'the provider picker (the visitor chooses Venice or Workers AI at the start of a conversation); staging first, production only after the owner approves the choice screen and the Terms wording',
  VITE_COACH_VOICE: 'the coach\'s "Read replies aloud" switch (a build switch); staging first, production only after the owner has tried it',
  VITE_REMINDERS: 'the /reminders page, which makes a calendar file on the visitor\'s device (a build switch); staging first, production only after the owner has tried the file in their calendar',
  VITE_PAGE_VOICE: '"Read this page" on the About pages and Why Nenya (a build switch); staging first, production only after the owner has tried it by ear',
  VITE_COACH_PICKER: 'the provider picker\'s choice screen and Terms wording (a build switch)',
  VITE_COACH_GREENPT: 'GreenPT as a third service on the picker, with its Terms wording and new Terms date (a build switch); needs the picker and GREENPT_API_KEY',
  COACH_REVIEW: 'reviewer codes and the scoring panel (docs/coach-review-panel-scope.md); staging first, production only after the Terms carry the reviewer paragraph',
  VITE_COACH_REVIEW: 'the reviewer code box and the scoring panel on the coach page, and the reviews on the admin page (a build switch)',
  REVIEWER_APPLY: 'the form for asking for a reviewer code and the owner\'s approve, decline and revoke actions (docs/reviewer-applications-design.md); staging first, production only after the owner has tried an application end to end',
  VITE_REVIEWER_APPLY: 'the reviewer-code page in the About menu, the applications panel on the admin page, and the Terms paragraph about applications (a build switch)',
  COACH_TURNSTILE: 'the humanity check (`shadow` counts; `on` refuses a failed first message)',
  WORD_HELP_ENABLED: 'the online word look-up through our server',
  PALETTE_ENABLED: 'the Color API button (the owner decided to use it in production, 2026-11-10)',
};

/** Present on a live production coach. */
const MUST_BE_SET = ['COACH_TICKET_SECRET', 'COACH_SIGNING_KEY', 'COACH_IP_SECRET', 'COACH_OWNER_TOKEN_HASH', 'COACH_ENABLED'];

export function reviewEnv(vars: EnvVar[]): Finding[] {
  const prod = new Map(vars.filter((v) => v.inProduction).map((v) => [v.key, v]));
  const out: Finding[] = [];
  for (const [key, why] of Object.entries(MUST_BE_UNSET)) if (prod.has(key)) out.push({ level: 'TURN OFF', key, note: `set on production: ${why}` });
  for (const key of ['VOICE_SALES', 'VITE_VOICE_SALES']) {
    if (prod.get(key)) out.push({ level: 'REVIEW', key, note: 'selling the voice: set VOICE_SALES and VITE_VOICE_SALES together, so the Terms cover it (docs/voice-go-live.md)' });
  }
  // The two voice tiers. With the page's switch and not the server's, the Premium button gets no checkout.
  for (const key of ['VOICE_TIERS', 'VITE_VOICE_TIERS']) {
    const set = prod.get(key);
    if (!set) continue;
    if (key === 'VITE_VOICE_TIERS' && showsValue(set) && String(set.value).trim() !== 'on') continue; // shown and not on: the page offers nothing new
    if (key === 'VITE_VOICE_TIERS' && prod.get('VOICE_TIERS')?.value !== 'on') out.push({ level: 'TURN OFF', key, note: 'the page offers Premium but VOICE_TIERS is not on, so a Premium checkout is refused and nobody can buy it: switch VOICE_TIERS on first (docs/voice-go-live.md)' });
    else out.push({ level: 'REVIEW', key, note: 'the two voice tiers: set VOICE_TIERS before or together with VITE_VOICE_TIERS, and follow docs/voice-go-live.md' });
  }
  // The AI voice has no payment step: on production it may only be open to the owner (the owner's plan of 2026-12-12).
  for (const key of ['COACH_AI_VOICE', 'VITE_COACH_AI_VOICE']) {
    const v = prod.get(key);
    if (!v) continue;
    const ownerOnly = showsValue(v) && String(v.value).trim() === 'owner';
    out.push(ownerOnly ? { level: 'REVIEW', key, note: 'the AI voice, for the owner\'s token only' } : { level: 'TURN OFF', key, note: 'nothing charges for the AI voice yet: on production set it to owner, or leave it unset' });
  }
  for (const [key, v] of prod) {
    const val = showsValue(v) ? String(v.value).trim().toLowerCase() : null;
    if (/_GUARD$/.test(key) && key !== 'COACH_BOUNDARY_GUARD' && key !== 'VITE_BOUNDARY_GUARD' && key !== 'COACH_ADDRESS_GUARD' && key !== 'VITE_ADDRESS_GUARD' && key !== 'COACH_FEEL_LIKE_GUARD' && val === 'off') out.push({ level: 'TURN OFF', key, note: 'a guard switched off: for measuring or an emergency only, not production' });
    if (key === 'TURNSTILE_HOSTNAMES' && val && /localhost|127\.0\.0\.1/.test(val)) out.push({ level: 'TURN OFF', key, note: 'must never include localhost on production' });
    if (key === 'COACH_EXTRA_HOSTS' && val) out.push({ level: 'REVIEW', key, note: 'extra hosts may call the functions (deploy previews only): confirm each is meant' });
    if (REVIEW_IF_SET[key]) out.push({ level: 'REVIEW', key, note: `${REVIEW_IF_SET[key]}${val !== null ? `; value: ${val}` : ''}` });
  }
  // The server's provider and the pages' (and the Terms') must name the same service (2026-12-08: the Terms name Workers AI only in a build with VITE_COACH_PROVIDER=workers-ai).
  const provider = (k: string) => { const p = prod.get(k); return p && showsValue(p) ? String(p.value).trim().toLowerCase() === 'workers-ai' : false; };
  const onWai = provider('COACH_PROVIDER');
  if (onWai !== provider('VITE_COACH_PROVIDER')) out.push({ level: 'TURN OFF', key: onWai ? 'COACH_PROVIDER' : 'VITE_COACH_PROVIDER', note: 'COACH_PROVIDER and VITE_COACH_PROVIDER must both be workers-ai or both be unset: otherwise the pages and the Terms name a different service than the one the server uses' });
  if (prod.get('COACH_PROVIDER')?.value?.trim().toLowerCase() === 'greenpt') out.push({ level: 'TURN OFF', key: 'COACH_PROVIDER', note: 'greenpt is not a site-wide service: the server refuses it without the picker, and the pages and Terms would name another company. Offer GreenPT through COACH_PICKER, VITE_COACH_PICKER and VITE_COACH_GREENPT instead' });
  // The picker (2026-12-11): the server's switch and the pages' (and the Terms') must agree; with it on both services need their own credentials.
  const picker = (k: string) => { const p = prod.get(k); return p && showsValue(p) ? String(p.value).trim().toLowerCase() === 'on' : false; };
  const pickerIsOn = picker('COACH_PICKER');
  // The reviewer switches (docs/coach-review-panel-scope.md) go together: the page's panel without the server's would send reviews that are ignored, and the server's without the page's opens nothing to use.
  const reviewIsOn = prod.get('COACH_REVIEW')?.value === 'on', reviewPage = prod.get('VITE_COACH_REVIEW')?.value === 'on';
  if (reviewIsOn !== reviewPage) out.push({ level: 'TURN OFF', key: reviewIsOn ? 'COACH_REVIEW' : 'VITE_COACH_REVIEW', note: 'COACH_REVIEW and VITE_COACH_REVIEW must both be on or both be unset' });
  const applyIsOn = prod.get('REVIEWER_APPLY')?.value === 'on', applyPage = prod.get('VITE_REVIEWER_APPLY')?.value === 'on';
  if (applyIsOn !== applyPage) out.push({ level: 'TURN OFF', key: applyIsOn ? 'REVIEWER_APPLY' : 'VITE_REVIEWER_APPLY', note: 'REVIEWER_APPLY and VITE_REVIEWER_APPLY must both be on or both be unset: the form without the server would lose requests, and the server without the form opens nothing to use' });
  if ((applyIsOn || applyPage) && !(reviewIsOn && reviewPage)) out.push({ level: 'TURN OFF', key: applyIsOn ? 'REVIEWER_APPLY' : 'VITE_REVIEWER_APPLY', note: 'reviewer applications need COACH_REVIEW and VITE_COACH_REVIEW on as well' });
  if (prod.has('COACH_REVIEWER_CODES') && !reviewIsOn) out.push({ level: 'REVIEW', key: 'COACH_REVIEWER_CODES', note: 'reviewer codes are set but COACH_REVIEW is not on, so they do nothing; remove them if the review is over' });
  if (pickerIsOn !== picker('VITE_COACH_PICKER')) out.push({ level: 'TURN OFF', key: pickerIsOn ? 'COACH_PICKER' : 'VITE_COACH_PICKER', note: 'COACH_PICKER and VITE_COACH_PICKER must both be on or both be unset: otherwise the page offers a choice the server refuses, or the Terms and the pages name services the server does not run' });
  for (const key of [...MUST_BE_SET, ...(pickerIsOn ? ['VENICE_API_KEY', 'CF_AI_ACCOUNT_ID', 'CF_AI_TOKEN'] : onWai ? ['CF_AI_ACCOUNT_ID', 'CF_AI_TOKEN'] : ['VENICE_API_KEY'])]) if (!prod.has(key)) out.push({ level: 'MISSING', key, note: key === 'COACH_ENABLED' ? 'the coach is off without it (fine only if you meant that)' : 'expected on a live production coach' });
  // GreenPT (2026-12-16): the build switch (the Terms and the picker's third card) and the server's key must go together, and it needs the picker.
  const greenptSwitch = picker('VITE_COACH_GREENPT');
  if (greenptSwitch && !pickerIsOn) out.push({ level: 'TURN OFF', key: 'VITE_COACH_GREENPT', note: 'GreenPT is offered only through the picker: turn COACH_PICKER and VITE_COACH_PICKER on, or this off' });
  if (greenptSwitch && !prod.has('GREENPT_API_KEY')) out.push({ level: 'MISSING', key: 'GREENPT_API_KEY', note: 'VITE_COACH_GREENPT is on, so the Terms name GreenPT, but the server has no key to run it' });
  if (!greenptSwitch && prod.has('GREENPT_API_KEY') && pickerIsOn) out.push({ level: 'REVIEW', key: 'GREENPT_API_KEY', note: 'a GreenPT key is set but VITE_COACH_GREENPT is not on, so GreenPT is not offered and the Terms do not name it' });
  const instr = prod.get('COACH_INSTRUCTIONS');
  if (!instr) out.push({ level: 'REVIEW', key: 'COACH_INSTRUCTIONS', note: 'unset means v1; the docs say production is set to v2 (v2.1 since 2026-11-16; v2.2 is a draft, not set anywhere)' });
  else if (showsValue(instr)) out.push({ level: 'OK', key: 'COACH_INSTRUCTIONS', note: `value: ${instr.value}` });
  const order = { 'TURN OFF': 0, MISSING: 1, REVIEW: 2, OK: 3 } as const;
  return out.sort((a, b) => order[a.level] - order[b.level] || a.key.localeCompare(b.key));
}
