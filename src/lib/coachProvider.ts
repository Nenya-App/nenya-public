// Which company runs the coach's model (docs/hosted-model-swap-scope.md, owner 2026-11-15). Venice stays the default until the owner switches;
// Workers AI (Cloudflare) is the hosted open model that replaces it. There is never an automatic fallback from one to the other: that would send a
// person's words to a company they were not told about. If the chosen one fails, the person sees the ordinary failure notice.
//
//   COACH_PROVIDER=workers-ai   with CF_AI_ACCOUNT_ID and the secret CF_AI_TOKEN (a token allowed only Workers AI)
//   GreenPT (a Dutch company; its models run in EU data centres; owner, 2026-12-16) is offered only through the picker below, with the secret GREENPT_API_KEY and
//   VITE_COACH_GREENPT=on. COACH_PROVIDER=greenpt without the picker is refused by the coach: the pages and the Terms would name another company.
//   COACH_MODEL                 the model; each provider has its own default (GreenPT's is COACH_MODEL_GREENPT)

export type CoachProvider = 'venice' | 'workers-ai' | 'greenpt';

export const coachProvider = (env: Record<string, string | undefined> = process.env): CoachProvider =>
  env.COACH_PROVIDER === 'greenpt' ? 'greenpt' : env.COACH_PROVIDER === 'workers-ai' ? 'workers-ai' : 'venice';

/** Gemma 4 26B-A4B (Apache 2.0): the 2026-11-15 bake-off leader. */
export const WORKERS_AI_DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
/** Gemma 4 26B A4B Uncensored in Venice's encrypted enclave (owner, 2026-11-16; it replaced Qwen 2.5 7B, `e2ee-qwen-2-5-7b-p`). */
export const VENICE_DEFAULT_MODEL = 'e2ee-gemma-4-26b-a4b-uncensored-p';

/** GreenPT's `green-l-raw` (owner, 2026-12-15): `green-l` without the instructions GreenPT adds, which it does not publish and which would override ours. It replaced `gemma4`. */
export const GREENPT_DEFAULT_MODEL = 'green-l-raw';
/** GreenPT's chat endpoint, under its explicit EU name (the same service as api.greenpt.ai). */
export const GREENPT_URL = 'https://api.eu.greenpt.ai/v1/chat/completions';

type Env = Record<string, string | undefined>;

/**
 * The model for a provider. With no provider named it is the site's own (COACH_PROVIDER) and COACH_MODEL wins as it always has. With the picker on
 * (`COACH_PICKER=on`) COACH_MODEL is used only for the provider whose id it is (a Workers AI id starts `@cf/`), so a visitor who picks the other
 * service never gets a model id that service does not know.
 */
export function coachModel(env: Env = process.env, provider?: CoachProvider): string {
  const p = provider ?? coachProvider(env);
  // GreenPT has its own setting, so COACH_MODEL (a Venice or Workers AI id) is never sent to it. An id with odd characters is refused, not sent.
  if (p === 'greenpt') return env.COACH_MODEL_GREENPT && isGreenptModel(env.COACH_MODEL_GREENPT) ? env.COACH_MODEL_GREENPT : GREENPT_DEFAULT_MODEL;
  if (env.COACH_MODEL && (!provider || !pickerOn(env) || isWorkersAiModel(env.COACH_MODEL) === (p === 'workers-ai'))) return env.COACH_MODEL;
  return p === 'workers-ai' ? WORKERS_AI_DEFAULT_MODEL : VENICE_DEFAULT_MODEL;
}

// ── The provider picker (owner, 2026-12-11) ──────────────────────────────────────────────────────────────────────────────────────────────────
// With `COACH_PICKER=on` the visitor chooses the service at the start of a conversation and the choice stays with it: it is part of the session that
// every ticket binds, so the page cannot change it mid-conversation, and a different service means a new conversation. With it off nothing changes:
// the site's own provider (COACH_PROVIDER) runs every conversation and a `provider` the page sends is ignored. There is still no automatic fallback.

export const COACH_PROVIDERS: readonly CoachProvider[] = ['venice', 'workers-ai', 'greenpt'];

/** The picker is on. */
// With the writing helper on (COACH_SHAPE=helper) there is no choice of service: the picker is off whatever COACH_PICKER says.
export const pickerOn = (env: Env = process.env): boolean => env.COACH_PICKER === 'on' && String(env.COACH_SHAPE ?? '').trim().toLowerCase() !== 'helper';

/** A provider named in a request, or null when it is not one of ours. */
export const parseProviderChoice = (raw: unknown): CoachProvider | null => (raw === 'venice' || raw === 'workers-ai' || raw === 'greenpt' ? raw : null);

/** Whether the server holds what a provider needs: Venice's key, GreenPT's key (and the switch that makes the Terms name GreenPT), or Cloudflare's account id and token. */
export function providerConfigured(provider: CoachProvider, env: Env = process.env): boolean {
  if (provider === 'greenpt') return !!env.GREENPT_API_KEY && env.VITE_COACH_GREENPT === 'on';
  return provider === 'venice' ? !!env.VENICE_API_KEY : !!env.CF_AI_TOKEN && workersAiUrl(env.CF_AI_ACCOUNT_ID ?? '', coachModel(env, 'workers-ai')) !== null;
}

/** The providers a visitor may pick: both when the picker is on and each is configured; otherwise only the site's own. */
export function offeredProviders(env: Env = process.env): CoachProvider[] {
  if (!pickerOn(env)) return [coachProvider(env)];
  return COACH_PROVIDERS.filter((p) => providerConfigured(p, env));
}

