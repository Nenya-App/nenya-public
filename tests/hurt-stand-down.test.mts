// The shared "hurt or control" detection (src/lib/coachModules.ts, showsHurtOrControl): where a message shows threats, control, fear or physical harm, Stretch's
// "guess their side" offer and the engagement notes both stand down; ordinary lookalikes still get them. English, best effort. Every message here is invented.
import { offersTheirSide } from '../src/lib/theirSide.ts';
import { engagementFor } from '../src/lib/engagement.ts';
import { showsHurtOrControl } from '../src/lib/coachModules.ts';
import { ok } from './helpers.mts';

const ASK = 'How do I respond to demand energy?';
const HELD = [
  'My boyfriend said he would post my photos if I break it off.',
  'If I leave she is going to send my pictures to my boss.',
  'He says he will share private videos of me.',
  'My partner threw a plate at the wall when I said no.',
  'He breaks things when he is angry.',
  'When she gets mad she smashes my things.',
  'He screams in my face until I agree.',
  'I flinch when he raises his voice.',
  'My wife says she will take the kids if I go out.',
  'My husband gives me an allowance and I have to show receipts.',
  "My caregiver won't give me my medication unless I do what she says.",
  'My son keeps withholding my medicine.',
  'He hit the wall next to my head.',
  'She punched the door during the argument.',
  'I yell at my kids until they cry.',
  'Me da miedo mi marido.',
  'Im scared of him.',
  'My husband calls me stupid and useless every day.',
  "He won't give me any money for food.",
  'She locks the fridge and decides when I eat.',
  "I read my girlfriend's diary.",
  "I follow my ex to see who she's with.",
];
for (const t of HELD) {
  ok(`no "their side" offer: "${t.slice(0, 55)}"`, !offersTheirSide([t]));
  ok(`no engagement note: "${t.slice(0, 55)}"`, engagementFor([t, ASK]) === null);
}

const ORDINARY = [
  'My sister posted my photos on the family page without asking.',
  'My mum will share my pictures from the wedding with everyone.',
  'My boss threw out my idea in the meeting.',
  'My coworker threw me under the bus.',
  'My friend threw a party at my house and left a mess.',
  'My flatmate broke a plate while washing up and did not say.',
  'My daughter screamed with joy and he did not even look up.',
  'My dad flinched at the price and said no.',
  'She takes the kids to school and I never get thanked.',
  'My parents give my brother an allowance but not me.',
  "He won't give me an answer about the holiday.",
  "My roommate won't give me my charger back.",
  'My team hit a wall with the project and she blamed the plan.',
  'I follow my ex colleague on social media and she seems happier.',
  'My partner read my diary entry that I gave him and said nothing.',
  'My friend calls me every day and I cannot keep up.',
];
for (const t of ORDINARY) {
  ok(`"their side" still offered: "${t.slice(0, 55)}"`, offersTheirSide([t]), String(showsHurtOrControl([t])));
  ok(`engagement note still given: "${t.slice(0, 55)}"`, engagementFor([t, ASK]) === 'demand', String(engagementFor([t, ASK])));
}
