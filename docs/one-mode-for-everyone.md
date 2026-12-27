# One set of protections for everyone

The coach does not ask anyone's age and has no separate "adult" mode. Every visitor gets the protections written for the most careful case. There is no age question: the site cannot tell who is a minor, so it does not treat anyone differently.

What applies to everyone, always:

- **AI, not a person.** The chat label, the greeting and the header say so (`src/lib/coachNotices.ts`).
- **A reminder each hour.** While a conversation stays open, a line repeats it every hour (`src/lib/aiReminder.ts`).
- **The AI and 18-and-over notice** on every start screen of the conversational coach (`src/coach/CoachAiNotice.tsx`, words in `src/lib/coachNotices.ts`): it is AI and not a person, who can read what you type, not a crisis service, and not for anyone under 18. The writing helper, which is open to all ages, keeps the shorter line about minors.
- **Crisis steps.** 988 and the other resources show whenever the checks see signs of crisis (`src/lib/safetyFlags.ts`).
- **No companion or friend framing.** The coach's instructions say it is not one (see the no-companion-wording test).
- **Short, memory-free conversations.** Five exchanges, nothing carried over.
- **The one age statement** for the conversational coach is that it is for people 18 and older. There is no allowance for a younger person with a parent's or guardian's consent.

This is a design choice, not an age check. It does not prove anyone's age, and it does not replace one if the site ever needs one.

Pinned by `tests/one-mode-for-everyone.test.mts`.
