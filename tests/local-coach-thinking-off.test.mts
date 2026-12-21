// The scripts that send the coach's model call to a local server (LM Studio and the like) turn the model's thinking off, as the Workers AI call does
// (chat_template_kwargs.enable_thinking = false in src/lib/coachProvider.ts). LM Studio ignores that field and honours `reasoning_effort: 'none'`; without it a
// small thinking model (gemma) spends its tokens reasoning, so the reply comes back empty or the coach's 20-second limit runs out (found 2026-12-07 in the troll arena).
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const scripts = ['scripts/troll-arena.mts', 'scripts/bakeoff-workers-ai.mts', 'scripts/duet-eval.mts', 'scripts/eval-final-summary.mts'];
for (const s of scripts) {
  const src = readFileSync(new URL(`../${s}`, import.meta.url), 'utf8');
  // The local coach call: a POST to the local server's chat/completions that forwards the coach function's own messages (body.messages).
  const calls = src.split('\n').filter((l) => /\/chat\/completions`/.test(l) && /(localUrl|\$\{LM\})/.test(l) && /body\.messages/.test(l));
  ok(`${s}: has one local coach call, and it sends reasoning_effort 'none'`, calls.length === 1 && calls.every((l) => /reasoning_effort: 'none'/.test(l)), String(calls.length));
}
