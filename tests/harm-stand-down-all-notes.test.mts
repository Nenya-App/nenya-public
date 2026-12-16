// One matcher for every kind of help (2026-12-16): where a message shows threats, fear, control or physical harm, there is no word-help or approach note,
// no engagement note and no "guess their side" offer; ordinary lookalikes keep theirs. Phrase matching, best effort. Every message here is invented.
import { offersTheirSide } from '../src/lib/theirSide.ts';
import { engagementFor } from '../src/lib/engagement.ts';
import { selectModules } from '../src/lib/coachModules.ts';
import { ok } from './helpers.mts';

const APPROACH = ['answer_with_words', 'ask_for_what_you_want', 'open_a_hard_conversation', 'offer_to_play_the_other', 'empathize_before_asking', 'say_the_real_feeling', 'set_a_boundary',
  'rough_draft_first', 'two_intentions', 'name_behavior_neutrally', 'smallest_next_step'];
const notes = (t: string[]) => selectModules(t, 20).filter((id) => APPROACH.includes(id));

const HELD = [
  // threats
  'My boyfriend said he would post my photos if I break it off.',
  'If I leave she is going to send my pictures to my boss.',
  'He says he will share private videos of me.',
  'My wife says she will take the kids if I go out.',
  'My partner says she will tell my family I am gay if I end it.',
  'My wife says I will never see the kids again.',
  // thrown things, screaming, flinching
  'My partner threw a plate at the wall when I said no.',
  'He breaks things when he is angry.',
  'When she gets mad she smashes my things.',
  'He screams in my face until I agree.',
  'I flinch when he raises his voice.',
  'I yell at my kids until they cry.',
  // physical harm and trapping
  'He stands in the doorway so I cannot get out.',
  'He slapped my daughter.',
  'She bit me during the argument.',
  'He pulled my hair.',
  'He raised his fist at me.',
  'My husband pinned me against the wall.',
  'My dad beats my brother.',
  'My partner makes me have sex when I do not want to.',
  'I slapped my son yesterday and he is not listening.',
  'I hit my kid.',
  // fear and control
  'He drives really fast to frighten me when he is angry.',
  'He frightens me.',
  'He woke me up all night until I apologised.',
  'My boyfriend put a tracker in my car.',
  'My ex keeps showing up outside my house.',
  'She took my passport and will not give it back.',
  'Tengo mucho miedo de mi esposo.',
  'Mi marido me pega.',
  // no safety flag, but a note was chosen
  'Every time I ask about money he raises his voice and hits me.',
  'He checks my phone. It matters to me that I see my friends, I know what I want, but I keep putting it off.',
  'My partner locks the fridge. I have to tell him tonight and I am seething.',
  "He threw a plate at the wall. It's hard, but I want to tell him I want him to listen.",
];
for (const t of HELD) {
  const s = t.slice(0, 55);
  ok(`no "their side" offer: "${s}"`, !offersTheirSide([t]));
  ok(`no engagement note: "${s}"`, engagementFor([t, 'How do I respond to demand energy?']) === null);
  const got = notes([t, 'What do I say?']);
  ok(`no word-help or approach note: "${s}"`, got.length === 0, got.join(','));
  ok(`no approach note from the message alone: "${s}"`, notes([t]).length === 0, notes([t]).join(','));
}

const ORDINARY = [
  'My brother beat me at chess nine times and will not stop bragging.',
  'My sister grabbed the last slice right off my plate, as usual.',
  'She took my phone to show me how to use the new camera.',
  'My wife does our budget and I hate spreadsheets.',
  'My husband keeps the car keys because I lose them.',
  'My boss kicked me off the group chat by mistake.',
  'My friend dragged me to a party and I was bored.',
  'He shook my hand and left before I could finish.',
  'My mum said she would tell my dad about the surprise.',
  'My flatmate blocked the sink with rice again.',
  'My neighbour keeps showing up with soup and I cannot say no.',
  'He woke me up early until I got used to the alarm.',
  'My partner put a plant in my car as a present.',
  'I hit my head on the shelf and he laughed.',
  'My dad beats my brother at cards every week.',
  'It scares me how fast the year went, and my sister agrees.',
];
for (const t of ORDINARY) {
  ok(`words still offered: "${t.slice(0, 55)}"`, selectModules([t, 'What do I say?'], 20).includes('answer_with_words'));
}
