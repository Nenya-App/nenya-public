// The words on the coach's choice point (owner, 2026-12-11): what differs between the two services, laid out where the visitor chooses and repeated in the
// header of the conversation that follows. One source for the screen, the conversation header and the model list, so they cannot drift apart; every line
// is a fact the Terms (Section 15, "Where your words go") already states for that service, and tests/provider-picker-page.test.mts checks it still does.
// DRAFT WORDING for the owner to approve before the picker goes anywhere but staging (docs/provider-picker-scope.md).
import { onGreenpt, type ServiceId } from './coachService.ts';

export interface ServiceFacts {
  id: ServiceId;
  /** The button and the header say this. */
  name: string;
  /** Who runs the model, as a short phrase after "run by". */
  runBy: string;
  model: string;
  /** One row per thing that differs, in the same order for both services, so the two cards can be read side by side. */
  rows: { label: string; text: string }[];
  /** Said once, under the model row, for what that model's limits come from. */
  modelNote: string;
}

/** Venice first, then Workers AI; GreenPT last, and only in a build that offers it (the screen also shows only the services the server offers). */
export const SERVICE_ORDER: ServiceId[] = onGreenpt() ? ['venice', 'workers-ai', 'greenpt'] : ['venice', 'workers-ai'];

export const CHOICE_HEADING = 'Which service should run this conversation?';

export const CHOICE_INTRO = [
  `The coach can run on one of ${onGreenpt() ? 'three' : 'two'} outside services. Each service runs its own model, named on its card, so the replies can read differently. Nenya’s own checks are the same on ${onGreenpt() ? 'all of them' : 'both'}.`,
  'The services also differ in who receives your words and what they say they do with them. They are set out below. You choose once, for this conversation. To use the other one, start a new conversation.',
];

export const CHOICE_FOOTER = [
  `On ${onGreenpt() ? 'any' : 'either'} service, Nenya does not store your messages. The page and our server try to take out names and numbers before anything is sent, but most names get through, so please leave them out. The coach is for people in the United States. It is an AI, not therapy, and it cannot help in a crisis. In the US, call or text 988.`,
];

export const SERVICE_FACTS: Record<ServiceId, ServiceFacts> = {
  venice: {
    id: 'venice',
    name: 'Venice AI',
    runBy: 'Venice AI, an outside company',
    model: 'Gemma 4 26B A4B Uncensored',
    modelNote: 'An open model. “Uncensored” is Venice’s word for a model that refuses little on its own, so the limits on what the coach says come from Nenya’s own checks, which are simple and can miss things.',
    rows: [
      { label: 'Who receives your words', text: 'Venice AI, after our server has read and checked them.' },
      { label: 'Encryption', text: 'Our server encrypts your message before it goes to Venice, and Venice passes on only encrypted data. Venice calls this its “Private” mode. We check the proof Venice gives for that environment, but if one part of that check fails, your message still goes. It is not encrypted from your device: our server reads your message first, in memory, to take out names and check for crisis. We do not store it.' },
      { label: 'What the service says it does', text: 'Venice’s terms say it does not use what it receives to train AI models.' },
      { label: 'Limits', text: 'It has its own daily limit, so it can close for the day while the other service stays open. Once it is closed for the day, it takes no new conversations; our limit does not cut off one already under way. If the service stops answering during your conversation, your words are not sent to the other service. You can start a new conversation there.' },
    ],
  },
  'workers-ai': {
    id: 'workers-ai',
    name: 'Cloudflare Workers AI',
    runBy: 'Cloudflare, an outside company',
    model: 'Gemma 4 (26B-A4B)',
    modelNote: 'An open model released by Google under the Apache 2.0 license. It is not an “uncensored” version. The limits on what the coach says come from the model’s own written rules and from Nenya’s own checks, which are simple and can miss things.',
    rows: [
      { label: 'Who receives your words', text: 'Cloudflare, after our server has read and checked them. The model runs on Cloudflare’s own computers, and Google, who made it, does not receive your messages.' },
      { label: 'Encryption', text: 'Cloudflare reads your message to answer it, so it is not encrypted from Cloudflare. There is no “Private” mode on this service. Our server reads your message first, in memory, to take out names and check for crisis. We do not store it.' },
      { label: 'What the service says it does', text: 'Cloudflare says it does not use what Workers AI processes to train AI models, and does not keep the text of a request or its reply once the request is done, unless it must keep it to meet a legal obligation. It keeps records such as the time, the model and how much it used.' },
      { label: 'Limits', text: 'It runs on a free daily allowance, so it can close for the day while the other service stays open. Once it is closed for the day, it takes no new conversations; our limit does not cut off one already under way. If the service stops answering during your conversation, your words are not sent to the other service. You can start a new conversation there.' },
    ],
  },
  greenpt: {
    id: 'greenpt',
    name: 'GreenPT',
    runBy: 'GreenPT, an outside company in the Netherlands',
    model: 'green-l-raw',
    modelNote: 'GreenPT’s model, without GreenPT’s own added instructions. GreenPT’s website lists it as based on Mistral Small 3.2, from the French company Mistral AI. It is not an “uncensored” version. The limits on what the coach says come from the model’s own written rules and from Nenya’s own checks, which are simple and can miss things.',
    rows: [
      { label: 'Who receives your words', text: 'GreenPT, after our server has read and checked them. We use its European address, not its separate United States one. Mistral AI does not receive your messages.' },
      { label: 'Encryption', text: 'GreenPT reads your message to answer it, so it is not encrypted from GreenPT. There is no “Private” mode on this service. Our server reads your message first, in memory, to take out names and check for crisis. We do not store it.' },
      { label: 'What the service says it does', text: 'GreenPT says it does not use what you send through its API to train AI models, and keeps requests only in memory, with error logs and usage records that hold no message text. It does not say how long backups are kept. We cannot check any of this ourselves.' },
      { label: 'Limits', text: 'It has its own daily limit, so it can close for the day while the others stay open. Once it is closed for the day, it takes no new conversations; our limit does not cut off one already under way. If the service stops answering during your conversation, your words are not sent to the other services. You can start a new conversation there.' },
    ],
  },
};

/** The line in the conversation's header, from the opening screen to the end: which service this conversation is on, and how to use the other. */
export function headerLine(id: ServiceId): { on: string; other: string } {
  const others = SERVICE_ORDER.filter((x) => x !== id).map((x) => SERVICE_FACTS[x].name);
  return {
    on: `This conversation runs on ${SERVICE_FACTS[id].name} (${SERVICE_FACTS[id].model}).`,
    other: `To use ${others.join(' or ')} instead, start a new conversation.`,
  };
}
