# Stretch: guessing the other person's side

**Approved by the owner 2026-12-15 and built on dev.** The hold-back also has its own list of hurt phrases (`src/lib/theirSide.ts`), because the coercion patterns alone missed several invented cases.

## What and why
In Stretch, after a person has had a reply, the site offers a harder exercise: guessing what the other person might have been feeling and needing. It adds to the sentence builder, which Stretch already shows from the first message.

## Decided by the owner
The offer is a button from the site with fixed wording, not something the coach's model says. It is held back when someone describes being hurt, controlled or threatened.

## Proposed
- **When it appears:** under a reply where Stretch actually ran (not softened or set aside), when the person has mentioned someone else. Once per conversation.
- **When it does not:** anywhere in the conversation there is fear, danger, being hurt or controlled, the person's own controlling or violent behaviour, or anything the safety checks flag. The server decides, using the patterns it already has for this.
- **The button (draft wording):** "Want to try something harder? Guess what they might have been feeling and needing."
- **What it opens:** two blanks with the same word lists, "They might have felt…" and "Because they might need…". The sentence goes into the message box to edit and send, or not.
- **Beside the blanks (draft wording):** "This is only a guess. Understanding what might be behind what someone did is not agreeing with it, and you can stop here."
- The coach gets nothing extra. It sees only the message the person sends.

## Limit
The hold-back is phrase matching, English only. It can miss. Someone who was hurt and describes it in words the patterns do not know would be offered the exercise. The wording beside the blanks and the choice to ignore the button are the only protection then.

## Approaches considered
1. A button under the reply opening a second form of the builder (proposed).
2. The same two blanks always inside the builder: simpler, but shown to everyone, including people who were hurt.
3. The coach offering it in its own words: not chosen by the owner.

## Off switch (added 2026-12-16)
`COACH_THEIR_SIDE=off` withholds the offer everywhere; unset leaves it on. It takes effect at the next deploy. It is the backstop for what phrase matching misses.

## Release
Stretch is switched on in production, so this goes live when it reaches main. It stays on dev and staging until the owner says otherwise.

## Tests
Invented messages: offered for an ordinary disagreement; not offered for each hold-back case, when Stretch softened, when nobody else is mentioned, or a second time.
