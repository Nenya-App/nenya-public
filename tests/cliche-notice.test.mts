// The stock phrases Stretch notices without a model (docs/coach-stretch-noticing-shortlist.md).
import { ok } from './helpers.mts';
import { CLICHES, saysCliche } from '../src/lib/clicheNotice.ts';

ok('the twenty approved phrases', CLICHES.length === 20);
for (const t of ['It is what it is.', "I lost the job but it's what it is", 'Everything happens for a reason, I guess.', 'Oh well. That\u2019s life.', "He's gone and it was meant to be.", 'Boys will be boys so I let it slide', "It's all God's plan.", 'God works in mysterious ways', "that's just the way i am", 'we can agree to disagree', "There's no use crying over spilt milk."]) ok(`noticed: ${t}`, saysCliche(t));
for (const t of ['My boss said it is what it is and walked off.', "She keeps telling me everything happens for a reason.", "I hate 'boys will be boys'.", "I'm so sick of hearing that it could be worse.", "I don't think it was meant to be, I think I gave up.", 'It is not what it is cracked up to be.', "That's life insurance sorted.", 'I want to know what it is.', 'My afternoon was quiet.']) ok(`left alone: ${t}`, !saysCliche(t));
