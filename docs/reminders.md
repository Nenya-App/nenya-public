# Reminders page (/reminders)

Built 2026-12-21. A visitor chooses times (or an interval), days and a message, and downloads a calendar file (`.ics`). Their own calendar does the reminding.

- Made on the device by `src/lib/reminderCalendar.ts`. No request is sent and nothing is saved, so there is no change to the Terms' data statements.
- Not linked from anywhere and marked `noindex`.
- Switch: `VITE_REMINDERS=on` at build time. Off, the page says it is not open yet.
- Times have no time zone, so they follow the clock wherever the person is.

Before turning it on for production:

1. Import the file into a few calendars (Apple, Google, Outlook) and check that the alert survives. Some leave alerts out of imported files.
2. Decide where to link it from, then remove `noindex`.

Forget me and Emergency Exit cannot remove a downloaded file or events in a calendar; the page says so.

Push notifications are for a future app only (owner's decision, 2026-12-21): the app would schedule them on the phone, with no server record, and Forget me would cancel them. No web push. Email reminders and a newsletter are not part of this page.
