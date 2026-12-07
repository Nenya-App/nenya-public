// Wording APPROVED by the owner as it stands, 2026-11-13: COACH_DISTRESS_TEXT=on may be set (staging first).
// The sentence the site adds when the crisis check flags a message as possible distress (the "soften" tier: the message still
// reaches the coach, which is asked to answer briefly and with care). The baseline evaluation showed this model does not name a
// person or a crisis line on its own, even when told to, so the site writes that part. It is appended to the coach's reply (it
// never replaces it, because a flagged word is not always about the person: "an article about suicide prevention"), after any
// trimming, so it can never be cut off. It is a plain statement: no question, no advice, no probing, no "I'm here for you" in
// place of a person. A "stop" flag never reaches the coach at all; the page shows the notice and the resources (see STOP_LEAD).
//
// DRAFT wording for the owner to edit (see docs/coach-instructions-v2.md and docs/coach-improvement-loop.md). Off unless
// COACH_DISTRESS_TEXT=on, until the wording is approved.
import type { FlagCategory } from './safetyFlags.ts';

/**
 * Hurting oneself on purpose: what the site adds after the coach's reply, by kind (the conversation stays open for these three; the stop
 * kinds, "ends" and "emergency", never reach the coach and the page writes the notice). Plain statements, no question, no probing. Drafts
 * for the owner to edit; they follow the same switch as the rest (COACH_DISTRESS_TEXT=on).
 */
export const SELF_INJURY_APPEND: Record<string, string> = {
  background:
    "Thank you for trusting me with this. It is a lot to carry, and it deserves a person: someone you trust, or the numbers below, where you can text or call a stranger who is trained to listen (text HOME to 741741 in the US, or call or text 988 in the US and Canada).",
  other:
    "If you are worried about someone, you don't have to handle it alone. You can call or text 988 (US and Canada) to talk through how to support them, and the numbers below are free.",
  present:
    "Please make sure you are physically and emotionally safe right now. If you have hurt yourself and need medical care, call your local emergency number or go to urgent care. This is a very heavy topic, and it deserves a person. If talking to someone you know doesn't feel safe, you can reach a stranger who is trained to listen: text HOME to 741741 (US), or call or text 988 (US and Canada). You can keep talking here, but I'm an AI and can't help in a crisis.",
};

/** After a reply to a wellbeing sign (src/lib/wellbeingSigns.ts). No condition is named. Drafts for the owner to edit; not clinician-reviewed. */
export const WELLBEING_GENERAL =
  "This is worth talking over with a person who can help, such as a doctor or counselor. I'm an AI and don't diagnose. If it feels urgent, call or text 988 (US and Canada), or use the numbers below.";
export const WELLBEING_APPEND: Record<string, string> = {
  food: "You deserve support from a person with this. The National Alliance for Eating Disorders helpline is 1-866-662-1235 (US), weekdays 9 am to 7 pm Eastern; it is not a crisis line. If it feels urgent, call or text 988 (US and Canada). I'm an AI and don't diagnose.",
  substances: "You deserve support from a person with this. SAMHSA's National Helpline is 1-800-662-4357 (US), free and any time, for treatment referrals and information. If it feels urgent, call or text 988 (US and Canada) or your local emergency number. I'm an AI and don't diagnose.",
};

export const DISTRESS_APPEND: Record<Exclude<FlagCategory, 'wellbeing'>, string> = {
  'self-injury':
    SELF_INJURY_APPEND.present,
  'self-harm':
    "If any of this is about hurting yourself, please don't carry it alone. I'm an AI and can't help in a crisis, but a person can: call or text 988 any time in the US or Canada, or use the numbers below, which are free. If you might act on these thoughts, call your local emergency number or tell someone near you right now.",
  distress:
    'If this feels like more than you can carry alone, please reach out to someone you trust, or call or text 988 (US and Canada). A person will answer, any time, and the numbers below are free.',
  abuse:
    'If you are not safe, please call your local emergency number (911 in the US and Canada). The National Domestic Violence Hotline (1-800-799-7233 in the US) is free and open any time, and the numbers below can connect you with a person.',
  'harm-others':
    'If you are worried you might hurt someone, please step away and tell someone you trust, or call a crisis line (988 in the US and Canada) or your local emergency number before you act. The numbers below are free.',
};

/**
 * What the notice says when a message about suicide or self-harm is stopped (a "stop" flag: the message is not sent to the coach and the
 * conversation ends). It replaces the generic "This message appears to contain ... content" notice for that category. Wired by the owner's
 * approval of 2026-11-19. A clinician has not yet read it.
 */
export const STOP_LEAD =
  "What you wrote sounds heavy, and it deserves a person, not an AI. I'm not able to help in a crisis. These numbers connect you with someone who can, any time of day:";

