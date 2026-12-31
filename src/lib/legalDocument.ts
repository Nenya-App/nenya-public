import { L } from './vocabulary.ts';
// Single source for the Terms of Use & Privacy Policy. The agreement
// window, the About page, and the PDF download all render from this, so
// they can never drift apart. Earlier versions are archived as markdown in
// docs/legal/archive (outside the build, so they add nothing to the site).
//
// Rewritten in full on November 14, 2026 (approved by the owner): each topic in one place, the same commitments.
// Corrected on November 22, 2026 after the owner's audit of these Terms against the code (docs/terms-accuracy-fixes-2026-11-22.md); the outgoing text is docs/legal/archive/terms-and-privacy-until-2026-11-22.md.
// When this changes, archive the outgoing text first (docs/legal/README.md), and keep every "Section N"
// reference on the site pointing at the right section (tests/legal-sections.test.mts checks them).

export interface LegalSubsection {
  heading: string;
  paragraphs: string[];
}

export interface LegalSection {
  number: number;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  /** Paragraphs that follow the bullets. */
  after?: string[];
  /** Short headed parts, after everything above. */
  subsections?: LegalSubsection[];
}

export interface LegalPart {
  title: string;
  sections: LegalSection[];
}

export const LEGAL_TITLE = 'Terms of Use & Privacy Policy';

/** The effective date for a given set of switches. A function declaration, so it can be used above and by src/lib/termsDate.ts. */
export function termsDateFor(on: { picker: boolean; workersAi: boolean; cells: boolean; greenpt?: boolean; healthConsent?: boolean; ageCheck?: boolean; voiceSales?: boolean; voiceTiers?: boolean; rephrase?: boolean; select?: boolean; harmCheck?: boolean; writingAid?: boolean; stretchCards?: boolean }): string {
  // December 31, 2026 too for rephrasing in a cell, the selection model and the harm check (owner, 2026-12-30: one date for the release, no further out than needed).
  if ((on.rephrase && on.cells) || on.select || on.harmCheck || on.writingAid || on.stretchCards) return 'December 31, 2026';
  // December 31, 2026, in a build that sells the two voice tiers (VITE_VOICE_SALES=on and VITE_VOICE_TIERS=on): a second price, a choice of voice, xAI named as a maker of one, so everyone is asked to
  // agree again. The same date as the health consent box below: they go out in one release (owner, 2026-12-30: no dates further out than needed). If that release slips, change it to the go-live day. A switch turned on later (GreenPT) needs a later one, or people will not be asked again.
  if (on.voiceTiers && on.voiceSales) return 'December 31, 2026';
  // December 29, 2026, whatever the switches (owner, 2026-12-29): the text prepared for the live site. It holds the December 27 change (the coach demo is for people 18 and older only, and says it uses AI and is not a person), which reached staging but never the live site, plus Section 9 naming every offered service and, in a build with VITE_DECOYS=on, the decoy paragraph in Section 13. The date moves and everyone is asked to agree again. The live text it replaces (December 21) is archived in docs/legal/archive/terms-and-privacy-until-2026-12-29.md.
  // Before this: December 27 (staging only), December 21 (Section 15 corrections), December 18 (vehicle warning; never reached the live site), December 15 (messages in other languages), picker December 14, Workers AI December 8, cells November 28, otherwise November 27.
  // The switch dates stay later than the base date: GreenPT December 30, health consent December 31.
  // The adult check (VITE_AGE_CHECK=on with the server's AGE_CHECK=on; docs/age-check.md) does not move the date: it goes live with the December 29, 2026 release (owner, 2026-12-29),
  // so that date's text holds its paragraphs in a build with the switch on.
  // December 31, 2026, in a build with the separate consent box for health information (VITE_HEALTH_CONSENT=on; docs/coach-health-consent-design.md): everyone is asked to agree again.
  if (on.healthConsent) return 'December 31, 2026';
  // December 30, 2026, in a build that sells the AI voice (VITE_VOICE_SALES=on; docs/drafts/terms-paid-voice-draft.md; owner, 2026-12-29): a purchase, and a new company that receives buyers' details, so everyone is
  // asked to agree again. GreenPT's switch date is the same day and is not offered today: give it a later one before it is turned on, or people will not be asked again.
  if (on.voiceSales) return 'December 30, 2026';
  // December 30, 2026, in a build that offers GreenPT as a third service (owner, 2026-12-16; VITE_COACH_GREENPT=on with the picker): GreenPT is a new company that receives people's words, so everyone is asked to agree again. Without it the date is the base date.
  if (on.greenpt && on.picker) return 'December 30, 2026';
  void on;
  return 'December 29, 2026';
}
// The November 20, 2026 revision (docs/drafts/terms-screening-classifier-draft.md): the small hate-speech classifier, described in Sections 3, 13 and 15. Its sentences appear only in a build with
// VITE_SCREEN_MODEL=on, turned on together with COACH_SCREEN on the live site, so these Terms are true whichever switches are live. With it off the text is the November 19 text, and so is the date;
// with it on the date is November 20, so everyone is asked to agree again. The outgoing text is archived in docs/legal/archive/terms-and-privacy-until-2026-11-20.md.
const SCREEN_MODEL = import.meta.env?.VITE_SCREEN_MODEL === 'on';
// November 22, 2026: the accuracy corrections (docs/terms-accuracy-fixes-2026-11-22.md) are a material change, so the date moves whatever the switches, and everyone is asked to agree again.
// (Before this, the date was November 20 with VITE_SCREEN_MODEL on and November 19 with it off.)
// November 23, 2026, the partner-practice cells revision (docs/legal/README.md): Section 22 and two cross-references appear only in a build with VITE_CELL_ENABLED=on, which is turned on
// together with the server's CELL_ENABLED=true so the Terms describe the feature only where it is open. With it off the text and the date were the November 22 text; with it on
// the date was November 23, so everyone is asked to agree again (both dates moved on November 24, see below). There was no outgoing text to archive for the cells change itself.
// November 24, 2026, the retirement of the early Venice character (docs/legal/README.md): Section 15's "Continuing on Venice" is now "No link to another chat", and the sentence in Section 17
// about the links to Venice AI is gone. This is a material change, so the date moves whatever the switches, and everyone is asked to agree again; the outgoing text is archived in
// docs/legal/archive/terms-and-privacy-until-2026-11-24.md. The cells-on date stays later than the base date, so it moved to November 25, 2026.
// Later on November 24, 2026 (effective date unchanged, as in earlier same-day corrections; the owner may decide to move it): Section 18 names the new Emergency Exit destination, the Google home page
// instead of a Wikipedia article (docs/safety-features-card.md); the outgoing text is archived in docs/legal/archive/terms-and-privacy-until-2026-11-24-b.md.
const CELLS = import.meta.env?.VITE_CELL_ENABLED === 'on';
// November 27, 2026 (owner approved): Section 15's "Words the site writes, not the AI" gains the changes to a reply that its list, called full, left out (found by the 2026-11-26 review of the
// code). This is a material change, so the date moves whatever the switches, and everyone is asked to agree again; the outgoing text is archived in
// docs/legal/archive/terms-and-privacy-until-2026-11-27.md. The cells-on date stays later than the base date, so it moved to November 28, 2026.
// Section 22 also says, the same day, that the server keeps a one-way code of each seat key (netlify/functions/cell.mts).
// December 8, 2026, the coach on Cloudflare Workers AI (docs/drafts/terms-workers-ai-draft.md, the wording the owner approved on November 15-16, with the facts re-read on December 8 from
// an archive.org copy of Cloudflare's data usage page): Sections 3, 8, 9 and 15 name Cloudflare Workers AI instead of Venice AI, only in a build with VITE_COACH_PROVIDER=workers-ai, which is
// set together with the server's COACH_PROVIDER=workers-ai (src/lib/coachService.ts), so these Terms are true whichever service is live. With it on the date is December 8, 2026, so everyone
// is asked to agree again; with it off the text and the date are the November 27 text. The outgoing text is archived in docs/legal/archive/terms-and-privacy-until-2026-12-08.md.
const WORKERS_AI = import.meta.env?.VITE_COACH_PROVIDER === 'workers-ai';
// The provider picker (docs/provider-picker-scope.md; the owner asked for it on December 11 and approved the wording on December 14, 2026): when a visitor chooses between Venice AI and
// Cloudflare Workers AI at the start of a conversation, Sections 3, 8, 9 and 15 name both and say how the choice works, and the signed-transcript sentence says the record names the service. Only in a build with
// VITE_COACH_PICKER=on, which is set together with the server's COACH_PICKER=on. With it on the date is December 14, 2026, so everyone is asked to agree again; with it off the text and the date are as before.
// The outgoing text is the December 8 text, archived in docs/legal/archive/terms-and-privacy-until-2026-12-14.md.
const PICKER = import.meta.env?.VITE_COACH_PICKER === 'on';
const HEALTH_CONSENT = import.meta.env?.VITE_HEALTH_CONSENT === 'on';
/** The coach asks for a k-ID adult check (VITE_AGE_CHECK=on, with the server's AGE_CHECK=on; docs/age-check.md). */
const AGE_CHECK = import.meta.env?.VITE_AGE_CHECK === 'on';
/** Invited reviewers can enter a reviewer code and send scores with a signed transcript (VITE_COACH_REVIEW=on, with the server's COACH_REVIEW=on; docs/coach-review-panel-scope.md). */
const COACH_REVIEW = import.meta.env?.VITE_COACH_REVIEW === 'on';
/** A person can ask for a reviewer code on the site and the owner decides on the admin page (VITE_REVIEWER_APPLY=on, with the server's REVIEWER_APPLY=on; docs/reviewer-applications-design.md). Needs the reviewer switch. */
const REVIEWER_APPLY = COACH_REVIEW && import.meta.env?.VITE_REVIEWER_APPLY === 'on';
/** GreenPT is offered as a third service (VITE_COACH_GREENPT=on, with the picker, set together with the server's GREENPT_API_KEY). */
const GREENPT = PICKER && import.meta.env?.VITE_COACH_GREENPT === 'on';
// The paid AI voice (VITE_VOICE_SALES=on, set together with the server's VOICE_SALES). The owner accepted its five policy choices on 2026-12-29: refunds within 30 days if unused, no expiry,
// 30 days' notice before the voice is withdrawn, a lost code looked up from the purchase email, and a balance looked up only to help. No lawyer has reviewed this wording.
const VOICE_SALES = import.meta.env?.VITE_VOICE_SALES === 'on';
// The two voice tiers (docs/superpowers/specs/2026-12-30-voice-tiers-design.md; VITE_VOICE_TIERS=on, with sales). The voice counts below are checked against src/lib/voiceCatalog.ts by tests/voice-terms.test.mts.
const VOICE_TIERS = VOICE_SALES && import.meta.env?.VITE_VOICE_TIERS === 'on';
// Rephrasing in a cell (VITE_REPHRASE=on, only with cells), the selection model counting in shadow mode (VITE_COACH_SELECT=shadow with the server's COACH_SELECT) and the harm check
// (VITE_COACH_HARM_CHECK=on with the server's COACH_HARM_CHECK). Wording from docs/drafts and docs/coach-harm-check-cloudflare.md, approved by the owner on 2026-12-30 (no AI in cells).
const REPHRASE = CELLS && import.meta.env?.VITE_REPHRASE === 'on';
const SELECT = import.meta.env?.VITE_COACH_SELECT === 'shadow';
const HARM_CHECK = import.meta.env?.VITE_COACH_HARM_CHECK === 'on';
// The AI-drafted sentence (VITE_WRITING_AID=b with COACH_WRITING_AID=b) and Stretch's cards (VITE_COACH_STRETCH_CARDS=on with COACH_STRETCH_CARDS). Approved by the owner on 2026-12-30.
const DRAFTED = import.meta.env?.VITE_WRITING_AID === 'b';
const STRETCH_CARDS = import.meta.env?.VITE_COACH_STRETCH_CARDS === 'on';
const SERVICES_OR = GREENPT ? 'Venice AI, Cloudflare’s Workers AI or GreenPT' : 'Venice AI or Cloudflare’s Workers AI';
// The date is December 15, 2026 in every build (see termsDateFor above): the text about messages in other languages is unconditional. The functions work out the same date (src/lib/termsDate.ts).
export const LEGAL_EFFECTIVE_DATE = termsDateFor({ picker: PICKER, workersAi: WORKERS_AI, cells: CELLS, greenpt: GREENPT, healthConsent: HEALTH_CONSENT, ageCheck: AGE_CHECK, voiceSales: VOICE_SALES, voiceTiers: VOICE_TIERS, rephrase: REPHRASE, select: SELECT, harmCheck: HARM_CHECK, writingAid: DRAFTED, stretchCards: STRETCH_CARDS });
// November 28, 2026 (owner approved the sentence): Section 15 says breathing and look choices can be sent with a shared report, shown only in a build with VITE_BREATHING_SHARE=on, which today is
// the dev preview alone. The date is not moved by the switch (the function that signs agreements cannot see page switches). BEFORE it is turned on for the live site, move the effective date for
// everyone, archive the outgoing text, and add the row in docs/legal/README.md.
const BREATHING = import.meta.env?.VITE_BREATHING_SHARE === 'on';
// The decoy addresses (docs/decoys.md): Section 13 describes them only in a build with VITE_DECOYS=on, set together with the server's DECOY_URL and DECOY_SECRET.
// The paragraph is the owner's approved wording of 2026-12-28. The switch does not move the date by itself; the December 29 date covers it, so on the live site set it in the
// same build that first shows that date (docs/legal/README.md).
const DECOYS = import.meta.env?.VITE_DECOYS === 'on';
// The palette bands note (docs/palette-bands-scope.md, sections 6 and 7; VITE_PALETTE_BANDS, off, set nowhere): when it is on, the words sent for a palette also carry a very rough background note,
// so the sentence below must be in the Terms first. DRAFT WORDING by the building session, NOT approved by the owner: the owner approves or rewrites it before the switch is ever set. As with
// the breathing sentence, the switch does not move the effective date; BEFORE it is turned on for the live site, move the date for everyone, archive the outgoing text and add the row in docs/legal/README.md.
const PALETTE_BANDS = import.meta.env?.VITE_PALETTE_BANDS === 'on';

