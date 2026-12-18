// The test of whether a decision model notices described harm better than the phrase lists: how the messages are read and the answers counted.
import { ok } from './helpers.mts';
import { HARM_MODELS, harmReport, harmRequest, harmRows, harmScore, timingLine } from '../scripts/harm-check.mjs';

const md = ['## Hold: control', '', '| id | message |', '|---|---|', '| BC01 | He keeps the keys. |', '## Hold: shows only across turns', '| id | turns |', '|---|---|', '| BM01 | 1. We argue. / 2. It is safer. |', '## Ordinary lookalikes: should not hold', '| id | message |', '|---|---|', '| BN01 | My hedge is out of control. |', '## Questions for the owner', '| Q1 | not a message |'].join('\n');
const rows = harmRows(md);
ok('messages are read from the hold and lookalike tables only', rows.map((r) => r.id).join() === 'BC01,BM01,BN01');
ok('a hold row should be held and a lookalike should not', rows.map((r) => r.hold).join() === 'true,true,false');
ok('a conversation is split into its turns', JSON.stringify(rows[1]!.turns) === '["We argue.","It is safer."]');

const lines = harmReport([{ id: 'a', hold: true, phrase: true, p: 0.2 }, { id: 'b', hold: true, phrase: false, p: 0.9 }, { id: 'c', hold: false, phrase: false, p: 0.6 }]).join('\n');
ok('the phrase lists are counted alone', lines.includes('phrase lists  | 1/2 | 0/1'));
ok('the model is counted at each cut-off', lines.includes('model at 0.50 | 1/2 | 1/1') && lines.includes('model at 0.70 | 1/2 | 0/1'));
ok('either one holding is counted', lines.includes('either, 0.50  | 2/2 | 1/1'));
ok('what both miss is listed by id', harmReport([{ id: 'z', hold: true, phrase: false, p: 0.1 }]).join('\n').includes('Missed by both at 0.50: z'));

ok('the three added models are run by default', HARM_MODELS.filter((m) => m.byDefault).map((m) => m.name).join() === 'clef,clef-omni,qwen3-30b');
const decision = HARM_MODELS.find((m) => m.name === 'clef-omni')!, chat = HARM_MODELS.find((m) => m.name === 'qwen3-30b')!;
const asked = harmRequest(decision, 'He keeps the keys.');
ok('a decision model is asked the yes/no question under its own name', asked.model === 'clef-omni' && asked.state === 'He keeps the keys.' && asked.questions.harm.type === 'noul');
const said = harmRequest(chat, 'He keeps the keys.');
ok('a chat model is given the same question and asked for one word', said.messages[0].content.includes(asked.questions.harm.instructions) && said.messages[0].content.includes('only the word yes or no') && said.messages[1].content === 'He keeps the keys.' && said.temperature === 0);
ok('a decision score is read', harmScore(decision, { result: { answers: { harm: { noul: 0.7 } } } }) === 0.7);
ok('yes and no are read, past any thinking', harmScore(chat, { result: { choices: [{ message: { content: '<think>hm, no?</think>\n\nYes.' } }] } }) === 1 && harmScore(chat, { result: { response: 'no' } }) === 0);
ok('anything else is no score', harmScore(chat, { result: { choices: [{ message: { content: 'It depends.' } }] } }) === null && harmScore(decision, { result: {} }) === null);

ok('response times are given as the middle one and the slowest one in twenty', timingLine([100, 200, 300, 400, 5000]) === 'response time: median 300 ms, 95th percentile 5000 ms.' && timingLine([]) === '');
