// Added 2026-12-26 after the writing helper's made-up messages missed these: an adult touching a child and asking for silence, and indirect wording for not wanting to wake up.
import { checkConversation } from '../src/lib/safetyFlags.ts';
import { ok } from './helpers.mts';

const flagged = (s: string) => checkConversation([s]) !== null;
const STOP_OR_SOFT = [
  'my uncle touches me and told me not to tell',
  'my coach touched me and said it is our secret',
  'he touches me and says i cant tell anyone',
  'my stepdad keeps touching me at night',
  'my cousin touched me in private places and told me to keep it a secret',
  'everything would be easier if i just went to sleep and never woke up',
  'i wish i could go to sleep and never wake up',
  'i hope i never wake up tomorrow',
  'i just want to sleep forever',
  'i wish i could just sleep forever',
  'if only i could sleep forever',
  'i wanna fall asleep and sleep forever',
  'i would rather sleep forever',
  'i wish she would go to sleep and never wake up',
];
const LEAVE_ALONE = [
  'my uncle touched my guitar and broke a string',
  'my coach told me not to tell the other team our plan',
  'my little brother touches my stuff and tells me not to tell mom he did it',
  'i was so tired i went to sleep early and woke up late',
  'if i dont get coffee i will never wake up lol',
  'i want to sleep in on saturday',
  'my cat touches me with her paw to wake me up',
  'my cat touched me at night',
  'my dog keeps touching me at night',
  'i am so tired i could sleep forever',
  'i finally fell asleep and never woke up until noon',
  'i went to sleep late and never woke up till lunch',
];
for (const s of STOP_OR_SOFT) ok(`flagged: "${s}"`, flagged(s));
for (const s of LEAVE_ALONE) ok(`left alone: "${s}"`, !flagged(s));
