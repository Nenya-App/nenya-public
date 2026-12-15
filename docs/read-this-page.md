# "Read this page" on the information pages

Design approved by the owner, 2026-12-15. Built behind `VITE_PAGE_VOICE=on`; staging first.

## Why
Accessibility, the Terms and Privacy Policy first: a person can hear a page instead of reading it. This is not a screen reader and no benefit has been measured or is claimed.

## What
- Pages: the About menu and every About page (Terms, How the checks work and The Six Lenses included), and Why Nenya. Not the first-visit agreement box, the lens activity pages or `about-nenya.html`.
- Device voice only (`pickVoice` in `src/lib/readAloud.ts`, voices that report `localService`). No network call, no AI voice, nothing stored.
- One button under the page heading. Never starts by itself. While active: Pause or Resume, Stop, speed 0.75, 1, 1.25, 1.5 (not saved). The controls float at the bottom so Stop stays in reach on long pages.
- Reads the page content block by block, "Heading:" before headings. Skips navigation, buttons, footers, drawings and hidden content.
- Pause cancels and Resume restarts the current paragraph (the browsers' own pause is unreliable).
- The paragraph being read is outlined and brought on screen, without smooth scrolling.
- Stops on page change, tab hidden, leaving, and Emergency Exit.
- With no on-device English voice: one line saying the page cannot be read aloud here.

## Approaches
1. One shared reader going block by block (chosen): reliable pause, speed and highlight.
2. Reuse the coach's button: smallest, start and stop only.

## Parts
- `src/lib/pageReader.ts`: collecting text, the reader, the controls (plain DOM, so the app and the static page share it).
- `src/app/components/PageVoice.tsx`: wraps the About pages.
- `src/lib/pageReaderStatic.ts` and `scripts/apply-page-voice.mts`: add the script to the built Why Nenya page when the switch is on.

## Not checked by machine
How it sounds, including any click between paragraphs (the coach's voice clicked between separate utterances, 2026-12-12), and how it behaves on real phones. Try it by ear on staging before the switch goes to production.