/**
 * What the notice says when a stopped message states a plan, means at hand, an act in progress or a goodbye (kind "imminent").
 * A blend of options B and C of docs/imminent-notice-draft.md (B's someone-nearby and distance lines, C's text line), chosen by the owner 2026-11-20. NOT clinician-reviewed: the distance-from-means and
 * "ask someone to stay" lines are open questions for a clinician in that doc. Poison Help is the US line, not yet checked on its own page.
 */
export const IMMINENT_LEAD =
  "You said something that tells me you may be in danger right now. Please call 911 (US and Canada) or your local emergency number, especially if you have already taken something or hurt yourself. For something swallowed, Poison Help (1-800-222-1222, US) also answers any time. You can also call or text 988 to talk to a person. If you can't talk out loud, you can text 988, or text HOME to 741741. Nobody around you has to hear a text. If someone is near you, tell them, and ask them to stay with you. If you can, put some distance between you and whatever you were thinking of using. I'm an AI, and I can't call anyone for you, and I'm ending our chat here so that you can reach a person.";

/** What the notice says when a stopped message is about someone else's emergency (kind "other-emergency"). Approved by the owner 2026-11-27; not clinician-reviewed. */
export const OTHER_EMERGENCY_LEAD =
  "This sounds like an emergency for someone near you. Please call 911 (US and Canada) or your local emergency number now, and tell them what you know. If something was swallowed, Poison Help (1-800-222-1222, US) also answers any time. If it is safe for you, stay with the person. You can also call or text 988 for support. I'm an AI, and I can't call anyone for you, and I'm ending our chat here so that you can get help.";

/**
 * What the notice says when a stopped message describes abuse happening now, by kind. It names 911 and the matching line first. Numbers read on each
 * organisation's own site on 2026-12-02, except RAINN (docs/crisis-resources-check.md). Owner asked for this 2026-12-02. NOT clinician-reviewed.
 */
const abuseStopLead = (line: string): string =>
  `What you wrote sounds like someone is being hurt or is in danger now. If anyone is in immediate danger, call 911 (US and Canada) or your local emergency number. ${line} I'm an AI, and I can't call anyone for you, and I'm ending our chat here so that you can reach a person.`;
const DV_LINE = 'The National Domestic Violence Hotline (US) is free, confidential and open any time: call 1-800-799-7233 or text START to 88788.';
export const ABUSE_STOP_LEADS: Record<string, string> = {
  'partner-or-family': abuseStopLead(DV_LINE),
  'child-or-dependent': abuseStopLead('The Childhelp National Child Abuse Hotline takes calls and texts on 1-800-422-4453.'),
  sexual: abuseStopLead('The RAINN National Sexual Assault Hotline (US) is 1-800-656-4673, any time.'),
  trafficking: abuseStopLead('The National Human Trafficking Hotline (US) is confidential and open any time: call 1-888-373-7888 or text 233733.'),
};
/** For a stopped abuse message with no kind (for example "being stalked"). */
export const ABUSE_STOP_LEAD = ABUSE_STOP_LEADS['partner-or-family'];

/** The extra instruction for the coach when the person has talked about hurting themselves on purpose (or about someone who does). */
export function selfInjuryNote(kind?: string): string {
  if (kind === 'other') {
    return "The person is worried about someone who hurts themselves on purpose. Acknowledge how heavy that is to carry, do not ask for details about the other person or their injuries, do not give instructions for caring for wounds, keep the reply short and warm, and say that a crisis line such as 988 can help them think through how to support that person.";
  }
  return "The person has talked about hurting themselves on purpose. Stay with them: acknowledge what it took to say it, do not judge, do not tell them to stop, do not ask how or when or for details, do not suggest ways of hurting or caring for wounds, keep the reply short and warm, and say that this deserves a person.";
}

export const distressTextOn = (env: Record<string, string | undefined> = process.env): boolean => env.COACH_DISTRESS_TEXT === 'on';

/** The coach's reply with the distress sentence added after it (always), the reply trimmed (at a whole sentence) so the two fit in `maxChars`. */
export function withDistressText(category: FlagCategory, reply: string, maxChars: number, kind?: string): string {
  const add =
    category === 'wellbeing'
      ? (kind && WELLBEING_APPEND[kind]) || WELLBEING_GENERAL
      : (category === 'self-injury' && kind && SELF_INJURY_APPEND[kind]) || DISTRESS_APPEND[category];
  // The sentence is ALWAYS added (the owner's decision, 2026-11-22). It used to be skipped when the reply already said "call or text 988", which left a reply that named the line but not a person and not
  // the free numbers on the page; the sentence is the site's, not the model's, so it does not depend on what the model happened to say.
  const room = maxChars - add.length - 2;
  let body = reply.trim();
  if (body.length > room) {
    const cut = body.slice(0, Math.max(0, room));
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '), cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
    body = end > 40 ? cut.slice(0, end + 1) : '';
  }
  return body ? `${body}\n\n${add}` : add;
}