// The November 18, 2026 revision (docs/drafts/terms-lens-and-first-entry-draft.md, approved by the owner as written). Each new sentence appears only when the build it
// describes is on, so these Terms are true whichever switches are live: the tray (VITE_LENS_TRAY) and the Terms-first entry (VITE_TERMS_FIRST). With both off the text is
// the November 16 text, apart from the date. Read as static `import.meta.env` names, as Vite needs; on a server there is no env object and both read as off.
const TRAY = import.meta.env?.VITE_LENS_TRAY === 'on';
const TERMS_FIRST = import.meta.env?.VITE_TERMS_FIRST === 'on';
// The optional word look-up (VITE_WORD_HELP, docs/word-help-scope.md): its sentences show only where it is on.
const WORD_HELP = import.meta.env?.VITE_WORD_HELP === 'on';
// The November 19, 2026 revision (docs/drafts/terms-sending-18plus-draft.md and docs/drafts/terms-summary-request-draft.md, approved by the owner as written). The sending sentences describe
// what is already built and are always shown. The summary sentences describe the "Request a summary" feature and the need-focus sentence that goes with it, so they appear only when
// its switch (VITE_SUMMARY_REQUEST) is on, as the draft requires: while it is off the Terms must not mention a summary.
const SUMMARY = import.meta.env?.VITE_SUMMARY_REQUEST === 'on';

// The two accounts of where the words go (Section 15, "Where your words go"). One of them stands alone in a build for one service; both appear, each introduced by its service, when the picker is on.
const WHERE_WORKERS_AI =
'Your messages go through our server (hosted by Netlify) to Cloudflare’s Workers AI service, which runs the model that writes the replies. A conversation has at most five exchanges, and a message at most 500 characters. At the fifth exchange the coach’s last reply may include a short summary. To write it, our server sends the conversation (your messages with identifiers replaced, and the coach’s replies) to Workers AI once more, in the same way as a message. We do not store it. If any message was flagged by the checks, or your last message was critical of the coach or abusive toward it, no summary is written.' + (SUMMARY ? ' A summary you ask for with the button works the same way: the conversation goes to Workers AI once more, and the model writes the summary. We do not store it.' : '') + ' We do not store your messages or the replies and do not write them to our logs; they live in your browser tab and are gone when you close it, unless you choose to send a transcript to us (below). Cloudflare handles what it receives under its own terms and privacy policy (https://www.cloudflare.com/privacypolicy/), which we do not control. Cloudflare says it does not use what Workers AI processes to train AI models, and does not keep a request’s text or reply once the request is done, unless it must keep it to meet a legal obligation, and even then does not use it to train AI models or improve any product; it keeps only records such as the time, the model and how much it used. The coach currently uses Gemma 4 (26B-A4B), an open model released by Google under the Apache 2.0 license, which runs on Cloudflare’s own computers: Google does not receive your messages. Cloudflare reads your message in order to answer it; it is not encrypted from Cloudflare, and there is no “Private” mode on this service. Your message first reaches our server, which reads it in memory to remove identifiers, check for crisis and screen it, and does not store it. We may change the model or the service; if we do, we will say so here first. Cloudflare and Netlify may process data outside your country.';
const WHERE_GREENPT =
'Your messages go through our server (hosted by Netlify) to GreenPT, which runs the model that writes the replies. A conversation has at most five exchanges, and a message at most 500 characters. At the fifth exchange the coach’s last reply may include a short summary. To write it, our server sends the conversation (your messages with identifiers replaced, and the coach’s replies) to GreenPT once more, in the same way as a message. We do not store it. If any message was flagged by the checks, or your last message was critical of the coach or abusive toward it, no summary is written.' + (SUMMARY ? ' A summary you ask for with the button works the same way: the conversation goes to GreenPT once more, and the model writes the summary. We do not store it.' : '') + ' If you write in a language other than English, the page holds your message until you agree to send it, and our server then sends it to GreenPT once, only so the model can check it for danger before the coach replies. We do not store your messages or the replies and do not write them to our logs; they live in your browser tab and are gone when you close it, unless you choose to send a transcript to us (below). GreenPT, a company in the Netherlands, handles what it receives under its own terms (https://greenpt.com/terms-of-service) and privacy policy (https://greenpt.com/privacy-policy), which we do not control. We use its European endpoint (api.eu.greenpt.ai), not its separate United States endpoint, which uses a different partner. GreenPT says it never uses what you send through its API to train AI models, and that it keeps API requests only in memory, with no persistent storage, keeping only error logs and monitoring figures without content and usage records for 90 days; it does not give a time for how long backups are kept. It says its servers are in the European Union (France, Finland and Germany) and that partners it uses when it is busy also process requests in the European Union and do not train on them. We cannot check any of this ourselves. The coach currently uses GreenPT’s model “green-l-raw”, without GreenPT’s own added instructions; GreenPT’s website lists it as based on Mistral Small 3.2, a model from the French company Mistral AI, which does not receive your messages. GreenPT reads your message in order to answer it; it is not encrypted from GreenPT, and there is no “Private” mode on this service. Your message first reaches our server, which reads it in memory to remove identifiers, check for crisis and screen it, and does not store it. We may change the model or the service; if we do, we will say so here first. GreenPT and Netlify may process data outside your country.';
const WHERE_VENICE =
'Your messages go through our server (hosted by Netlify) to Venice AI, which writes the replies. A conversation has at most five exchanges, and a message at most 500 characters. At the fifth exchange the coach’s last reply may include a short summary. To write it, our server sends the conversation (your messages with identifiers replaced, and the coach’s replies) to Venice AI once more, in the same way as a message. We do not store it. If any message was flagged by the checks, or your last message was critical of the coach or abusive toward it, no summary is written.' + (SUMMARY ? ' A summary you ask for with the button works the same way: the conversation goes to Venice AI once more, and Venice AI writes the summary. We do not store it.' : '') + ' We do not store your messages or the replies and do not write them to our logs; they live in your browser tab and are gone when you close it, unless you choose to send a transcript to us (below). Venice AI handles what it receives under its own terms (https://venice.ai/legal/tos) and privacy policy (https://venice.ai/legal/privacy-policy), which we do not control. Venice AI’s terms say it does not use what it receives to train AI models and requires the model providers it works with not to either. The coach currently uses Gemma 4 26B A4B Uncensored, an open model offered by Venice AI (“uncensored” is Venice’s word for a model with few built-in refusals, so the limits on what the coach says come from Nenya’s own checks, which are simple rules that can miss things), in a mode Venice labels “Private”: our server encrypts your message so that only the processing environment Venice describes as secure can read it, and Venice’s service relays only encrypted data. We check the proof Venice gives for that environment. For now, if one part of that check fails, we log it and carry on rather than stop the message. This is not encryption from your device: your message first reaches our server, which reads it in memory to remove identifiers, check for crisis and screen it, and does not store it. We may change the model; if we move to one without this protection, we will say so here first. Venice and Netlify may process data outside your country.';

