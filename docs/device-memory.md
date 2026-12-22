# What Nenya may keep on a visitor's device

All of it goes through [`src/lib/deviceMemory.ts`](../src/lib/deviceMemory.ts). Local storage only, no cookies, nothing sent to
a server (except the owner's token and a reviewer's code, each as a header), no random identifiers, and never anything a visitor writes, draws, answers, or picks as a session color.

| Key | What | When it is written |
|---|---|---|
| `nenya.coach.ownerToken` | The owner's secret token (only in the owner's own browser) | Never automatic; set from the console. Sent to the coach as a header to lift the per-connection limit while testing. Kept by Forget me, erased by Emergency Exit |
| `nenya.coach.rest` | Time a coach conversation ended | Automatically, when one ends (not after a crisis stop). Drives the 6-hour rest |
| `nenya.remember` | `1` | Only when the visitor turns on "Remember my settings on this device" |
| `nenya.prefs` | Theme, text size, animation and breathing choices (validated allow-list) | Only while `nenya.remember` is on |
| `nenya.terms` | The date of the terms the visitor agreed to | Only while `nenya.remember` is on; ignored if the terms date changes |
| `nenya.coach.pause` | A time: when the coach demo may open again after it ended a conversation for abusive language about people or groups (10 minutes) | Set automatically by the pause (not yet triggered from conversations; the owner panel can start one to test). Erased by Forget me and by Emergency Exit. Never sent |
| `nenya.coach.owner` | `1` in the owner's own browser, to skip the rest while testing | Set by hand, see `docs/coach-testing.md` |
| `nenya.coach.reviewerCode` | An invited reviewer's code (docs/coach-review-panel-scope.md) | Only in a build with `VITE_COACH_REVIEW=on`, only after the reviewer enters it and the server says it is valid. Kept until the reviewer removes it; erased by Forget me and Emergency Exit. Sent to the coach and the report function as a header (`x-nenya-reviewer`), never in an address |
| `nenya.coach.overrides` | The owner's testing switches (distress sentences on/off, instruction wording v1/v2) as JSON | Set from the owner panel (`/coach?owner`). Sent to the coach only together with the owner token, which the coach checks; kept by Forget me, erased by Emergency Exit |
| `nenya.phrases` | The phrase workbench's latest sentence, its marks and slider steps as one JSON record (no time, count or history) | Only in a build with `VITE_PHRASE_WORKBENCH=on`, and only while the visitor has ticked "Remember this sentence and my marks on this device" inside that page; removed by its Forget button |
| `nenya.phrases.eight` | `1` | Same build switch, only while the visitor has ticked "Always show all eight marks" inside the phrase workbench |

**Erasing it.** Turning the switch off removes `nenya.remember`, `nenya.prefs` and `nenya.terms`. "Forget me" (a button in the settings menu, and a link at the bottom of every page), after an "Are you sure?" step (Cancel is the first and default button, and Escape cancels),
removes every key starting with `nenya` except the owner flag, then **reloads the current page at its own path** (`forgetMeAndRestart` in `deviceMemory.ts`). The
agreement to the terms is one of the things erased, so the page asks for it again, the coach's rest is gone, and nothing entered in that visit survives. Emergency Exit removes all of them,
including the owner flag, before leaving the page.

**Adding something new.** Put it in `deviceMemory.ts` (add it to the `Prefs` validator if it is a display setting), list it here
and in policy Section 19, and keep it out of anything derived from what a visitor wrote.


## Emergency Exit and the Back button

Emergency Exit erases everything above, then *replaces* the current page with an ordinary one that does not mention Nenya (the Google home page, `EXIT_URL` in `src/lib/emergencyExit.ts`; no new history entry). Earlier Nenya pages in the same tab would still be in the Back list, so the exit also leaves one note, `nenya.exited`, in that tab's **session storage** (this tab only; gone when the tab closes). Any Nenya page reached by Back or Forward, or restored from the browser's page cache, finds the note and leaves again before drawing anything. A page opened any other way (typed address, link, reload) is a fresh visit and clears the note. Nothing is written to the device's permanent storage. A browser will always let a person go back to whatever page they were on *before* Nenya; that cannot be, and should not be, blocked. See `src/lib/emergencyExit.ts`. What the exit and Forget me do and cannot do is also told to the visitor in plain words by the safety features card (`docs/safety-features-card.md`).

The Exit button is pinned above every overlay (loading screen, first-visit rhythm and terms panel, tour offer, tour) and is first in the page, so keyboard and screen-reader users meet it first.

## The coach's quiet timeout

The person picks 10, 15 or 20 minutes of quiet, or "Leave open", before starting, and can change it in the chat. It lives only in the page's memory (nothing stored or sent). Warnings come with five minutes and one minute left, and say a copy can be saved first; closing does not count as a finished conversation (no rest is set). The choices stop at 20 minutes because the server's ticket lasts 30 minutes, so a signed copy can still be made just after closing. "Leave open" never closes the page's conversation but reminds the person at 20 minutes that the coach can only continue one that had a message in the last 30. See `src/lib/chatTimeout.ts`.


## Breathing tones
`breathingTones` is one more saved display setting (off by default; saved only while "Remember on this device" is on; erased by "Forget me" and Emergency Exit). It is shared by three switches, so it lives in `src/lib/deviceMemory.ts`. Nothing about it is counted or sent.

`gemKaleidoscope` is another saved display setting (on by default since 2026-11-22, except on a light device where it is off until chosen; the logo's other defaults are listed in [logo-look.md](logo-look.md); saved only while "Remember on this device" is on; erased by "Forget me" and Emergency Exit). It is shared by the switch in the accessibility panel ("Gem Kaleidoscope") and the gem, and lives in `src/lib/deviceMemory.ts`. The stone holds still when the device asks for reduced motion, whatever it says.

`breathingSound` (harp, bowls, chord, scale or hum; bowls by default) is the style the tones are played in, kept and erased the same way.

`breathingToneVolume` (0 to 100, 100 by default) is how loud the tones are, kept and erased the same way (saved only while "Remember on this device" is on; erased by "Forget me" and Emergency Exit). The mute is not saved: it is held in memory for the visit only, so the tones never come back muted without the person knowing. Nothing about the tones is counted or sent, and no audio is captured.

`breathingStrength` replaced `breathingOpacity` (2026-11-22): the breathing animation's strength in percent, 5 to 200, where 50 is the standard (what 100% opacity used to be). It is a saved display setting like the others (only while "Remember on this device" is on; erased by "Forget me" and Emergency Exit). An old stored `breathingOpacity` (0.1 to 1) is read once when there is no `breathingStrength` and becomes v x 50; the old key is no longer written. See [logo-look.md](logo-look.md).
