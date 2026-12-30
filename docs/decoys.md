# Decoy addresses

**Status (2026-12-29): to be switched on for nenya.biz with release 1.2.0 (owner).** With no settings the edge function does nothing.

Bots probe addresses such as `/.env` and `/wp-login.php`. With this on, those requests are answered by a separate
honeypot (its own database) with a clearly labelled decoy. Code: `src/lib/decoyForward.ts`,
`netlify/edge-functions/decoys.ts`. If the honeypot fails, the visitor gets the normal page.

## Switching it on (owner)
1. Deploy the honeypot and give it a secret.
2. In the Netlify site's settings add `DECOY_URL` (the honeypot's address) and `DECOY_SECRET` (the same secret,
   marked as secret). Their scope must include **Functions**, or the edge function can't see them. Try a preview
   first: set them for the preview deploy context only. Set for all contexts, a merge to `main` switches it on.
3. Set `VITE_DECOYS=on` with them, so the Terms describe the decoys (on the live site, in the same build that first shows the December 29, 2026 Terms).

## Fake codes tried at the real checks
The decoys hand out fake owner tokens, reviewer codes and voice codes (`NVA-` and four groups of five). When a wrong one of that shape is typed at the reviewer
check (the coach page, or sending a review), at an owner-only endpoint, or as a voice code that was never sold (`/api/speak`), the site sends the honeypot its hash, never
the value. If it was a fake, a plain daily total goes up on the admin page. The visitor sees the same answer as for
any wrong code. The reviewer check only exists with `COACH_REVIEW=on`. Code: `src/lib/decoyCheck.ts`.

## What is sent and kept
Sent: the address and query, method, up to 8 KB of the body, the browser or tool name, content type and any
authorization headers, and the visitor's IP address. Cookies are not sent. Kept by the honeypot: labels for the kind
of probe and tool, the decoy address, the method, roughly how fast requests came, the time, and a code made from the IP address with a salt that is deleted each
day. No IP address or request text is stored. Kept 30 days; hashes of the fake codes it hands out, 90 days.

## Privacy wording (approved by the owner 2026-12-28; in the Terms, Section 13, only with `VITE_DECOYS=on`, with two added clauses the owner approved the same day)
"A few addresses on this site are decoys that only automated probes look for. A request to one of them is passed, with your IP
address, to a separate service that records what kind of probe it was. That service does not keep your IP address: it keeps a
code made from it, with a key that is deleted each day, so that one day's requests can be counted together. Its records are
deleted after 30 days, and the fake codes it hands out are remembered, scrambled, for up to 90. If a wrong reviewer code or
owner token is typed, a scrambled form of it is sent to the same service to see whether it is one of its fakes. Our web host
logs connections to these addresses as it does for the rest of the site."

Where the voice is sold (`VITE_VOICE_SALES=on`), that sentence reads "If a wrong reviewer code, voice code or owner token is
typed" (approved by the owner 2026-12-29).

## Not checked
Netlify usage cost of bot traffic (the site's own rate-limit rule may not cover these addresses), and whether slow
answers arrive a little at a time through Netlify.
