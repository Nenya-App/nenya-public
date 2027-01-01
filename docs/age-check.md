# The coach's adult check (k-ID)

**Status (2026-12-29): passed on staging with the test key; goes on for nenya.biz with release 1.2.0 (owner).**

The conversational coach is for adults, 18 and older. When `AGE_CHECK=on`, the coach refuses every message that does not carry a valid pass,
and the coach page asks the visitor to show through [k-ID](https://k-id.com) that they are an adult. The writing helper (`COACH_SHAPE=helper`),
the breathing tool and everything else never ask: the check is only on the conversation.

## How it works

1. `GET /api/coach?region` answers `age: { required, ok }`. `ok` is whether this browser already holds a valid pass. The helper's shape never says `required`.
2. If `required && !ok`, `RegionGate` shows `AgeGate` (`src/coach/AgeGate.tsx`): plain words about what happens, and a button. **Nothing from k-ID or Google
   loads until the button is pressed**; the SDK is a lazy import (`src/coach/KidFlow.tsx`).
3. k-ID's drop-in age gate (adults-only product) collects the visitor's email and sends them a link; they choose a method on k-ID's page (selfie, photo ID, age key).
4. When k-ID has a result, the SDK's `onClaim` gives the page a one-time claim token. The page posts it to `POST /api/age-pass`.
5. `age-pass.mts` exchanges the token with k-ID (`/client/claim`, secret key as bearer), then reads the session (`/session/get`) and requires a checked age
   (`ageVerification`) of at least 18 now (`src/lib/kidCheck.ts`, `src/lib/agePass.ts`). The page's own claims are never believed, and a bare `ageStatus` does not count.
6. On success the server sets the pass cookie `nenya_age`: signed (HMAC-SHA256 with `AGE_PASS_SECRET`), Secure, SameSite=Strict, `Path=/api/`, 30 days (not HttpOnly, so Forget me and Emergency Exit can erase it on the device without sending anything),
   no identity inside (a kind, an expiry, a random value). `coach.mts` refuses any message without it (`403 {error:'age'}`), before the body is read. The owner's token passes, for testing.
7. If k-ID is still waiting on the visitor, the server returns a signed **ticket** holding the k-ID request number (2 hours). The page presents it every 5 seconds; the server
   asks k-ID (`/challenge/get-status`) until it passes or fails. The page never sends a request number of its own.

The server keeps nothing: no token, request number, session, email, photo, birth date or age is stored or logged (`tests/age-check.test.mts` checks the source for storage and logging).

## Settings

| Where | Name | Value |
|---|---|---|
| Server | `AGE_CHECK` | `on` to require the pass (otherwise the coach is as before) |
| Server | `KID_SECRET_KEY` | k-ID secret key (`kgs_test_…` for staging, `kgs_live_…` for live). **Never in the page, files or chat.** |
| Server | `KID_API_URL` | `https://kai-api.test.k-id.com/api/v1` (test) or `https://kai-api.k-id.com/api/v1` (live). A key and address that do not match are refused. |
| Server | `AGE_PASS_SECRET` | long random string (32+ bytes), signs the pass and the ticket |
| Page build | `VITE_AGE_CHECK` | `on`: the Terms and About page describe the check (set together with `AGE_CHECK`); the Terms date stays December 29, 2026 |
| Page build | `VITE_KID_PUBLISHABLE_KEY` | `kgp_test_…` or `kgp_live_…` (safe to ship) |
| Page build | `VITE_KID_API_URL` | `https://kai-api.test.k-id.com/fapi/v1` or `https://kai-api.k-id.com/fapi/v1` |

The live publishable key and address are set in `netlify.toml` for builds of `main` only (`[context.main.environment]`); values there override the site's
settings, so change them in that file. Staging and dev use the test pair.

Each environment's origin (for example the staging address) must be listed on the k-ID key in Kai. A live key also needs a billing card, the privacy and Terms links, and
runs an invisible reCAPTCHA Enterprise check.

## Security headers

`netlify.toml` allows k-ID's two API addresses in `connect-src` and Google reCAPTCHA in `script-src`, `connect-src` and `frame-src`. These loosen the site-wide policy only by
those named addresses; they are used only after the visitor presses the button. The k-ID widget's own needs (styles, images) were not checked against the deployed policy: do that on staging.

## Not done / to watch

- A pass lasts 30 days; k-ID's SDK does not give a second claim token on a resumed session, so a visitor who loses the cookie does the check again.
- The check's jurisdiction handling (`auto`) uses k-ID's own address lookup; Nenya's coach is U.S.-only on its own (`src/lib/coachRegion.ts`).
- If `AGE_CHECK=on` but a secret is missing, the coach stays closed (it fails closed).
- The `supportEmail` in the test declaration (`info@nenya.biz`) and the Terms address are assumptions to confirm before a live key.
