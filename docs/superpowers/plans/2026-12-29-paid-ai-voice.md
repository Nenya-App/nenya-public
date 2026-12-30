# Paid AI voice implementation plan

**Goal:** sell 100,000 characters of AI voice for $5 through Stripe Managed Payments, in a sandbox, off by default.
**Spec:** `docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md`
**Execution:** in this session, test first, commit per task.

## Global constraints
- Off unless `VOICE_SALES` is `test` or `live`. A key containing `_live_` is refused unless it is `live`.
- $5 = 500 `usd`; 100,000 characters; code shown again for at most 3600 s and only while unused.
- Stored per code: a number, under a one-way hash. No buyer details, no codes in logs.
- No network or keys in tests (`npm run check`). No push, no deploy.

## Task 1: balance and settle
Files: `src/lib/voiceBalance.ts`, `src/lib/voiceSales.ts`, `tests/voice-sales.test.mts`.
- `codeFor(secret, paymentId): string`, `normalizeCode(raw: unknown): string | null`
- `grant(store, code)`, `balanceOf(store, code): number | null`, `spend(store, code, n): boolean`, `giveBack(store, code, n)`, `voidCode(store, code)`
- `salesMode(env): 'off' | 'test' | 'live'`, `checkoutParams(origin)`, `settle(sessionId, deps)` returning `{status:'granted', code, shown}` | `{status:'pending'}` | `{status:'refused', reason}`
- Tests: repeat settle grants once; non-US card refunds once with key `refund-voice-<pi>`; no country refunds; Cash App granted; refunded charge gets nothing; wrong product or amount gets nothing and is not refunded; void before grant stays zero; two spends cannot exceed the balance; older than an hour or used is not shown.

## Task 2: functions
Files: `netlify/functions/voice-checkout.mts`, `voice-claim.mts`, `voice-webhook.mts`, `speak.mts`, `coach.mts` (hand out proofs when sales are on), `tests/voice-functions.test.mts`, `docs/production-env.md`, `README.md`, `src/lib/envReview.ts`.
- Each handler takes `(req, netlify, deps)` as `handleSpeak` does.
- `/api/speak` with a `code`: needs sales on, not the free switch; its own daily cap `COACH_VOICE_PAID_DAILY_CHARS` (default 200000); 402 when the balance is short; characters returned on 502.
- Tests: off by default; non-US and foreign origin refused; bad signature 400; refund and dispute events zero; paid speech spends; failed audio returns characters; owner and free modes unchanged.

## Task 3: page
Files: `src/coach/VoicePass.tsx`, `src/coach/ReadAloud.tsx`, `src/coach/CoachDemo.tsx`, `src/lib/aiVoice.ts`.
- Build switch `VITE_VOICE_SALES=on`. Buy button (new tab), return screen showing the code once, code box, code held in memory only, not in the sealed chat.