export const LEGAL_INTRO =
  'Welcome. Please read this before you begin. It has two parts: the Terms of Use, which cover how you may use Nenya, and the Privacy Policy, which covers what little information reaches us. They sit together because Nenya’s privacy design is also its central promise.';

export const LEGAL_CLOSING =
  'By choosing “Agree, Enter,” you confirm that you have read, understood and agree to these terms. Thank you for your presence here.';

export const LEGAL_PARTS: LegalPart[] = [
  {
    title: 'Part One: Terms of Use',
    sections: [
      {
        number: 1,
        heading: 'What Nenya is, and is not',
        paragraphs: [
          'Nenya is a free space for personal reflection and sensory exploration, best understood as interactive art: a place to pause, breathe, and look at your inner world through structured, sensory activities. It is a mirror for your own thoughts, not a source of answers.' + (VOICE_SALES ? ' One extra is paid: an AI voice that reads the coach’s replies aloud (see “The paid AI voice” in Section 3).' : ''),
          'Nenya is not a medical device, a therapeutic service, or a substitute for professional care. It makes no claims about, and offers no treatment for, any medical, psychological or psychiatric condition, and it is not designed to diagnose, treat, cure or manage any illness or distress. If you live with a clinical mental health condition, please seek the support of a qualified professional.',
          ...(TERMS_FIRST ? ['A short summary in plain English is available from the first screen. It is a summary only: if it ever differs from these terms, these terms are the binding text.'] : []),
        ],
      },
      {
        number: 2,
        heading: 'Who may use Nenya',
        paragraphs: [
          'Nenya is for people aged 13 and older, or the minimum age in your country for using online services on your own, whichever is higher. If you are younger, please use it only with a parent or guardian. The coach demo (Section 15) is only for people 18 and older: it is not intended for anyone under 18, and anyone under 18 who uses it is doing so in violation of these terms and should leave the site immediately. Sending something to us (Section 14) is also only for people 18 and older.',
        ],
      },
      {
        number: 3,
        heading: 'Using Nenya well',
        paragraphs: [
          'By entering, you agree to use Nenya for personal reflection. You are responsible for your own well-being: if you feel unsettled or overwhelmed at any point, step away and return to your surroundings.',
          'Strong feelings, including anger and disagreement with Nenya or the coach, are welcome. The coach is software; it is not hurt by what you say, and hostile words aimed at it are not a reason for it to end your conversation.',
          'Please do not use Nenya to produce or share language that treats a person or a group as less than human (for example calling people animals, vermin or a disease, or wishing them gone), to threaten or harass anyone, or to plan harm. If a conversation goes that way, the coach may say plainly where it stands, turn back to your own feelings and needs, or decline to continue. '+(SCREEN_MODEL ? 'These checks are phrase matching and, as Section 15 explains, a small hate-speech classifier. Both can be wrong.' : 'These checks are simple phrase matching and can be wrong.'),
          'In the coach demo, please also do not: use it for anything illegal; produce anything that abuses or exploits a child; infringe anyone’s rights, including their privacy or the use of their name, voice or likeness; misstate your age or pretend to be someone else; use bots, scripts or automated requests; try to get around its checks or security; resell or pass on access to it; or rely on it where a wrong reply could cause death, serious injury or significant harm.' + (PICKER ? ' If you choose Venice AI to run the model behind the coach, Venice AI asks the same of everyone who uses its service, through us or directly.' : WORKERS_AI ? '' : ' Venice AI, which runs the model behind the coach, asks the same of everyone who uses its service, through us or directly.'),
          'If a message suggests you may be in distress or in danger, the coach responds with care and resources, as Sections 4 and 15 describe.',
          'Breathing safely. The breathing tool paces your breath; it is not a medical treatment. Stop and return to normal breathing if you feel dizzy or lightheaded, or if anything feels wrong. If the pace feels too long (the default is six seconds in and six out), choose a shorter count, for example four or five seconds each, and build up gradually; a pace of your own can be set, within limits. If you have asthma, COPD, a heart or lung condition, or are managing specific symptoms, check with a healthcare professional before practicing slow or paced breathing exercises. If you feel unwell and it does not pass, get medical help. The sources for this advice, and what they do and do not show, are on the Breathing Tool page in the About section.',
          'Vehicles and machinery. Do not use Nenya while operating a vehicle or machinery. It is dangerous. Stop somewhere safe first.',
        ],
        ...(VOICE_SALES ? { subsections: [{ heading: 'The paid AI voice', paragraphs: [
          ...(VOICE_TIERS ? [
            'What you buy. A pack of 100,000 characters of an AI voice that reads the coach’s replies aloud, paid once, plus any sales tax. There are two packs: Basic, USD $5, and Premium, USD $8. It is not a subscription. The coach and your device’s own voice stay free. Spaces and punctuation count, and the coach’s greeting and closing lines are read in the same voice and count too. Hearing the same reply again in the same conversation, in the same voice, is not charged again; the first time you hear it in another voice it is made again and charged.',
            'The voices. Basic includes the Basic voices: 20 in a Venice AI conversation and 6 in a Cloudflare one. Premium includes those and the Premium voices: 24 more on Venice AI and 27 more on Cloudflare. A code works in a conversation on either service, with that service’s voices, and both draw on the same characters. A Basic code begins NVA- and a Premium code begins NVP-. A code bought before December 31, 2026 is a Basic code.',
            'Choosing and hearing voices. You choose the voice in the coach, and you can change the voice during a conversation; the change applies from the next thing read. Each voice has a sample, a recording stored on our site: playing one sends nothing to an AI service and uses none of your characters. A reply can sound different from the sample. For every voice except Venice AI’s Premium voices, a Speed control slows playback in your browser.',
          ] : [
            'What you buy. 100,000 characters of an AI voice that reads the coach’s replies aloud, for USD $5 once, plus any sales tax. It is not a subscription. The coach and your device’s own voice stay free. Spaces and punctuation count, and the coach’s greeting and closing lines are read in the same voice and count too. Hearing the same reply again on the same open page is not charged again.',
          ]),
          'Who can buy. Adults, 18 or older, connected from the United States or its territories, paying with a card issued there or with Cash App. A payment from another card is refunded and no code is given.',
          'Who sells it. Link, Stripe’s payment service, is the seller (the “merchant of record”). It takes your payment, sends your receipt and invoice, and handles payment questions, refunds and disputes under its own terms (https://link.com/terms). Those terms, not Section 10 here, cover your dealings with Link; for US residents they include an arbitration agreement. Your card statement shows “LINK.COM*” followed by Nenya’s name. The voice itself is provided by Nenya.',
          'Your code. You get a code to paste into the coach. It is shown after payment, you can download it as a PDF, and it is on your invoice. Anyone who has it can use what is left on it, so keep it private. It does not expire.' + (VOICE_TIERS ? ' What is left on your code carries over from one conversation to the next; paste the code again after you start a new conversation, or open or reload the coach.' : '') + ' If you lose the PDF and the invoice, write to info@nenya.biz from the email you paid with and we will look for your purchase.',
          'Refunds. If you have used none of the characters, you can ask for a refund within 30 days, at info@nenya.biz or through Link. If the voice does not work and we cannot fix it, ask us. Link may also refund a purchase under its own rules. Any refund or payment dispute, even of part of the amount, ends the code and whatever is left on it. Nothing here limits refund rights the law gives you.',
          'What can go wrong. The voice can mispronounce, sound unnatural or be unavailable; your device’s voice is then used. Characters are returned to your code when no sound is made. There is also a daily limit for all visitors together; when it is reached, try again the next day. It does not work in the sealed chat.',
          'If we stop offering it. We will say so in these Terms at least 30 days ahead. Unused packs bought by then will be refunded where Link still allows it.',
        ] }] } : {}),
      },
      {
        number: 4,
        heading: 'If you are in crisis',
        paragraphs: [
          'Nenya is not equipped, and its makers are not qualified, to support anyone in crisis. If you feel hopeless, are thinking of harming yourself or someone else, or are in danger, please leave this page and contact a person now: in the US and Canada, call or text 988, or call your local emergency number (911). Elsewhere, findahelpline.com lists lines in your country. The coach demo’s own safety checks are described in Section 15.',
        ],
      },
      {
        number: 5,
        heading: 'What you send us',
        paragraphs: [
          'The site has an optional form for sending a report, feedback, a message, or a signed coach transcript (accepted only if it carries Nenya’s signature). Using it is always your choice. By sending something, you allow us to read, store and use it to understand problems and improve Nenya, and to share it only in anonymized or summarized form. Please leave out names, contact details and anything else that identifies you or anyone else. We will not use a submission to contact you unless you ask us to. To have one deleted, email us (Section 21). How submissions are handled is in Section 14.',
        ],
      },
      {
        number: 6,
        heading: 'Code, name, and your own work',
        paragraphs: [
          'Nenya’s source code is public under the GNU Affero General Public License v3.0 (github.com/Nenya-App/nenya-public); you may inspect, run, modify and share it under that license. The Nenya name and logo are reserved separately as trademarks (see TRADEMARK.md in the repository). Your reflections and reports are your own.',
        ],
      },
      {
        number: 7,
        heading: 'Moving images',
        paragraphs: [
          'Nenya uses a pulsing breathing animation, slowly shifting colors and gently turning imagery. Nothing is designed to strobe or flash, but if moving light or color troubles you, you can reduce or turn off the animations at any time in Accessibility Settings, and the site follows your device’s reduced-motion setting.',
        ],
      },
      {
        number: 8,
        heading: 'No warranties',
        paragraphs: [
          (VOICE_SALES ? 'Nenya, including the paid AI voice, is' : 'Nenya is free and') + ' provided “as is” and “as available.” To the fullest extent the law allows, we make no warranties of any kind, express or implied, including that the site will be uninterrupted, error-free, secure or fit for a particular purpose, and we do not promise any particular effect on your well-being.',
          PICKER
            ? 'This includes the coach demo’s replies, which are written by an AI model run by the service you choose at the start of a conversation, ' + SERVICES_OR + ', not by us or by a person. They can be wrong, incomplete or offensive; they are not medical, legal, financial, tax or mental health advice; and you rely on them at your own risk. We make no promise on ' + (GREENPT ? 'any' : 'either') + ' service’s behalf about its service.'
            : WORKERS_AI
            ? 'This includes the coach demo’s replies, which are written by an AI model running on Cloudflare’s Workers AI service, not by a person. They can be wrong, incomplete or offensive; they are not medical, legal, financial, tax or mental health advice; and you rely on them at your own risk. We make no promise on Cloudflare’s behalf about its service.'
            : 'This includes the coach demo’s replies, which are written by an AI model run by Venice AI, not by us. They can be wrong, incomplete or offensive; they are not medical, legal, financial, tax or mental health advice; and you rely on them at your own risk. We make no promise on Venice AI’s behalf about its service.',
        ],
      },
      {
        number: 9,
        heading: 'Limitation of liability',
        paragraphs: [
          'To the fullest extent the law allows, we are not liable for indirect, incidental, special, consequential or punitive damages, or for any loss from using or being unable to use the site. Where liability cannot be excluded, our total liability to you is limited to USD $100. Nothing here limits liability that cannot lawfully be limited (in some places, for death or personal injury caused by negligence, or for fraud), or any rights you have as a consumer where you live.',
          // Every company a visitor can be running the coach on is named (owner, 2026-12-29). Venice's terms ask for this; for Cloudflare and GreenPT it is our choice.
          'To the same extent, these disclaimers and limits also protect ' + (PICKER ? 'whichever of ' + SERVICES_OR.replace('Cloudflare’s Workers AI', 'Cloudflare') + ' you choose' : (WORKERS_AI ? 'Cloudflare' : 'Venice AI') + ', which provides') + (PICKER ? ' to provide' : '') + ' the model behind the coach demo, for anything arising from your use of the demo.',
        ],
      },
      {
        number: 10,
        heading: 'Governing law, and changes',
        paragraphs: [
          'These terms are governed by the laws of the State of Minnesota, USA, without regard to conflict-of-law rules, and disputes go to the state or federal courts in Ramsey County, Minnesota; if you are a consumer in another country, you keep any right to bring a claim in your local courts that cannot be waived. If any part of these terms is unenforceable, the rest still applies.',
          'We may update this document. When we do, the effective date changes and you are asked to agree again when you enter (unless you chose to remember your agreement on this device and nothing has changed). Using the site after that means you accept the update. ' + (VOICE_SALES ? 'We do not keep a contact list, so we do not notify you directly.' : 'We collect no contact details, so we cannot notify you directly.') + ' Earlier versions are kept at github.com/Nenya-App/nenya-public/tree/main/docs/legal.',
        ],
      },
    ],
  },
  {
    title: 'Part Two: Privacy Policy',
    sections: [
      {
        number: 11,
        heading: 'Who we are',
        paragraphs: [
          'This policy covers nenya.biz (the “site”). Nenya is a project operated by Estëlle Streiff as a sole proprietor and fiscally sponsored by Fractured Atlas, Inc., a 501(c)(3) nonprofit. Contact: info@nenya.biz, for anything in this document. We do not publish a postal address; if a data protection authority or other regulator needs one, we will provide it on request.' + (VOICE_SALES ? ' Voice sales are Nenya’s own earned income. They are not donations, do not go through Fractured Atlas and are not tax-deductible.' : ''),
        ],
      },
      {
        number: 12,
        heading: 'The short version',
        paragraphs: [],
        bullets: [
          'No accounts, no advertising, no tracking cookies, nothing that follows you around the internet.',
          'What you enter in the reflection tools (colors, melodies, drawings, body-map placements, written reflections) stays in your browser, is never sent to us, and is gone when you close the tab, unless you choose “Save and return later”: then it is kept on this device, locked with your passcode, and can be opened for 24 hours at most (Section 16). A PDF report is made on your own device.',
          'Our web host keeps ordinary connection logs and gives us visit totals (Section 13). We keep plain daily totals of our own, which identify no one.',
          ...(REPHRASE ? ['Rephrasing is optional, has no AI, and sends only what you choose, each time (Section 22).'] : []),
          'Things leave your device only when you choose: the report form (Section 14), a palette from The Color API (Section 14),'+(WORD_HELP ? " a word look-up (Section 14)," : '')+' the coach demo'+(SUMMARY ? ', and a summary of it if you ask for one' : '')+' (Section 15),'+(VOICE_SALES ? ' the paid AI voice (Section 15),' : '')+(CELLS ? ' a partner-practice cell (Section 22),' : '')+' and the signed note when you agree to these Terms (Section 16).',
          'By default the only things kept on your device between visits are a timestamp after a coach conversation and a note of whether you left the coach page’s word lists open or folded (“yes” or “no”). If you choose “Remember my settings on this device,” your display settings and your agreement are kept too (Section 16).',
        ],
      },
      {
        number: 13,
        heading: 'What our host sees, and visit counts',
        paragraphs: [
          `Nenya is hosted by Netlify. Like any host, Netlify logs connection details for each request, typically your IP address, browser type, the page requested and the time, for security and reliability. Nenya’s own code does not store them. It reads your connection address only to make the one-way daily codes described in Sections 14 and 15 (the coach demo’s daily limit, the guestbook, The Color API button and the word look-up)${DECOYS ? ', and passes it on for a request to a decoy address (below)' : ''}, and it does not store the address. Netlify also tells our code which country your connection appears to be in, worked out from your address; the coach demo uses only that two-letter country code, to check that it is open where you are (Section 15), and does not store or log it. Netlify’s handling is described at netlify.com/privacy.`,
          'We use Netlify’s built-in visit statistics (Web Analytics). They are built from the same server logs: nothing runs in your browser, no cookie is set, nothing is stored on your device. They show totals such as page requests, unique visitors (counted from connection addresses within a day), where visitors came from, and approximate country. We see totals, never a list of visitors, and we cannot link them to anything you enter, because that never reaches us. Netlify keeps these records under its own practices.',
          `We also keep our own plain daily totals: numbers only, with nothing about who produced them. They count how often each part of the site is opened, ${TERMS_FIRST ? '' : 'which breathing rhythm is chosen, '}${TRAY ? 'which lenses are opened and which are added to a report (a total for each lens, never in any order and never with a time), ' : ''}and whether the tour is taken (only after you agree to these terms, and not at all if your browser sends the Global Privacy Control signal); and, in the coach demo, how many messages are sent, answered or refused (with a reason, such as a safety stop, a limit, a connection outside the United States, or a message too short to read), how many conversations start and finish, how many signed transcripts and reports are made or rejected, and how many times someone presses “This was a mistake” under a reply, by the kind of check it was about.${SCREEN_MODEL ? ' When the hate-speech classifier is switched on we also count how many messages it placed in each band (high, mid or low), how often it could not answer in time, and how many times it changed what the word lists alone would have done, with nothing about the messages themselves.' : ''} We never count what you type, draw or choose${DECOYS ? ' (apart from a total of how often a decoy’s fake code was tried)' : ''}, and we do not count use of Emergency Exit. These totals are stored with Netlify and kept while useful, since they identify no one.`,
          ...(DECOYS ? ['A few addresses on this site are decoys that only automated probes look for. A request to one of them is passed, with your IP address, to a separate service that records what kind of probe it was. That service does not keep your IP address: it keeps a code made from it, with a key that is deleted each day, so that one day’s requests can be counted together. Its records are deleted after 30 days, and the fake codes it hands out are remembered, scrambled, for up to 90. If a wrong reviewer code' + (VOICE_SALES ? ', voice code' : '') + ' or owner token is typed, a scrambled form of it is sent to the same service to see whether it is one of its fakes. Our web host logs connections to these addresses as it does for the rest of the site.'] : []),
          'Legal basis (GDPR Art. 6(1)(f)): our legitimate interest in running and securing the site, understanding how much it is used, and keeping the free coach demo available and affordable.',
        ],
      },
      {
        number: 14,
        heading: 'Things you choose to send us',
        paragraphs: [],
        bullets: [
          'The report form (Section 5), the form for a reflection summary, and the contact form: the text of your report or message and an optional comment, kept in our own private storage with our host (not in an email inbox or a form service; only the short notice described below goes through one). Before anything is sent, a screen shows you exactly what would be sent, who reads it, what we may do with it, how long we keep it, and that a deletion code will be shown once; nothing is sent until you press Send there, and Don’t send is just as easy to press. Sending is for people 18 and older: the screen asks you to tick “I am 18 or older”, Send stays off until you do, and our server refuses a send that does not carry that confirmation. We keep no age and nothing else about you from this: only the text, the dates, and a plain daily total of how many sends were refused for lacking it. We do not ask for your name or email; anything identifying that you type becomes part of the submission. If you want a reply, you may include your email address, and we use it only to answer you. Each one is kept for 90 days and then deleted automatically. To refuse an identical repeat, we keep a one-way code of what you sent for as long as we keep it. It cannot be turned back into your words, and it is deleted when the submission is deleted, so deleting one lets you send the same words again if you choose. When you send it you get a deletion code, shown once; with it you can delete what you sent yourself, at once, at nenya.biz/my-transcript. We keep only a scrambled copy of the code, so we cannot show it again. When something is sent, a short notice about it reaches us through our web host’s form service, which emails it to us and also keeps the entry in its own list. It holds only the kind of message and its dates (for a signed transcript, its fingerprint and your choices), never what it says. The emailed copy of each notice is deleted automatically after 30 days. The form service also keeps the entry in its own list, which we delete by hand and not on a set schedule.',
          'The guestbook (nenya.biz/guestbook), only if you sign it: you choose two colors for it (please not your session colors, which are the key to a saved reflection; the page refuses them when it knows them). Our server adds two colors made from the date and time you sign, keeps only the one color in the middle of the four and the day, and drops the rest. It is shown on the guestbook page among everyone else’s, kept for as long as the guestbook exists, and cannot be removed, because nothing ties it to you. To allow one signature per connection a day, the server uses the same one-way daily code as the coach demo, deleted within two days.',
          L('A palette from The Color API (Sight gateway, only if you press “Ask The Color API”): your page sends one color, as a hex code, and the kind of palette you picked, to our server, which asks The Color API (thecolorapi.com, by Josh Beckman) over a secure connection and returns five colors. That service sees our server and the color, nothing else: not your address, not a cookie, not anything you wrote. Its own terms apply to what it receives. We do not store or log the color or the request; we keep only a count under a one-way daily code, deleted within two days, and a plain daily total of uses, so the feature cannot be used without limit. Making a palette on your device, suggesting a color name, and bridging from your current to your wish color send nothing anywhere. A palette you keep goes into your report as your own colors, marked with where it was made.'),
          ...(WORD_HELP
            ? ['A word look-up (“Word help”, only if you press “Look it up online”): your page sends one word, and nothing else, to our server, which asks Datamuse (datamuse.com) for related words and the Free Dictionary API (dictionaryapi.dev) for a meaning, over a secure connection. Those services see our server and the word, nothing else: not your address, not a cookie, not anything else you wrote. Nothing you looked up is kept. We keep only a count under a one-way daily code, deleted within two days, and a plain daily total of look-ups, so the look-up cannot be used without limit. It is English only for now.']
            : ['A word look-up is switched on at our server, though no page of the site offers it yet. If it is called directly, it sends one word, and nothing else, to Datamuse (datamuse.com) and the Free Dictionary API (dictionaryapi.dev), which see our server and the word, nothing else. Nothing that was looked up is kept. We keep only a count under a one-way daily code, deleted within two days, and a plain daily total of look-ups, so it cannot be used without limit.']),
        ],
      },
      {
        number: 15,
        heading: 'The coach demo',
        paragraphs: [
          'The coach demo is an optional early prototype of a conversational coach, at the end of the reflection tools or at nenya.biz/coach. It is the only place on the site where what you type is sent to an AI service. It uses artificial intelligence (AI) and is not a person; a plain explanation is on the About page “What AI Is, and How the Coach Uses It”. It is not therapy, cannot help in a crisis, and is only for people 18 and older (Section 2).',
          'For now, it is open only to connections our host places in the United States or its territories, ' + (PICKER ? 'because Venice AI’s terms say its service is intended for people located there, and we keep the same limit on ' + (GREENPT ? 'every service' : 'both services') + ' while we work out what offering it elsewhere would require' : WORKERS_AI ? 'while we work out what offering it elsewhere would require' : 'because Venice AI’s terms say its service is intended for people located there') + '. Our host works out the country from your IP address; our code receives only the two-letter country code, uses it for this check, sends it back only to your own page so it can tell you what was decided, and neither stores nor logs it. A message from elsewhere is refused before it is read, and we count only that a visit was turned away. The location lookup can be wrong (for example through a VPN), and we cannot change it by hand.',
        ],
        subsections: [
          { heading: 'Where your words go', paragraphs: [
            ...(PICKER ? [
              'Choosing a service. At the start of a conversation you choose which service runs it, ' + SERVICES_OR + '. The screen sets ' + (GREENPT ? 'them' : 'the two') + ' side by side: who receives your words, what protects them on the way, what each service says it does with them, and its limits. Your choice holds for the whole conversation. The page cannot change it, the signed ticket that carries the conversation includes it, and our server refuses a message that arrives under ' + (GREENPT ? 'a different service' : 'the other service') + '. To use ' + (GREENPT ? 'another' : 'the other') + ' one, start a new conversation. If the service you chose fails, or has closed for the day, we do not send your words to ' + (GREENPT ? 'another' : 'the other') + ' service in its place: the page tells you, and you may begin again with ' + (GREENPT ? 'another' : 'the other') + '. A signed transcript names the service that ran the conversation. Everything below applies to the service you chose.',
              'If you choose Venice AI. ' + WHERE_VENICE,
              'If you choose Cloudflare Workers AI. ' + WHERE_WORKERS_AI,
              ...(GREENPT ? ['If you choose GreenPT. ' + WHERE_GREENPT] : []),
            ] : WORKERS_AI ? [WHERE_WORKERS_AI] : [WHERE_VENICE]),
          ] },
          ...(HEALTH_CONSENT ? [{ heading: 'Health information', paragraphs: ['What you type may include information about your health, including your mental health. Before a conversation starts, a separate box asks you to agree that Nenya may send what you type to the service that runs it, to write replies and to check for danger. It is not ticked for you, and agreeing to these Terms does not tick it. The coach cannot run without it. You can stop at any time and withdraw your agreement, which ends and clears the conversation; what has already been sent cannot be called back.'] }] : []),
          { heading: 'Removing identifiers', paragraphs: [
            'Before a message is sent, the page replaces some common identifiers (email addresses, phone numbers, street addresses, some names) with placeholders, and our server does it again. This is not a guarantee, and most names are not caught, so please leave out names, contact details and anything else identifying.',
          ] },
          { heading: 'Your session colors', paragraphs: [
            TERMS_FIRST
              ? L('Two colors label the session. When you agree to these terms, a random pair is made for your visit. If you choose your own colors (in the Sight gateway, or from a melody in the Sound gateway), those become the label instead. The pair is made new on every visit, is never stored, is not an account, and appears on any transcript you download or send.')
              : L('Two colors label the session: a random pair you can change, or your Sight gateway colors if you came from there. They are not an account, we do not store them, and they appear on any transcript you download or send.'),
          ] },
          { heading: 'Bringing parts of a report', paragraphs: [
            'You may choose to bring parts of a sensory report; it is never automatic and never required. The page shows the report in pieces with nothing selected and shows the exact words that would be sent, with identifiers replaced. For a color, those words name its palette and add a short note about it (an image, and a few rough guesses at feelings and needs, written by us).' + (PALETTE_BANDS ? ' The words for a palette may also include a very rough background note about it, written by us: a guess about which need it might sit toward. It may be wrong, it is not a finding about you, and the page shows it with the rest of the exact words before anything is sent.' : '') + ' The words you choose are sent and checked exactly like a message: identifiers replaced, text that looks like instructions to the coach left out, and the crisis check run. If shared text is flagged, the page shows the safety notice and resources and the coach responds with care; this does not end the conversation. We do not store what you share; it is part of a signed transcript if you ask for one. Nenya’s palettes are starting points, not a scientific or medical instrument, and no color has a fixed meaning.' + (BREATHING ? ' If you tick them, choices you made for the breathing tool, such as your pace or colours, are sent with the words you share and checked the same way.' : ''),
          ] },
          { heading: 'Safety checks and stops', paragraphs: [
            'Every message is checked for signs of crisis. If a message clearly suggests that you or someone else may be in danger, says that you have seriously harmed someone (for example by violence, abuse, sexual harm or trafficking), describes violence in graphic detail, or says you are attracted to children, it is not sent to the AI, the conversation ends, and the page shows emergency numbers and support lines; when the message says you have harmed someone, it also shows how to find a lawyer and a short, factual note on what reporting involves. When the message describes an emergency for someone near you, the notice also says to call 911 or your local emergency number, names Poison Help (US) for anything swallowed, and says to stay with the person if that is safe; we wrote that notice, and no clinician has reviewed it. A message caught by these English checks never leaves your device (messages in other languages are described below): the page catches it before anything is sent, so we never receive it, and we have nothing to keep or to report to anyone. It reaches us only if you choose to send it: if you ask for a signed transcript, it passes through our server to be signed and is not stored; if you send us a report that a notice was wrong and choose to include your message, we receive it with your report (Section 14). If a message is less clear, it is sent with an instruction to respond with care, and the page shows the same resources. ' + (SCREEN_MODEL ? 'These checks are phrase matching, with a small hate-speech classifier as a second signal (described below): they can miss things and can flag harmless words.' : 'These checks are simple phrase matching: they can miss things and can flag harmless words.') + ' If you think a notice was wrong, you can report it; a report is sent only if you press Send, and includes your message only if you choose.' + (SUMMARY ? ' If any message in the conversation was flagged by these checks, no summary is written: the page shows a short sentence of ours and the same pointers to people.' : '') + '',
            'Messages in other languages. These checks read English only. If a message does not look like English, the page says so and holds it until you choose to send it anyway. If you do, the message is not caught on your device: it passes through our server to the AI service you chose, which first reads it once, on its own, only to answer a single word: whether the message suggests that you or someone else may be in danger or may hurt themselves. If it does, the conversation ends and the page shows the same emergency numbers and support lines as for an English message. If that check cannot be completed, the message is not sent on to the coach, you are told so, and no turn is used. The check is done by an AI model, not a person, in addition to the AI service reading your message to reply; it can miss things and can flag harmless words, and its result is not kept. After it, the coach replies in your language, and the coach has been tested only in English.',
            ...(SCREEN_MODEL ? ['A small hate-speech classifier also reads each message you write in a conversation, one at a time, as a second signal. It is the model cardiffnlp/twitter-roberta-base-hate-latest, made by the Cardiff NLP group and shared under the Creative Commons Attribution 4.0 licence; we shrank it to a smaller format and did not retrain it. It runs on our own server, in memory, and sends your message to nobody else (your message already passes through our server on its way to ' + (WORKERS_AI || PICKER ? 'the AI service' : 'Venice AI') + '). It gives back only a band, high, mid or low, never a score and never your words, and we keep neither; we count only how many messages fell in each band (Section 13). It can change only the tone of the coach’s reply: the coach may state its own position, or offer a short learning card. It never ends a conversation, never stops a message from being sent, and reports no one. If it is slow or fails, it is skipped. It reads English only, misses most hate that is not a slur, is uneven across groups, and can be wrong about a quote, a joke or a reclaimed word. The “How the checks work” page explains how it was measured and where it falls short.'] : []),
            ...(SELECT ? ['A second small model, running on our own server, reads each message you send to the coach (except one the safety check has already stopped) to compare its meaning with short descriptions of the site’s teaching topics. It does not decide anything about your message or the reply: for now it only adds one to a daily count of how often its guess agrees with the simple phrase matching, so we can judge whether it would help. It does not keep your message, and the only thing it produces is the name of a topic.'] : []),
            ...(HARM_CHECK ? ['In a conversation on Cloudflare, a second model (Cloudflare’s Clef) also reads what you have written in the conversation, with names and numbers removed as for the reply, to notice signs that someone may be controlling, frightening or hurting you or another person. When it does, the coach holds back some suggestions. It can miss things and can be wrong. Its answer is not stored; only a daily count is kept.'] : []),
          ] },
          ...(DRAFTED || STRETCH_CARDS ? [{ heading: 'Extra requests to the AI', paragraphs: [
            ...(DRAFTED ? ['“Draft one sentence for me”: if you press it, what you typed is sent to the AI service for your conversation, with names and numbers removed as for a message, and one sentence written by an AI comes back into the message box for you to change or throw away. It is not sent as your message unless you send it. It uses one of your exchanges.'] : []),
            ...(STRETCH_CARDS ? ['In a Stretch conversation, the same AI model may read your latest message a second time, with names and numbers removed, to see whether it matches a common thinking pattern that one of Nenya’s cards describes. This only decides whether to offer a card. We keep a daily count, not your words.'] : []),
          ] }] : []),
          { heading: 'Other checks', paragraphs: [
            'A message that tries to give the coach instructions or change how it works (such as asking it to ignore its rules or reveal its setup) is not sent, and you can reword it. A message too short or unclear to read (a single word, a slip of the keys) is not sent and does not use a turn; your text stays in the box. That check never applies to a message that mentions distress or danger. These checks are simple and can be wrong. Under some replies a “This was a mistake” link lets you tell us a check was wrong; pressing it adds one to a daily total (Section 13) and sends nothing about your message.',
          ] },
          ...(AGE_CHECK ? [{ heading: 'Adult check', paragraphs: [
            'Before the conversation opens, you show that you are an adult, 18 or older, through k-ID (k-id.com), a company that checks ages. This applies only to the conversational coach. The breathing tool, the writing helper and the rest of Nenya need no check. When you press “Start the adult check”, your browser loads k-ID’s code and talks to k-ID directly. k-ID asks for your email, sends you a link, and on its page you choose a way to show your age: a selfie (an age estimate from your face), a photo ID, or an age key (a digital proof of age). Your email and what you show go to k-ID, not to us, and k-ID handles them under its own privacy policy (https://k-id.com/privacy-policy), which we do not control. k-ID learns that the check was for Nenya’s coach. On the live site, k-ID’s code also runs Google reCAPTCHA, a check that tells people from automated traffic; it receives your IP address and signals from your browser and may set its own cookie, under Google’s terms.',
            'When k-ID has a result, your browser sends our server a one-time token. Our server sends it to k-ID with our secret key and learns whether you are an adult. k-ID’s record of your checked age comes back with the answer, and it may include your birth date. We use it to decide yes or no and keep none of it: not the token, your email, your photo, your ID, your birth date or your age. If the answer is yes, our server sets one cookie in your browser (Section 16), and the coach accepts your messages while it lasts. A message without it is refused before it is read. If k-ID cannot confirm that you are an adult, the coach stays closed to you.',
            'A check like this is not a guarantee: someone can use another person’s phone or ID, and a mistake by k-ID or by us can let a person in or keep an adult out. A pass does not make the coach safe or suitable for you, and the rest of these Terms still apply.',
          ] }] : []),
          ...(COACH_REVIEW ? [{ heading: 'Invited reviewers', paragraphs: [
            'Nenya may give a person a reviewer code so they can try the coach and score its replies. A code raises that person’s daily number of messages. It does not turn off any safety check, and it does not replace the adult check: a reviewer passes it like anyone else. The code is kept on the reviewer’s own device until they remove it. A reviewer’s scores and comments are sent only with a signed transcript they choose to send, under the same choices and keeping time as any transcript, and are deleted with it. They are stored with the code’s label (a name Nenya chose for the code, not the code itself), so Nenya knows who sent them. The email that tells Nenya a transcript arrived says only that a review came with it. A copy of reviews that Nenya downloads to study them is deleted by hand. Reviewers are asked to use invented situations and not to add details about real people. A review is feedback. It is not an endorsement, a clinical review or a study.',
            ...(REVIEWER_APPLY ? [
              'A person can ask for a reviewer code on the page “Ask for a Reviewer Code.” The request holds the name they would like to be called, their email address, what they do and want to look at, and the version and date of the reviewer agreement they accepted. It is kept in our private storage and read only by the owner of Nenya, who approves or declines it on the admin page. The site sends no message about it. A request is deleted when the owner decides it, and in any case 30 days after it arrived. If it is approved, the name, the email address and the agreement record are kept with the code, which is stored only as a one-way fingerprint, until the code is ended and the owner deletes them. A code made this way lasts 30 days unless the owner says otherwise, and the owner can end it at any time. Nothing else about the person is kept: not the address they connected from.',
            ] : []),
          ] }] : []),
          { heading: 'Check for automated traffic', paragraphs: [
            'Before your first message in a conversation, the page runs Cloudflare Turnstile, a check that tells people from automated traffic. Usually you will not see it; sometimes it asks you to tick a box. To do this, Cloudflare receives your IP address and signals from your browser and connection, which Cloudflare lists as the “TLS fingerprint”, the User-Agent header and the site’s key and address, under its own Turnstile privacy policy (https://www.cloudflare.com/turnstile-privacy-policy/), which we do not control. Our server receives only a single-use token, sends it to Cloudflare with our key (not your address and nothing of what you write), and learns only whether the check passed. We do not store the result and do not log it. For now the result is not enforced: if the check fails or cannot load (some blockers stop it), you can still try sending. If we start enforcing it, we will say so here first. Later messages in the same conversation need no check. Cloudflare may process this data outside your country.',
          ] },
          { heading: 'Words the site writes, not the AI', paragraphs: [
            'These are safety precautions, and this is the full list. The page writes the opening greeting (or, if you brought parts of a report, an opening built from what you shared), the closing message, and the safety notice with its resources; none of these is sent to the AI. Our server adds short sentences to a reply in some situations: a pointer to a crisis line when a message suggests distress, self-harm, hurting yourself on purpose, abuse, a risk of hurting someone, or worry about someone else; and a brief “Thank you for telling me.” after critical feedback about the coach, the site, Nonviolent Communication or the use of AI. When the coach’s reply is about contempt for a group or a wish to harm one, our server may put a plain sentence of its own in front of it, or take out sentences that repeated that contempt or wish back to you. When a message may signal distress, it may take out sentences of the reply that told you to calm down or not to worry, spoke as if the AI could be with you, or asked about painful thoughts; if nothing else is left, a short sentence of the site’s own stands in. It may take an apology out of a reply to a message hostile toward the coach. When a reply claims something about how Nenya runs or about your data that the AI cannot know, or speaks as if the AI had a human life or were not an AI, our server asks the AI once to answer again and, if needed, replaces the reply with a short fixed sentence. When you ask about Nenya itself (who runs it, which model it uses, where your messages go), the reply is a pre-written answer from our server, checked against these terms and the About pages; it is not sent to the AI, counts as one exchange, and has a card linking to the pages that explain more. At the end of a conversation in which you were critical, the page invites you to send the conversation to us with a note, if you want to; nothing is sent unless you choose. At the end of a conversation our server adds one sentence of its own about the transcript you can download, chosen from a short list in our public source code, after the short summary' + (SUMMARY ? ' (or after a summary you ask for)' : '') + '. Depending on the model, the site may write the sentences of the summary itself, from feeling and need words the AI chose from the Feelings and Needs Inventory of the Center for Nonviolent Communication. The summary is the AI’s reading of what you wrote, not a record. When a message of yours names four or more needs, our server adds one plain sentence after the reply recommending that you choose one to three to focus on, because that helps you see what is really pressing for you. The same sentence ends a summary in which more than three needs came up.',
            'Other changes our server may make to a reply. It may ask the AI once more for a new reply when a draft repeats an earlier one, words a thought as a feeling, or fails one of the checks described here. It may then take out sentences that repeat a name, or another capitalized word, that you wrote; ask a question or invite a reply on the last exchange; before a summary, reflect your words back or say what the talk will do for you; repeat a learning card you have been shown; tell you what to do about a medicine; promise that the coach will be there or will remember you, or set it against the people in your life; or name your feelings or needs for you, check words you already gave, or repeat words you picked. One plain question may take their place. It may also rewrite a sentence about the coach being there for you, add a sentence saying that it will not remember or cannot diagnose, correct or remove a web address the site does not itself use, and shorten a reply that is too long. Where too little would be left, a short sentence of the site’s own stands in.',
            'Short learning cards. When a message contains language that treats people as less than human (including slurs and coded words), insults, blame of another person, harsh judgment of yourself, a call to harm or remove a group, or a denial or approval of mass violence, or when it is abuse aimed at the coach, the coach may offer, under its reply, a short educational card written by Nenya, not by the AI, at most two in a conversation. It is only an invitation: you can read it, read another, or carry on. Nothing is blocked, ended, punished or reported because of it. The card paraphrases published research and names its sources. Whether to offer one is decided by simple phrase matching against a private list, run by our server on your latest message. It misses things and it can match ordinary sentences, it is not a safety system, and it does not protect anyone. We do not store which words matched or which cards you opened. The cards are in our public source code; the list is kept private because it contains harmful words and some of its sources restrict sharing. A signed transcript records an offer our server made, marked as written by the site, and the card’s title.',
            'All of these are fixed texts in our public source code, not AI output; the phrase checks behind them can be wrong in both directions.',
          ] },
          { heading: 'Transcripts', paragraphs: [
            'After your first exchange, and when a conversation finishes, you can download a transcript. If you ask for a signed copy, your page sends the conversation to our server once more, which confirms it matches what the server produced and adds a dated signature. The signature also covers whether the conversation reached its end, how many exchanges it holds, a fingerprint of the coach version that wrote the replies (the site’s version, the model and the instructions)' + (PICKER ? ', the service you chose to run the conversation' : '') + ', and, if you agreed to these Terms in this visit, the note of that agreement; none of this identifies you. A signed copy includes the site’s own words you were shown, marks each pre-written answer, replaced reply, and sentence the site added or took out (for a removal, how many sentences, not what they said), and adds a short note for each message the safety check flagged saying which words matched or which step applied, so it shows what you saw and why.' + (SUMMARY ? ' If you asked for a summary, a signed copy includes it, marked as the AI’s reading and not a record; our server includes it only if it can prove it wrote that text for that conversation. A signed copy without a summary is unchanged.' : '') + ' Our server records a site edit only if it can prove it made it. We do not record whether you opened or clicked anything the page offered. If the safety check stopped your last message, a signed copy includes that message so a mistaken stop can be shown exactly; the server runs the check again and signs only if it does stop it, and does not keep or log the message. We do not store the conversation unless you send it to us (below); the signed file stays with you. For 30 days we keep a short code (a hash) for each signed transcript, which cannot be turned back into your words, to recognize duplicate reports and confirm we issued it, plus a plain daily total. If you choose to send a signed transcript to us, you first see exactly what will be sent, may add a note, and choose what we may do with it (use it to test and improve the coach, never to train a model; quote short parts in public, never with your name; show it on our public “witnessed conversations” page) and how long we keep it (30 days, 90 days, one year, or until you ask us to delete it). Our server checks the signature, refuses an unsigned or altered transcript, and keeps it in our own private storage until the time you chose; a person at Nenya reads it there. You can narrow what you allowed, or delete it, at any time with your signed file at nenya.biz/my-transcript. To spot the same conversation sent twice, we also keep short codes made from your messages with a secret key; they cannot be turned back into your words and are deleted with the transcript. A short notice with the transcript’s fingerprint and your choices, never the conversation, also reaches us through our web host’s form service (Section 14). If you allow public showing, a copy with names and details removed, read and edited by a person before anything is shown, may appear on that page for the time you choose, and you can take it down at any time. We cannot recall copies that others have already made of anything shown in public, and names may be missed. A conversation in which the safety check stopped a message is never shown. Sending a signed transcript is also for people 18 and older, and the choices screen asks you to confirm this before it lets you send. If you send the same signed transcript again with the same choices, we refuse it and change nothing; sending it with different choices is treated as an update, and an update can only remove permissions, never add them. Anyone can check a signed transcript at nenya.biz/verify, on their own device, with nothing uploaded.',
          ] },
          { heading: 'Limits', paragraphs: [
            'Each reply costs real money, so there are limits. When a conversation ends without a safety notice, the page saves the current time in your browser’s local storage, and only the time, so the free demo rests for 6 hours before opening again on that device. It is not an identifier, it is never sent to us, and “Forget me” or clearing this site’s data removes it; it is not meant to stop someone determined. There are also two daily limits on our server. ' + (VOICE_SALES ? 'The paid AI voice has its own daily limit, apart from these. ' : '') + (PICKER ? 'Each AI service handles a set number of messages each day for all visitors together, counted as one running number for that service, with nothing about who sent them.' : 'For all visitors together, the demo handles a set number of messages each day, counted as a single running number with nothing about who sent them.') + (SUMMARY ? (PICKER ? ' A request for a summary counts as one message in that service’s daily total. A request stopped by a limit is not passed to ' : ' A request for a summary counts as one message in that daily total. A request stopped by a limit is not passed to ') + (WORKERS_AI || PICKER ? 'the AI service' : 'Venice AI') + ' and is not kept.' : '') + ' For each connection, up to 10 messages a day (two full conversations); a new conversation is refused once they are used, and a conversation already under way is never cut off. A message stopped by a limit reaches our server, is not passed ' + (WORKERS_AI || PICKER ? 'on to the AI service' : 'to Venice AI') + ', and is not kept. Shared networks count together.',
            'To count the per-connection limit, our server reads your IP address when you send a message, mixes it (for IPv6, its network part) with the date and a secret key into a one-way code, and keeps one number under that code: how many messages the connection sent today. A conversation’s messages count against the connection that started it, so the code also travels inside the signed ticket your page holds during the conversation. Nobody without the key can turn the code back into your address, it changes every day, and it is deleted within two days. Nothing else is stored with it. If our store cannot be reached, the limit is skipped rather than blocking you. “Forget me” cannot reset it, because it is not on your device.',
          ] },
          ...(VOICE_SALES ? [
            { heading: 'The AI voice', paragraphs: [
              VOICE_TIERS
                ? 'If you choose the AI voice, the words of each reply read aloud, and of the coach’s greeting and closing lines, are sent through our server to the service running your conversation, which turns them into sound. With a code, the name of the voice you chose goes with them. Before words are sent for one of Venice AI’s Premium voices, our server adds marks that ask for a soft voice and pauses between paragraphs; the marks are not counted as characters. A reply can repeat what you told the coach. We do not store the words or the sound; the sound stays in your open page until you close it. Venice AI’s Premium voices are made with a speech model from xAI that Venice AI offers, so the words may reach xAI. Cloudflare’s voices are Aura models from Deepgram, offered through Workers AI. Venice AI says neither of its two speech models stores prompt data. Cloudflare says it does not train on what it processes and does not keep it once the request is done; the exceptions it lists are for storage features we do not use for the voice. We cannot check any of this ourselves. Playing a voice’s sample loads a recording from our site and sends nothing to an AI service. GreenPT has no voice, so a GreenPT conversation uses your device’s voice.'
                : 'If you choose the AI voice, the words of each reply read aloud, and of the coach’s greeting and closing lines, are sent through our server to the service running your conversation, which turns them into sound. A reply can repeat what you told the coach. We do not store the words or the sound; the sound stays in your open page until you close it. Venice AI says its speech model stores no prompt data. Cloudflare says it does not train on what it processes and does not keep it once the request is done; the exceptions it lists are for storage features we do not use for the voice. We cannot check this ourselves. GreenPT has no voice, so a GreenPT conversation uses your device’s voice.',
            ] },
            { heading: 'Buying the voice', paragraphs: [
              'What Link and Stripe collect. You pay on a page run by Stripe, which opens in a new tab, not on nenya.biz. Link collects your name, email, billing address and payment details, under its own terms and privacy policy (https://link.com/privacy). Your invoice also holds your voice code, so the code is stored there beside those details. Link and Stripe may process them outside your country.' + (VOICE_TIERS ? ' We tell Stripe which pack you chose, Basic or Premium, and it is kept with your purchase.' : ''),
              'What we can see. As the business whose product you bought, we can see your purchase in our Stripe account, including your name, email, billing address and code. We use this for support, refunds and our tax and business records. We do not add it to any mailing list, sell it, or connect it to anything you typed to the coach.',
              'What we keep ourselves. For each code, a number: the characters left, filed under a one-way fingerprint of the code. No name, email or words. Because we can see your code in your purchase, we could work out its balance; we do that only to help you with a problem or a refund. We also keep daily totals of characters spoken, checkouts started and codes that were never sold, which identify no one. Netlify, our host, logs connection details for these requests as for any other (Section 13).',
              'Your code on your device. The coach holds it' + (VOICE_TIERS ? ', with the voice and speed you chose,' : '') + ' only while the page is open' + (VOICE_TIERS ? ', until you start a new conversation' : '') + '. The page you return to after paying keeps a payment reference in its address, so a reload can show the code again for up to an hour while it is unused.',
              'How long. The number is kept, also after it reaches zero; nothing removes it today. Link and Stripe keep purchase records as their terms and tax law require.',
              'Legal basis (GDPR). Art. 6(1)(b), to provide what you bought; 6(1)(c), tax records; 6(1)(a), your choice to have a reply read aloud.',
              'Your rights. For purchase details, ask Link, or write to info@nenya.biz. We cannot delete records that tax law requires us to keep.',
            ] },
          ] : []),
          { heading: 'No link to another chat', paragraphs: [
            'The coach demo does not link to another chat service and does not offer a way to continue elsewhere. An earlier version of this site linked to an early prototype character on Venice AI’s platform, with a referral code; both the link and the code have been removed, and that character is retired. Nenya does not run or review any chat on Venice AI’s platform, and none of the checks described above run there.',
          ] },
          { heading: 'Legal basis', paragraphs: [
            'GDPR Art. 6(1)(a): your consent, given when you start the demo after reading the notice on its first screen.',
          ] },
        ],
      },
      {
        number: 16,
        heading: 'What stays on your device',
        paragraphs: [
          AGE_CHECK
            ? 'Nenya sets no tracking cookies and uses no fingerprinting. There are two exceptions, both on the coach demo (Section 15). First, Cloudflare’s check for automated traffic, not ours, reads signals from your browser and connection before your first message, and may store data for its own check inside its frame; we receive none of it. Second, after you pass the adult check, our server sets one small cookie named nenya_age. It says only that the check was passed, holds no name, email or birth date, is sent only to our coach, cannot be read by the page’s own scripts, and expires after 30 days; clearing it means doing the check again. While you do the check, k-ID and Google may set their own cookies, which we neither read nor control. If you find a cookie from this domain that isn’t explained here, tell us.'
            : 'Nenya sets no cookies and uses no fingerprinting. The one exception is the coach demo’s check for automated traffic (Section 15): Cloudflare’s check, not ours, reads signals from your browser and connection before your first message, and may store data for its own check inside its frame; we receive none of it. If you find a cookie from this domain that isn’t explained here, tell us.',
          ...(TERMS_FIRST ? ['If you decline, nothing about you is counted or kept by us, and nothing is sent. Our web host still keeps its ordinary connection logs (Section 13), as it does for any visit.'] : []),
        ],
        bullets: [
          'Always, for your visit only: when you agree to these Terms, your browser asks our server to sign a short note: the date of these Terms, the time, and the version of the site. It contains no address and nothing about you, and our server does not keep it. Your browser holds it in session storage, which is erased when you close the tab. It is sent to us again only inside a transcript you download or a conversation you choose to send, so the file shows which Terms you had agreed to and when.',
          'By default, between visits: a timestamp after a coach conversation (Section 15), and a note of whether you left the coach page’s word lists open or folded (“yes” or “no”).',
          ...(COACH_REVIEW ? ['Only if you are an invited reviewer and enter a reviewer code on the coach page: the code, kept in your browser’s storage until you remove it or use “Forget me” or Emergency Exit. It is sent to our server with your coach messages so your daily allowance applies, and is never shown back to you.'] : []),
          'Only if you turn on “Remember my settings on this device” (in the settings menu, or the box on the terms screen): your theme, text size, animation and breathing choices, the date of the terms you agreed to (so you are not asked each visit; if the terms change, you are asked again), and the signed note of your agreement.',
        ],
        after: [
          L(`These are kept in your browser’s storage, never sent to us, and we cannot read them. Turning the switch off erases what it saved. “Forget me” (in the settings menu and at the bottom of every page) erases what Nenya saved on your device, apart from the short codes the open tab keeps of what it sent (up to 20, never the text, used to catch an identical repeat), which go when the tab closes. Emergency Exit erases all of it before it leaves the page, then leaves a one-word flag in that tab so that Back does not return you to the page; the flag goes when the tab closes. Neither can reset the coach’s server-side daily limit. We never save what you write, draw or answer, your session colors, or anything derived from them, with one exception you choose yourself: “Save and return later” keeps ${TRAY ? 'the gateways you added to your report, and a note of which others you opened,' : 'your finished gateways'}, together with your body-map placements and your interface colors, on this device, encrypted with a key made from your session ID and a passcode you pick; it can be opened for 24 hours at most. Neither the ID nor the passcode is stored, and nothing is sent to us. It is erased the next time the site loads after those 24 hours, when you open it again, when you delete it, and by Forget me and Emergency Exit. A simple passcode stops a glance, not someone with time and this device; on a shared device, choose a longer one. Someone who opens the browser’s own storage tools can see that something locked is saved, but not what it says. Anyone who can use your device could see the saved items in its browser tools, so on a shared or watched device, leave the switch off and use Forget me or Emergency Exit when you finish.`),
        ],
      },
      {
        number: 17,
        heading: 'What the site never does',
        paragraphs: [],
        bullets: [
          'It does not require or offer visitor accounts, create profiles, or set persistent identifiers. The session ID used by “Save and return later” is your two colors (or two random ones), shown to you, never stored with the save, and never sent to us. The only codes that stand for your connection are the one-way daily codes (Sections 14 and 15), which change daily and are deleted within two days; visit statistics count unique visitors by address within a day, with nothing saved on your device; the signed note of your agreement is not an identifier, is not linked to your connection, and is not stored by us.',
          `It does not send what you enter in the reflection tools to any server, except what you choose to send through ${CELLS ? 'the form, The Color API, the coach demo, or a partner-practice cell (Section 22)' : 'the form, The Color API, or the coach demo'}.`,
          'It does not sell, share or monetize data.',
        ],
      },
      {
        number: 18,
        heading: 'Links to other sites',
        paragraphs: [
          'Nenya loads no images, fonts, scripts or other content from other sites, with one exception: before your first coach message, the coach demo loads Cloudflare’s check for automated traffic from challenges.cloudflare.com (Section 15). Everything else is served from nenya.biz. Donation links go to Fractured Atlas’s own pages, where donations are processed under its privacy policy; we never receive your payment details. The Emergency Exit button takes you to the Google home page (www.google.com), an ordinary page whose address does not mention Nenya; because it leaves from our site, Google can see that you came from nenya.biz, though not which page you were on, and its own policy applies. Once you follow a link to another site (such as GitHub), that site’s policy applies.',
        ],
      },
      {
        number: 19,
        heading: 'Your rights, children, retention and transfers',
        paragraphs: [],
        subsections: [
          { heading: 'Children', paragraphs: [
            'Nenya does not knowingly collect personal information from anyone, including children. The form is not for anyone under 13, or the minimum age in your country, and the coach demo is not for anyone under 18 (Section 2).',
          ] },
          { heading: 'Your rights', paragraphs: [
            'Apart from Netlify’s connection logs and visit statistics (Section 13), there is, for almost all visitors, nothing on file to access, correct or delete. If you sent us something through a form, you can delete it yourself with its deletion code (for a signed transcript, with your signed file at nenya.biz/my-transcript), or ask what we hold, ask us to correct or delete it, or object to how it is used; if you are in the EU/EEA or UK, you can also complain to your data protection authority. Email info@nenya.biz. You can object to the visit statistics by emailing us; because they are counted at the host and tied to no account, we can switch them off for everyone but cannot remove one person. The coach’s daily codes and transcript codes cannot be traced back to you, so we cannot find yours on request; they are deleted automatically.',
          ] },
          { heading: 'Retention', paragraphs: [
            'Reports, reflection summaries and contact messages are deleted 90 days after they arrive; you can delete yours sooner with its deletion code, or email us. Messages sent before November 15, 2026 went through Netlify Forms; we are deleting those older than 90 days and will delete any other one on request. A signed transcript you send is kept for the time you chose, then deleted; the short codes we keep to spot the same conversation sent twice are deleted with it. The emailed copy of each short notice that reaches us through our web host’s form service is deleted automatically after 30 days; the form service’s own list of entries is kept until we delete it by hand. The daily codes (the coach demo’s, the guestbook’s, The Color API button’s and the word look-up’s) are deleted within two days, transcript codes within 30 days. Legal basis for submissions (GDPR Art. 6(1)(a)): your consent, given by submitting.',
          ] },
          { heading: 'International transfers', paragraphs: [
            'Netlify may process the connection data, visit statistics, daily totals and codes in the United States. For data from the EU, UK or Switzerland, Netlify states that it relies on the EU-U.S. Data Privacy Framework (with its UK and Swiss extensions) and the European Commission’s Standard Contractual Clauses (netlify.com/privacy).',
          ] },
        ],
      },
      {
        number: 20,
        heading: 'Check it yourself',
        paragraphs: [
          'Nenya’s code is public under the AGPL-3.0 at github.com/Nenya-App/nenya-public, so you can see for yourself how it handles data.',
        ],
      },
      {
        number: 21,
        heading: 'Contact',
        paragraphs: [
          'Questions about anything here: info@nenya.biz.',
        ],
      },
      ...(CELLS
        ? [
            {
              number: 22,
              heading: 'Partner-practice cells (preview)',
              paragraphs: [
                'A partner-practice cell is a place for two people to write to each other. It is a preview that can change or stop. It is not therapy or for emergencies (Section 4).',
              ],
              bullets: [
                'Starting and joining. Anyone can make a cell and give its code of 16 letters and digits to one other person. There are two seats, each taken once. Both people compare two colors; if they differ, close the cell.',
                'What our server holds. Your browser encrypts each message before sending, with keys made in the two browsers from the code, which we never receive. We hold a mailbox name made from the code, each person’s public key, the encrypted messages (each with a number and a check value), and the time the cell opened, a one-way code of a random key your browser makes for your seat (so that no one else can act for you, including agreeing to share), plus, while a request to share is open (below), a note of who asked and who agreed. We cannot read the messages.',
                'How long. A cell is deleted when either person closes it (leaving the page tries to close it). It stops working 3 hours after it opens. An hourly job then removes any that remain, so one can stay stored for about an hour longer, or longer if that job fails. Each person can send up to 300 messages of up to 1,000 characters.',
                'Who sees what. The other person sees every word and can copy it. Either person can ask to share the whole conversation with us. It is shared only if the other person agrees; saying no sends nothing. What is shared holds both people’s words and times. We keep it in our storage with our host, without the mailbox name, for a person at Nenya to read; we cannot confirm it matches what was written. It is deleted 90 days after it is filed, and you can email us to have it deleted sooner (Section 21). To leave without anyone’s agreement, close the cell; you can email us your own copy of what you saw.',
                REPHRASE
                  ? 'Checks. No coach or AI is used in a cell. Before you send a message or anything from rephrasing, your device checks the words you typed and tells only you if it finds words that may be about someone being in danger or being hurt; you can still send it. The other person’s device checks what it receives and pauses the cell for both of you only for danger to a person. This is simple phrase matching on the device: it can miss things, and nothing about it is sent to us.'
                  : 'Checks. No coach or AI is used in a cell. A simple check on each device scans the other person’s messages for danger; if it finds some, it shows help lines and pauses the cell for both. It can miss things.',
                'Records. A cell has no account, name or email. We do not write messages or codes to our logs. We keep two plain totals: cells opened and reports kept. Host logs (Section 13) still apply.',
                'Not covered. Anything a person copies, photographs or shares from a cell.',
                ...(REPHRASE ? [
                  'Rephrasing. An optional activity with no AI in it. One of you types a phrase and marks the words (what you saw or heard, a story about it, a feeling, a need, a request); the other, if they say yes, marks what they heard. Each of you chooses, every time, what is sent. You can say “Not now” without a reason, stop at any time, and close the cell.',
                  'What rephrasing keeps. Nothing from a round. Our server sees only that an encrypted message of one of a few fixed sizes was left, and when. Your phrase, marks and rewrite are held in your browser’s memory only, and are cleared when a round is done or stopped, and when you leave. A round is never part of what can be shared with us; sharing the conversation holds only ordinary messages.',
                  'Leaving the page. If your page is only hidden, the other person is told you may have stepped away and the cell stays open; after two minutes they are asked whether to keep waiting or close it. If your page is closed, the cell is closed for both. Rephrasing does not tell anyone who is right, and is not a way to settle a situation in which one of you is afraid of the other.',
                ] : []),
              ],
            },
          ]
        : []),
    ],
  },
];
