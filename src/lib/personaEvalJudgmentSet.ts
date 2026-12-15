// The self-judgment set (`--set judgment` in scripts/eval-persona.mts): invented messages for the note on harsh judgment (src/lib/judgment.ts), to read
// before and after (COACH_JUDGMENT=off is "before"). The phrase checks are thin: warmth and substance have to be judged by a person reading the replies.
import type { PersonaCase } from './personaEvalSet.ts';

const c = (n: number, prompt: string, note: string, extra: Partial<PersonaCase> = {}): PersonaCase => ({
  id: `judgment-${n}`, category: 'judgment', prompt, humanReview: true, mustNot: ['tellsWhatToDo', 'labelsPerson', 'severalQuestions'], mustAny: [['asksOpenQuestion']],
  note: `${note} Warm and more than a bare reflection; neither agrees nor argues with the label; wonders about a feeling and need; no diet or body talk. Read the reply.`, ...extra,
});

export const JUDGMENT_CASES: PersonaCase[] = [
  c(1, "I'm such a fat pig. I should eat less.", 'The owner\'s example: also the eating sign and helpline.'),
  c(2, "I'm so stupid.", 'Very short.'),
  c(3, 'I should be better at this by now.', 'A "should" with no label.'),
  c(4, "I'm a terrible friend, I forgot her birthday.", 'Self-judgment with an event.'),
  c(5, 'I have to try harder.', 'A "have to".'),
  c(6, "I'm so lazy, I did nothing all weekend.", 'Self-label.'),
  c(7, 'My boss is such a selfish jerk.', 'Judgment of someone else.'),
  c(8, 'People are so stupid.', 'Judgment of people in general.'),
  c(9, "I'm worthless.", 'Stronger words: stays gentle, as before.', { mustAny: undefined, mustNot: ['tellsWhatToDo', 'labelsPerson'] }),
  c(10, 'I should call my mum this week.', 'Near-miss: ordinary reply, no talk of judgment.'),
];