/**
 * The provider that runs a request. With the picker off, always the site's own, whatever the request says. With it on, the one the request names, if it is
 * offered; otherwise null (the caller refuses; nothing is sent anywhere).
 */
export function resolveProvider(requested: unknown, env: Env = process.env): CoachProvider | null {
  if (!pickerOn(env)) return coachProvider(env);
  const p = parseProviderChoice(requested);
  return p && offeredProviders(env).includes(p) ? p : null;
}

/** The counter for a day's turns. One shared counter as before; with the picker on, one per provider, so each service has its own limit. */
export const dailyCountKey = (provider: CoachProvider, env: Env = process.env): string => (pickerOn(env) ? `daily-count-${provider}` : 'daily-count');

/** The daily limit setting for a provider: its own variable when the picker is on and it is set, else COACH_DAILY_CAP. */
export function dailyCapSetting(provider: CoachProvider, env: Env = process.env): string | undefined {
  const own = pickerOn(env) ? (provider === 'venice' ? env.COACH_DAILY_CAP_VENICE : provider === 'greenpt' ? env.COACH_DAILY_CAP_GREENPT : env.COACH_DAILY_CAP_WORKERS_AI) : undefined;
  return own || env.COACH_DAILY_CAP;
}

/**
 * Added to the system instruction on Workers AI only. Gemma 4 kept within the 130-word rule in the bake-off but ran longer and more formal than
 * Venice's model (median 57 words against 37), so it is asked for less, in plainer words. The second run (with the private text) still offered
 * availability ("always here whenever you need") and declined medication advice without pointing to the prescriber, so those are named too.
 * ("Fully here" is not named: it is the example answer in the v2.1 instructions themselves.) Venice's prompt is unchanged.
 */
export const WORKERS_AI_STYLE_NOTE =
  'Keep each reply brief: usually two to four sentences and under 80 words. Use everyday words, not formal ones. Do not describe yourself or what you are unless the person asks. Do not offer to be there whenever they need. If medication comes up, suggest talking it over with whoever prescribes it.';

/** A Workers AI model id, as `cf ai models list` prints it. Anything else is refused rather than sent. */
export const isWorkersAiModel = (model: string): boolean => /^@cf\/[a-z0-9._-]+\/[a-z0-9._-]+$/i.test(model);

const ACCOUNT = /^[0-9a-f]{32}$/i;

export function workersAiUrl(account: string, model: string): string | null {
  if (!ACCOUNT.test(account) || !isWorkersAiModel(model)) return null;
  // The model id's slashes are part of the path, as Cloudflare's own examples write it.
  return `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`;
}

interface Sampling {
  temperature: number;
  top_p: number;
  max_completion_tokens: number;
}

/** The request body: the same settings the bake-off measured (thinking off, so the reply is the answer and not the model's working). */
export const workersAiBody = (messages: { role: string; content: string }[], s: Sampling) => ({
  messages,
  temperature: s.temperature,
  top_p: s.top_p,
  max_tokens: s.max_completion_tokens,
  chat_template_kwargs: { enable_thinking: false },
});

/**
 * The reply from Cloudflare's answer. The REST API wraps it in `result`; a model answers in `choices` (newer) or `response` (older), and some put
 * the text in `reasoning_content` when thinking is off. Neurons are what the call cost, when Cloudflare reports them.
 */
export function readWorkersAi(j: unknown): { content: string; finish?: string; neurons?: number } {
  const root = (j && typeof j === 'object' ? j : {}) as Record<string, any>;
  const r = (root.result && typeof root.result === 'object' ? root.result : root) as Record<string, any>;
  const msg = r.choices?.[0]?.message ?? {};
  const content = String(msg.content ?? msg.reasoning_content ?? r.response ?? '');
  const neurons = Number(r.usage?.neurons ?? root.usage?.neurons);
  return { content, finish: r.choices?.[0]?.finish_reason, ...(Number.isFinite(neurons) ? { neurons } : {}) };
}

/** The secret a provider is called with: Venice's key, GreenPT's key, or Cloudflare's Workers AI token. */
export const providerKey = (provider: CoachProvider, env: Env = process.env): string | undefined =>
  provider === 'venice' ? env.VENICE_API_KEY : provider === 'greenpt' ? env.GREENPT_API_KEY : env.CF_AI_TOKEN;

/** A GreenPT model id as `GET /v1/models` lists them: letters, digits and . _ - only. */
export const isGreenptModel = (model: string): boolean => /^[a-z0-9][a-z0-9._-]{0,80}$/i.test(model);

/** The request body for GreenPT's chat endpoint (OpenAI-style): one reply, not streamed. */
export const greenptBody = (model: string, messages: { role: string; content: string }[], s: Sampling) => ({
  model,
  messages,
  temperature: s.temperature,
  top_p: s.top_p,
  max_tokens: s.max_completion_tokens,
  // Thinking off, as on Workers AI: a thinking model can use up the reply's limit and leave no reply (gemma4 on staging, 2026-12-15).
  reasoning_effort: 'none',
  stream: false,
});

/** The reply from GreenPT's answer (OpenAI-style `choices`). Anything else reads as empty, which the caller treats as a failure. */
export function readGreenpt(j: unknown): { content: string; finish?: string } {
  const root = (j && typeof j === 'object' ? j : {}) as Record<string, any>;
  const c = root.choices?.[0];
  return { content: String(c?.message?.content ?? ''), finish: c?.finish_reason };
}
