// Pre-written answers about Nenya and about the coach: the single source for the coach's cards, the About pages and the tutorials. Written 2026-11-08;
// the wording is the owner's to edit. Only answers with status 'ready' may be used live (liveAnswers); 'owner' and 'pending' wait for a decision or a feature.
// STEP 1 and 2 of docs/about-nenya-questions-scope.md: the content and the detector. The coach function uses them (aboutAnswerFor, aboutAnswerWithin in netlify/functions/coach.mts; COACH_ABOUT_ANSWERS=off turns them off).
//
// One source for several uses, so the words are written once:
//   short     what a small card under a coach reply would say (the coach does not improvise these; see docs/about-nenya-questions-scope.md)
//   full      the same answer at length, for a document or an About page, in plain language
//   links     where the person can read more (About section ids, as in AboutMenu.tsx)
//   asked     the ways people might ask (for the detector's tests later)
//   tutorial  where the answer would slot into a coach tutorial, and the wider "whole ecosystem" tutorials, later
//   checks    every checkable fact, tied to the file that says it (tests/answers-draft.test.mts reads each file and fails if the words are gone)
//   status    'ready' (checked against its sources, wording is the owner's), 'owner' (a fact or a choice only the owner can settle: see ownerNote),
//             'pending' (describes something not yet live: do not use until it is)
// Voice: Part N speaks for the project ("we"); Part C is the coach's own voice ("I"). Both are the owner's to change.
// Nothing here may claim more than the Terms (src/lib/legalDocument.ts) and the About pages say, or promise anything will be remembered,
// passed on, or kept. Where the About pages and the Terms disagree, the Terms are followed and the disagreement is listed in DISCREPANCIES.

import { VOICE_NOTE } from './paidVoiceNote.ts';
/** The coach asks for a k-ID adult check (VITE_AGE_CHECK=on; docs/age-check.md): the one cookie Nenya sets is then described here as the Terms (Section 16) describe it. */
const AGE_CHECK = import.meta.env?.VITE_AGE_CHECK === 'on';
export type Part = 'nenya' | 'coach';
export type Status = 'ready' | 'owner' | 'pending';

export interface Check { claim: string; file: string; has: string }
export interface Link { label: string; page?: string; href?: string }
export interface Answer {
  id: string;
  part: Part;
  title: string;
  asked: string[];
  short: string;
  full: string[];
  links: Link[];
  tutorial: string;
  checks: Check[];
  status: Status;
  ownerNote?: string;
  /**
   * The same answer when the coach runs on Cloudflare Workers AI (COACH_PROVIDER=workers-ai; docs/hosted-model-swap-scope.md). Only what differs is
   * given; the coach picks the version for the provider actually in use, so an answer never names the wrong service. Its checks point at the Terms.
   */
  workersAi?: { short?: string; full?: string[]; checks: Check[] };
  /** The same answer when the coach runs on GreenPT (owner, 2026-12-16). Only what differs from the default is given. */
  greenpt?: { short?: string; full?: string[]; checks: Check[] };
}

const TERMS = 'src/lib/legalDocument.ts';
const about = (name: string) => `src/app/components/about/${name}.tsx`;
const COACH = 'netlify/functions/coach.mts';
const WAI_TERMS = 'docs/legal/archive/terms-and-privacy-until-2026-11-16-b.md'; // the Cloudflare-era Terms (live earlier on 2026-11-16, then returned to Venice the same day); a switch to Workers AI needs the Terms to say so again
// The Venice versions of the answers are the live ones (the coach returned to Venice on 2026-11-16, same day as the Cloudflare revision); the Workers AI versions are kept for a later switch.
const VENICE_TERMS = TERMS; // the live Terms name Venice again
const PROVIDER = 'src/lib/coachProvider.ts';
const REPO = 'https://github.com/Nenya-App/nenya-public';

export const ANSWERS: Answer[] = [
  // ───────────────────────────────── Part N: about Nenya ─────────────────────────────────
  {
    id: 'n-what', part: 'nenya', title: 'What Nenya is',
    asked: ['what is Nenya', 'what is this site', 'what does this do', 'what is this for'],
    short: 'Nenya is an interactive space for personal reflection: a place to pause, breathe, and look at your own thoughts, feelings and needs through structured, sensory activities. It is best understood as interactive art, a mirror for your own thoughts rather than a source of answers.',
    full: [
      'Nenya is an interactive digital environment designed as a tool for personal reflection and sensory exploration. You can pause and breathe, choose colors and sounds, pick up any of the six lenses in any order, and, if you choose, try a short conversation with the coach.',
      'It is best understood as a form of interactive art. It is a mirror for your own thoughts, not a source of answers, and it is not a medical device, a therapy service, or a substitute for professional care.',
    ],
    links: [{ label: 'Terms of Use & Privacy Policy', page: 'terms' }, { label: 'The Six Lenses', page: 'six-gateways' }, { label: 'About the Breathing Tool', page: 'breathing-tool' }],
    tutorial: 'Start here: what Nenya is and is not (first lesson of any Nenya tutorial).',
    checks: [
      { claim: 'a tool for personal reflection and sensory exploration; interactive art; a mirror, not a source of answers', file: TERMS, has: 'It is a mirror for your own thoughts, not a source of answers' },
      { claim: 'not a medical device, therapy service or substitute for professional care', file: TERMS, has: 'Nenya is not a medical device, a therapeutic service, or a substitute for professional care' },
    ],
    status: 'ready',
  },
  {
    id: 'n-name', part: 'nenya', title: 'What the name means',
    asked: ['what does Nenya mean', 'why is it called Nenya', 'how do you say Nenya', 'is Nenya from Lord of the Rings'],
    short: 'Nenya is the name of Galadriel\'s ring in Tolkien\'s Middle-earth, one of the Three Rings of the Elves, which Sauron never held. Its power was a quiet one: it could not command anyone, and it slowed the wearing-away of time so that a place could stay as it was. We borrow the name with respect. Nenya, the tool, is meant to sit alongside you and not to rule.',
    full: [
      'In Tolkien\'s Middle-earth, Nenya is one of the Three Rings of the Elves, worn by Galadriel in Lothlórien. It is called the Ring of Adamant, and sometimes the Ring of Water. Celebrimbor made the Three, and Sauron never held them. They were made in his shadow, and what they kept could not outlast the age they belonged to.',
      'The Name & Philosophy page asks whether what you make works on the person using it, or alongside them, and gives its reasons from research on being watched, with our own position labelled. Some tools are built to bring people back and keep them sharing; the page calls those tools that master. Nenya is meant to sit alongside.',
      'The ring names (Nenya, Vilya, Narya) are Tolkien\'s. We use them as this project\'s shorthand, as inspiration, with no claim of any connection to his estate.',
    ],
    links: [{ label: 'Our Name & Philosophy', page: 'name-philosophy' }],
    tutorial: 'Start here, or a short "why this name" card in the welcome tutorial.',
    checks: [
      { claim: 'Nenya is called the Ring of Adamant, and sometimes the Ring of Water', file: about('NamePhilosophy'), has: 'and sometimes the Ring of Water' },
      { claim: 'Sauron never held the Three, which were made in his shadow', file: about('NamePhilosophy'), has: 'Sauron never held them' },
      { claim: 'the tool is meant to sit alongside, and the names are used as shorthand with no claim of a connection to the estate', file: about('NamePhilosophy'), has: 'Nenya is meant to sit alongside' },
      { claim: 'the page asks whether what you make works on people or alongside them, and cites research on being watched', file: about('NamePhilosophy'), has: 'work <strong' },
    ],
    status: 'ready',
    ownerNote: "Decided 2026-11-08: keep the last paragraph (the ring names are used as shorthand; no claim of connection to Tolkien's estate). Revised 2026-11-22 to match the rewritten Name & Philosophy page: Sauron 'never held' the Three (made in his shadow), not 'never touched', and the tool is 'meant to sit alongside', not a claim that it never takes anything.",
  },
  {
    id: 'n-tolkien-resources', part: 'nenya', title: 'Where to learn more about Tolkien',
    asked: ['where can I learn more about Tolkien', 'what should I read about Middle-earth', 'good books about Tolkien', 'are there podcasts about Tolkien', 'where can I find out more about Tolkien and his world'],
    short: 'The Reading Tolkien page lists where to learn more: Tolkien\'s own books, books and journals by scholars, societies and forums, and podcasts, all made by people. Start with your library, a local bookstore or a friend\'s shelf, and ask your library about audiobooks read by human narrators. We would rather send you to work written and voiced by people than to an AI summary or an AI chat about Middle-earth. Nenya\'s coach is an AI and is not a source on Tolkien.',
    full: [
      'The Reading Tolkien page points to Tolkien\'s own books first, then scholarly books and biography, journals and articles, societies, forums and reference sites, and podcasts. Everything on it was written, edited or spoken by people.',
      'You do not need to buy anything new. Ask at a library, which can often borrow a book from another library and lends audiobooks for free with a library card, through Libby or hoopla. A local bookstore can usually order a title it does not have on the shelf, and a friend may have a copy to lend.',
      'We would rather send you to books, articles, forums and podcasts made by people than to an AI summary, an AI narrator or an AI chat about Middle-earth. Nenya\'s coach is an AI and is not a source on Tolkien, so it sends you to the page instead of answering from its own knowledge.',
      'Nenya is an independent project, and a listing on that page does not mean the author or site has anything to do with it. Where the name Nenya comes from is on the Our Name & Philosophy page.',
    ],
    links: [{ label: 'Reading Tolkien', page: 'reading-tolkien' }, { label: 'Our Name & Philosophy', page: 'name-philosophy' }],
    tutorial: 'A short "read more" card after the welcome tutorial\'s name card.',
    checks: [
      { claim: 'the page lists Tolkien\'s own books, scholarly books, journals, societies and forums, and podcasts', file: about('ReadingTolkien'), has: 'heading="Podcasts"' },
      { claim: 'the page starts with the library, a bookstore and a friend, and names Libby and hoopla for audiobooks', file: about('ReadingTolkien'), has: 'Many libraries lend audiobooks for free with a library card, through Libby or hoopla.' },
      { claim: 'a bookstore can usually order a title it does not have', file: about('ReadingTolkien'), has: 'Independent shops can usually order a title they do not have on the shelf' },
      { claim: 'we would rather send people to work made by people than to an AI summary, narrator or chat', file: about('ReadingTolkien'), has: 'We would rather send you there than to an AI summary, an AI narrator or a chat with an AI about Middle-earth.' },
      { claim: 'the coach is an AI and is not a source on Tolkien', file: about('ReadingTolkien'), has: 'coach is an AI and is not a source on Tolkien' },
      { claim: 'a listing does not mean the author or site has anything to do with Nenya', file: about('ReadingTolkien'), has: 'it does not mean the author or site has anything to do with Nenya' },
    ],
    status: 'ready',
  },
  {
    id: 'n-who', part: 'nenya', title: 'Who runs Nenya, and how it is structured',
    asked: ['who runs this', 'who made Nenya', 'is this a company', 'is this a nonprofit', 'who is behind this', 'who owns Nenya'],
    short: 'Nenya is an independent artistic and technology project. Its creator, Estëlle Streiff, runs it as a sole proprietor and sets its creative direction. Its fiscal sponsor is Fractured Atlas, a 501(c)(3) nonprofit arts service organization, so donations can be tax-deductible. Fractured Atlas has some oversight of how donated money is spent.',
    full: [
      'Nenya is operated by Estëlle Streiff as a sole proprietor, and is fiscally sponsored by Fractured Atlas, a 501(c)(3) nonprofit arts service organization. It is an independent artistic and technology project. It is not a startup or a platform company.',
      'The project accepts no equity investors, grants no board seats or approval rights to funders, and does not accept federal government funding. Its creative direction is set by its creator.',
      'Fiscal sponsorship lets a creative project receive donations that can be tax-deductible without forming its own nonprofit. Fractured Atlas processes the donations and has some oversight of how the money is spent: it reviews fundraising requests and grant applications. It does not own the project\'s work. We believe this does not cost Nenya its independence, but that is our belief, and the oversight is real. Donations are tax-deductible to the extent permitted by law.',
    ],
    links: [{ label: 'Our Structure', page: 'structure' }, { label: 'About the Designer', page: 'about-founder' }],
    tutorial: 'Trust lesson: who is behind this, and what funders cannot do.',
    checks: [
      { claim: 'operated by Estëlle Streiff as a sole proprietor and fiscally sponsored by Fractured Atlas, Inc. (the Terms, the page and this answer all say "501(c)(3) nonprofit"; the owner chose that wording on 2026-11-22, which settled discrepancy d10)', file: TERMS, has: 'a project operated by Estëlle Streiff as a sole proprietor and fiscally sponsored by Fractured Atlas, Inc.' },
      { claim: 'a 501(c)(3) nonprofit arts service organization', file: about('Structure'), has: 'a 501(c)(3) nonprofit arts service organization' },
      { claim: 'the sponsor has some oversight of how donated money is spent, and reviews fundraising requests and grant applications', file: about('Structure'), has: 'has some oversight of how donated money is spent' },
      { claim: 'it reviews fundraising requests and does not own the work; the independence is a belief', file: about('Structure'), has: 'We believe this does not cost the project its independence.' },
      { claim: 'no equity investors, no board seats or approval rights, no federal funding', file: about('Structure'), has: 'does not accept federal government funding' },
      { claim: 'the creative direction is set by its creator', file: about('Structure'), has: 'creative direction is set by its creator' },
      { claim: 'not a startup or a platform company', file: about('Structure'), has: 'It is not a startup or a platform company' },
    ],
    status: 'ready',
    ownerNote: 'Revised 2026-11-22 to match the rewritten Our Structure page (About thesis, chapter 6): "public charity" is gone because the IRS classification was not confirmed (the pages say nonprofit arts service organization; the Terms now say 501(c)(3) nonprofit, which settled discrepancy d10 on 2026-11-22); the sponsor\'s oversight of how donated money is spent, and its review of fundraising requests and grant applications, are stated; "keeps its creative and directional independence" became the page\'s creative direction set by the creator, with independence as a belief; "not a commercial product" is gone.',
  },
  {
    id: 'n-founder', part: 'nenya', title: 'Who is behind it',
    asked: ['who designed Nenya', 'who is Estelle', 'who is the founder', 'who is the designer'],
    short: 'Nenya is built by Estëlle Streiff, a Minnesota-based designer, educator, and artist. The designer\'s page exists as a matter of transparency: Nenya is not an anonymous product.',
    full: [
      'Nenya is built by Estëlle Streiff, a Minnesota-based designer, educator, and artist. The page about the designer exists mainly as a matter of transparency, because Nenya is not an anonymous product, though the intention has always been for the work to stand on its own.',
      'The designer\'s page describes the background and the thinking behind the project, including the study of leadership and compassion and the interest in how technology can give more than it takes.',
    ],
    links: [{ label: 'About the Designer', page: 'about-founder' }],
    tutorial: 'Trust lesson (with n-who).',
    checks: [
      { claim: 'built by Estëlle Streiff, a Minnesota-based designer, educator, and artist', file: about('AboutTheFounder'), has: 'Minnesota-based designer, educator, and artist' },
      { claim: 'the page exists as a matter of transparency; Nenya is not anonymous', file: about('AboutTheFounder'), has: 'Nenya isn\'t an anonymous product' },
    ],
    status: 'ready',
  },
  {
    id: 'n-contact', part: 'nenya', title: 'How to reach us',
    asked: ['how do I contact you', 'can I talk to a person', 'what is your email address', 'how do I email you', 'can I partner with you'],
    short: 'You can reach us at info@nenya.biz, and we aim to respond within 2-3 business days. There is also an optional form on the site for a report or message. I can\'t pass anything on from this conversation, so please write to that address or use the form.',
    full: [
      'The general address is info@nenya.biz, for questions, partnership inquiries, platform support, questions about the project\'s vision, and anything in the Terms or Privacy Policy. A person at Nenya reads it, and we aim to respond within 2-3 business days. Like any email, your message is also handled by our email provider.',
      'There is also an optional form on the site for sending a bug report, feedback, a message, or a signed coach transcript. Using it is entirely your choice, and it does not ask for your name or email. If you want a reply, include your email address in the message and we will use it only to answer you.',
      'The coach cannot pass a message on, remember it, or reach us from inside a conversation, so anything you want us to see has to be sent through the form or the address above. If something is urgent and about safety, please use the crisis resources shown in the app or your local emergency number, not email.',
    ],
    links: [{ label: 'Contact Us', page: 'contact-us' }, { label: 'Terms, Section 21: Contact', page: 'terms' }],
    tutorial: 'Where to go next, at the end of any tutorial.',
    checks: [
      { claim: 'info@nenya.biz is the contact address in the Terms', file: TERMS, has: 'Questions about anything here: info@nenya.biz' },
      { claim: 'the Contact page gives a 2-3 business day aim and urges in-app emergency resources for urgent safety matters', file: about('ContactUs'), has: 'We aim to respond to all inquiries within 2-3 business days' },
      { claim: 'a person at Nenya reads the address, and the email provider also handles the message', file: about('ContactUs'), has: 'Your message is also handled by our email provider.' },
      { claim: 'the form needs no name or email and a reply address is used only to answer', file: TERMS, has: 'we use it only to answer you' },
    ],
    status: 'ready',
    ownerNote: 'Decided 2026-11-08: list info@nenya.biz only (it also receives the form\'s notifications) and keep the 2-3 business day aim. DONE 2026-11-09: the Contact page now lists info@nenya.biz only.',
  },
  {
    id: 'n-free', part: 'nenya', title: 'Is it free, and who pays for it',
    asked: ['is this free', 'how much does it cost', 'who pays for this', 'how do you make money', 'is there a paid version'],
    short: 'Yes, Nenya is provided free, with no advertising. The plan is for the core breathing and reflection tools to stay free. Donations go through our fiscal sponsor, Fractured Atlas, which charges an administrative fee.' + VOICE_NOTE,
    full: [
      'Nenya is provided free of charge, with no advertising. The plan is for the core breathing and reflection tools to stay free indefinitely.' + VOICE_NOTE,
      'Donations go through Fractured Atlas, our fiscal sponsor, and are tax-deductible to the extent permitted by law. Fractured Atlas charges sponsored projects an administrative fee on donations. What is left after the fee is meant for keeping the core tools free and the site running, including servers and the ongoing work on the reflection and coaching tools. Nenya does not publish separate accounts; Fractured Atlas publishes its own Form 990 and audit.',
      'Each coach reply costs real money to produce, which is why the free demo is limited to five exchanges, rests after a conversation, and has daily limits. There is no referral link on the site.',
    ],
    links: [{ label: 'Support Us', page: 'support-us' }, { label: 'Our Structure', page: 'structure' }],
    tutorial: 'Trust lesson: how it is paid for, and why the demo has limits.',
    checks: [
      { claim: 'provided free of charge', file: TERMS, has: 'Nenya is a free space' },
      { claim: 'donations are tax-deductible to the extent permitted by law, via Fractured Atlas', file: about('SupportUs'), has: 'tax-deductible to the extent permitted by law' },
      { claim: 'Fractured Atlas charges an administrative fee; what is left is meant for the free tools and the site', file: about('SupportUs'), has: 'What is left after the fee is meant for keeping the core tools free and the site running' },
      { claim: 'Nenya publishes no separate accounts; Fractured Atlas publishes its own Form 990 and audit', file: about('SupportUs'), has: 'Nenya does not publish separate accounts.' },
      { claim: 'each reply costs real money', file: TERMS, has: 'Each reply costs real money, so there are limits' },
    ],
    status: 'ready',
    ownerNote: 'Revised 2026-11-22 to match Support Us and Our Structure (About thesis, chapter 6): the administrative fee Fractured Atlas charges is stated, what is left is "meant for" the free tools and the site (not a promise of what it does), Nenya publishes no separate accounts, and subscriptions are only being explored, with a promise to say so first. Earlier: Decided 2026-11-08: say "is provided free", that the plan is for the core breathing and reflection tools to stay free, and that subscriptions for additional features are being explored. DONE 2026-11-09: Our Structure, Support Us, Partner Practice and the public page now say the same. 2026-11-24: owner removed the subscriptions-being-explored statements (Our Structure twice, this answer short and long, the public page and the facts page); the free-today, no-advertising and core-stays-free statements stay.',
  },
  {
    id: 'n-privacy', part: 'nenya', title: 'Is this private? (the short version)',
    asked: ['is this private', 'is my data safe', 'is my information private', 'do you sell data', 'do you track me'],
    short: 'What you enter in the reflection tools stays in your browser and is gone when you close the tab, unless you choose "Save and return later", which keeps a locked copy on your device. We have no accounts, no advertising, no tracking cookies, and we do not sell or share data. The optional coach is different: your messages, and any parts of a report you choose to bring to it, pass through our server to an outside AI service.',
    full: [
      'Nenya does not require an account for any part of it. It has no advertising and no tracking cookies, and it does not follow you around the internet. What you enter in the reflection tools (colors, melodies, drawings, body-map placements, written reflections) stays in your browser and is not sent to us, apart from a few optional steps described below. It is gone when you close the tab, unless you choose "Save and return later", which keeps a sealed copy in your browser that you can open for up to 24 hours.',
      'Some things do exist outside your device, and we want to be plain about them. Our web host, Netlify, keeps ordinary connection logs and produces anonymous visit statistics. Nenya keeps plain daily totals of its own, with no information about who produced them. We do not try to measure whether you grow. The optional coach demo uses a one-way daily code, derived from your connection, to apply a daily limit; it changes every day and is deleted within two days. And if you choose to send a report or message, what you send reaches us.',
      'Nenya does not sell, share, or monetize data. The Terms of Use and Privacy Policy are the full and binding description; this answer is a summary of them.',
    ],
    links: [{ label: 'Our Privacy Promise', page: 'privacy-promise' }, { label: 'Terms of Use & Privacy Policy', page: 'terms' }],
    tutorial: 'Privacy lesson 1: what stays on your device, and what does not.',
    checks: [
      { claim: 'no account, no advertising, no tracking cookies; reflection input stays in the browser', file: TERMS, has: 'No accounts, no advertising, no tracking cookies' },
      { claim: 'the host keeps connection logs and anonymous visit statistics', file: TERMS, has: 'We see totals, never a list of visitors' },
      { claim: 'it does not sell, share, or monetize data', file: TERMS, has: 'It does not sell, share or monetize data' },
      { claim: 'the Privacy Promise: the one exception is "Save and return later", a sealed copy openable for up to 24 hours', file: about('PrivacyPromise'), has: 'The one exception is' },
      { claim: 'the Privacy Promise: we do not try to measure whether you grow', file: about('PrivacyPromise'), has: 'We do not try to measure whether you grow.' },
      { claim: 'the daily code is one-way, changes daily, deleted within two days', file: TERMS, has: 'it changes every day, and it is deleted within two days' },
    ],
    status: 'ready',
  },
  {
    id: 'n-privacy-coach', part: 'nenya', title: 'What happens to what I type to the coach',
    asked: ['do you store my messages', 'who sees what I tell the coach', 'where does my conversation go', 'is the coach private', 'do you keep my chats', 'do you keep what I say', 'do you save this conversation'],
    short: 'Your messages go through our server to Venice AI, which writes the replies. We do not store your messages or the replies, and we do not write them to our logs; they exist in your browser tab and are gone when you close it, unless you choose to send a transcript to us (see the answer about signed transcripts). Venice AI handles what it receives under its own policy, which we do not control.',
    full: [
      'The coach demo is the one place on the site where what you type is sent to an AI service. Your messages are sent through our server, hosted by Netlify, to Venice AI, which writes the replies. A conversation is limited to five exchanges, and each message to 500 characters.',
      'We do not store your messages or the replies, and we do not write them to our logs. They exist in your browser tab and disappear when you close it. The one exception is a transcript you choose to send us, which we keep for the time you chose. Netlify, like any host, keeps ordinary connection logs.',
      'Venice AI handles what it receives under its own terms and privacy policy, which we do not control. Venice and Netlify may process data outside your country. Before your message is sent, the page replaces some common identifiers (such as email addresses, phone numbers, street addresses, and some names) with placeholders, and our server does it again. This is not a guarantee, and most names will not be caught, so please keep names, contact details, and other identifying information out of what you write.',
      'If you choose to bring parts of a reflection report to the coach, those words go the same way as a message and through the same checks; the answer about sharing a report explains it.',
      'We say "Nenya does not keep the conversation" and not "nothing is kept anywhere", because the services that run the model have their own policies and logs. If you download a transcript, the file stays with you.',
    ],
    links: [{ label: 'Terms, Section 15: The coach demo', page: 'terms' }, { label: 'Our Privacy Promise', page: 'privacy-promise' }, { label: 'PII Scrubbing Tutorial', page: 'pii-scrubbing' }],
    tutorial: 'Privacy lesson 2 (coach tutorial): what happens to your words, step by step. The existing PII Scrubbing Tutorial is the model for the format.',
    checks: [
      { claim: 'messages go through our server (Netlify) to Venice AI; five exchanges; 500 characters', file: VENICE_TERMS, has: 'A conversation has at most five exchanges, and a message at most 500 characters' },
      { claim: 'we do not store messages or replies and do not write them to logs', file: TERMS, has: 'We do not store your messages or the replies and do not write them to our logs' },
      { claim: 'Venice handles what it receives under its own terms; may process outside your country', file: VENICE_TERMS, has: 'Venice AI handles what it receives under its own terms (https://venice.ai/legal/tos)' },
      { claim: 'identifiers are replaced before sending, not a guarantee, most names not caught', file: TERMS, has: 'most names are not caught' },
      { claim: 'the code limits the model, 500 characters', file: COACH, has: 'const MAX_USER_CHARS = 500' },
    ],
    status: 'ready',
    workersAi: {
      short: 'Your messages go through our server to Cloudflare\'s Workers AI service, which runs the model that writes the replies. We do not store your messages or the replies, and we do not write them to our logs; they exist in your browser tab and are gone when you close it. Cloudflare says it does not keep them once a reply is made and does not train AI on them.',
      full: [
        'The coach demo is the one place on the site where what you type is sent to an AI service. Your messages are sent through our server, hosted by Netlify, to Cloudflare\'s Workers AI service, which runs the model that writes the replies. A conversation is limited to five exchanges, and each message to 500 characters.',
        'We do not store your messages or the replies, and we do not write them to our logs. They exist in your browser tab and disappear when you close it. The one exception is a transcript you choose to send us, which we keep for the time you chose. Netlify, like any host, keeps ordinary connection logs.',
        'Cloudflare handles what it receives under its own terms and privacy policy, which we do not control. It says it does not use what Workers AI processes to train AI models and does not keep a request\'s text once the reply is made; it keeps records such as the time and the model used. Cloudflare and Netlify may process data outside your country. Before your message is sent, the page replaces some common identifiers (such as email addresses, phone numbers, street addresses, and some names) with placeholders, and our server does it again. This is not a guarantee, and most names will not be caught, so please keep names, contact details, and other identifying information out of what you write.',
        'If you choose to bring parts of a reflection report to the coach, those words go the same way as a message and through the same checks; the answer about sharing a report explains it.',
        'We say "Nenya does not keep the conversation" and not "nothing is kept anywhere", because the services that run the model have their own policies and logs. If you download a transcript, the file stays with you.',
      ],
      checks: [
        { claim: 'messages go through our server to Workers AI', file: WAI_TERMS, has: 'Your messages go through our server (hosted by Netlify) to Cloudflare\'s Workers AI service, which runs the model that writes the replies' },
        { claim: 'Cloudflare does not train on it and does not keep it after the request', file: WAI_TERMS, has: 'Cloudflare says it does not use what Workers AI processes to train AI models, and does not keep a request\'s text or reply once the request is done' },
        { claim: 'may process data outside your country', file: WAI_TERMS, has: 'Cloudflare and Netlify may process data outside your country' },
        { claim: 'we do not store messages or replies', file: TERMS, has: 'We do not store your messages or the replies and do not write them to our logs' },
      ],
    },
    greenpt: {
      short: 'Your messages go through our server to GreenPT, which runs the model that writes the replies. We do not store your messages or the replies, and we do not write them to our logs; they exist in your browser tab and are gone when you close it. GreenPT says it does not train AI on them and keeps requests only in memory.',
      full: [
        'The coach demo is the one place on the site where what you type is sent to an AI service. Your messages are sent through our server, hosted by Netlify, to GreenPT, which runs the model that writes the replies. A conversation is limited to five exchanges, and each message to 500 characters.',
        'We do not store your messages or the replies, and we do not write them to our logs. They exist in your browser tab and disappear when you close it. The one exception is a transcript you choose to send us, which we keep for the time you chose. Netlify, like any host, keeps ordinary connection logs.',
        'GreenPT handles what it receives under its own terms and privacy policy, which we do not control. It says it does not use what you send through its API to train AI models and keeps requests only in memory, with error logs and usage records that hold no message text; it does not say how long backups are kept. We use its European endpoint, and we cannot check any of this ourselves. GreenPT and Netlify may process data outside your country. Before your message is sent, the page replaces some common identifiers (such as email addresses, phone numbers, street addresses, and some names) with placeholders, and our server does it again. This is not a guarantee, and most names will not be caught, so please keep names, contact details, and other identifying information out of what you write.',
        'If you choose to bring parts of a reflection report to the coach, those words go the same way as a message and through the same checks; the answer about sharing a report explains it.',
        'We say "Nenya does not keep the conversation" and not "nothing is kept anywhere", because the services that run the model have their own policies and logs. If you download a transcript, the file stays with you.',
      ],
      checks: [
        { claim: 'messages go through our server to GreenPT', file: TERMS, has: 'Your messages go through our server (hosted by Netlify) to GreenPT, which runs the model that writes the replies' },
        { claim: 'GreenPT says it does not train on it and keeps requests only in memory', file: TERMS, has: 'GreenPT says it never uses what you send through its API to train AI models, and that it keeps API requests only in memory' },
        { claim: 'may process data outside your country', file: TERMS, has: 'GreenPT and Netlify may process data outside your country' },
        { claim: 'we do not store messages or replies', file: TERMS, has: 'We do not store your messages or the replies and do not write them to our logs' },
      ],
    },
  },
  {
    id: 'n-report-share', part: 'nenya', title: 'Can the coach see my report? Sharing part of a report',
    asked: ['can the coach see my report', 'does the coach see what I did in the reflection', 'will you read my report', 'can I share my report with you', 'can you see my colors'],
    short: 'Not unless you choose. A report stays in your browser. If you want, you can bring parts of it to the coach: you pick the pieces, nothing is chosen for you, and you see the exact words that would go. They travel like a message, through our server to an outside AI service, with the same safety checks. You never need a report to use the coach.',
    full: [
      'A reflection report is made on your device and stays there. Nothing from it reaches the coach unless you choose to bring parts of it, and you do not need to have made a report, or to share anything from one, to use the coach.',
      'If you choose to, the page lists your report in pieces with nothing selected, and shows you exactly the words that would be sent, with identifiers replaced as in a message. For a color, the words name the palette it comes from and add a short note about that palette: an image, and a few rough guesses at feelings and needs. They are starting points, not a measurement: no color has a fixed meaning, and Nenya is not a scientific or medical instrument.',
      'What you share goes through our server to Venice AI along with your messages, in the same way and through the same checks: identifiers are replaced, text that looks like instructions to the coach is left out, and the crisis check runs. If the shared text is flagged, you see the safety notice and the coach responds with care; the conversation continues. We do not store what you share. It appears in a signed transcript if you ask for one.',
      'You can share nothing and talk about something else at any time.',
    ],
    links: [{ label: 'Terms, Section 15: The coach demo', page: 'terms' }, { label: 'Our Privacy Promise', page: 'privacy-promise' }],
    tutorial: 'Privacy lesson 3: staying in control (what you can choose to share).',
    checks: [
      { claim: 'bringing parts of a report to the coach is optional and never automatic; no report is needed to use the coach', file: TERMS, has: 'it is never automatic and never required' },
      { claim: 'the shared words go through our server to Venice AI, through the same checks as a message', file: VENICE_TERMS, has: 'The words you choose are sent and checked exactly like a message' },
      { claim: 'a flag in the shared text shows the notice and does not end the conversation', file: TERMS, has: 'this does not end the conversation' },
      { claim: 'what is shared is not stored, and appears in a signed transcript on request', file: TERMS, has: 'We do not store what you share' },
      { claim: 'palettes are starting points, not a scientific or medical instrument', file: TERMS, has: 'not a scientific or medical instrument' },
    ],
    status: 'ready',
    workersAi: {
      full: [
        'A reflection report is made on your device and stays there. Nothing from it reaches the coach unless you choose to bring parts of it, and you do not need to have made a report, or to share anything from one, to use the coach.',
        'If you choose to, the page lists your report in pieces with nothing selected, and shows you exactly the words that would be sent, with identifiers replaced as in a message. For a color, the words name the palette it comes from and add a short note about that palette: an image, and a few rough guesses at feelings and needs. They are starting points, not a measurement: no color has a fixed meaning, and Nenya is not a scientific or medical instrument.',
        'What you share goes through our server to Cloudflare\'s Workers AI service along with your messages, in the same way and through the same checks: identifiers are replaced, text that looks like instructions to the coach is left out, and the crisis check runs. If the shared text is flagged, you see the safety notice and the coach responds with care; the conversation continues. We do not store what you share. It appears in a signed transcript if you ask for one.',
        'You can share nothing and talk about something else at any time.',
      ],
      checks: [
        { claim: 'the shared words go the same way as a message, to Workers AI', file: WAI_TERMS, has: 'to Cloudflare\'s Workers AI service, which runs the model that writes the replies' },
        { claim: 'what is shared is not stored', file: TERMS, has: 'We do not store what you share' },
      ],
    },
    greenpt: {
      full: [
        'A reflection report is made on your device and stays there. Nothing from it reaches the coach unless you choose to bring parts of it, and you do not need to have made a report, or to share anything from one, to use the coach.',
        'If you choose to, the page lists your report in pieces with nothing selected, and shows you exactly the words that would be sent, with identifiers replaced as in a message. For a color, the words name the palette it comes from and add a short note about that palette: an image, and a few rough guesses at feelings and needs. They are starting points, not a measurement: no color has a fixed meaning, and Nenya is not a scientific or medical instrument.',
        'What you share goes through our server to GreenPT along with your messages, in the same way and through the same checks: identifiers are replaced, text that looks like instructions to the coach is left out, and the crisis check runs. If the shared text is flagged, you see the safety notice and the coach responds with care; the conversation continues. We do not store what you share. It appears in a signed transcript if you ask for one.',
        'You can share nothing and talk about something else at any time.',
      ],
      checks: [
        { claim: 'the shared words go the same way as a message, to GreenPT', file: TERMS, has: 'to GreenPT, which runs the model that writes the replies' },
        { claim: 'what is shared is not stored', file: TERMS, has: 'We do not store what you share' },
      ],
    },
    ownerNote: 'Written 2026-11-09 with the report-to-coach module (docs/report-to-coach-scope.md). Ready: the picker is on the coach start page.',
  },
  {
    id: 'c-cards', part: 'coach', title: 'Why did the coach offer me a short read? The learning cards',
    asked: ['why did it offer me something to read', 'what is that short read under the reply', 'who wrote the card', 'are the cards written by the AI', 'why did you offer me a card'],
    short: 'Sometimes, after a message with hateful or abusive language, or with blame or harsh judgment, Nenya offers a short read under the coach\'s reply. We wrote it, not the AI, and it is only an invitation: you can read it, read another, or carry on. Nothing is blocked or reported. The cards paraphrase published research and name their sources.',
    full: [
      'Under a reply, you may see an offer of a short educational card. It is written by Nenya and drawn from named research and writing about how language is used to make people seem less than human, about blame and harsh judgment, and about ways back toward understanding. The AI did not write it, and the page says so.',
      'It is only an invitation. You can read it, read another, go back to the conversation, or stop. Nothing is blocked, ended, punished or reported because of it.',
      'Whether to offer one is decided by simple phrase matching against a private list, run by our server on your latest message. It misses things and can match ordinary sentences, it is not a safety system, and it does not protect anyone. We do not store which words matched or which cards you opened. We keep plain daily counts only, with nothing that identifies anyone. The list is private because it contains harmful words and some of its sources restrict sharing.',
      'The private list is built partly from HurtLex, a lexicon of offensive words by Bassignana, Basile and Patti, used under its CC BY-NC-SA 4.0 licence with credit (see ATTRIBUTIONS.md). We use its conservative level only, take out ordinary words unless a nearby cue is present, and add our own context rules. The list is kept private and is not distributed. The authors have not endorsed Nenya.',
      'The cards are in our public source code. A signed transcript records an offer our server made, marked as written by the site.',
    ],
    links: [{ label: 'Terms, Section 15: The coach demo', page: 'terms' }],
    tutorial: 'Coach lesson: who wrote what.',
    checks: [
      { claim: 'a card is an invitation, written by Nenya and not the AI; nothing is blocked, ended, punished or reported', file: TERMS, has: 'Nothing is blocked, ended, punished or reported because of it' },
      { claim: 'the offer is decided by simple phrase matching on a private list, which misses things and can match ordinary sentences, and is not a safety system', file: TERMS, has: 'it is not a safety system, and it does not protect anyone' },
      { claim: 'we do not store which words matched or which cards were opened', file: TERMS, has: 'We do not store which words matched or which cards you opened' },
      { claim: 'the private list is built partly from HurtLex, credited with its licence, and is not distributed', file: 'ATTRIBUTIONS.md', has: 'HurtLex' },
      { claim: 'a signed transcript records an offer the server made', file: TERMS, has: 'A signed transcript records an offer our server made' },
      { claim: 'blame words aimed at another person, or harsh words about yourself, can bring a card; nothing is stopped', file: about('HowChecksWork'), has: 'Blame words aimed at another person, or harsh words about yourself, can bring a short learning card. Nothing is stopped.' },
      { claim: 'none of the checks keeps your message, a score or a profile; plain daily counts only, with nothing that identifies anyone', file: about('HowChecksWork'), has: 'We keep plain daily counts only, with nothing that identifies anyone.' },
    ],
    status: 'ready',
    ownerNote: 'Written 2026-11-10 with the learning cards. 2026-11-22: the Terms now describe the cards (Section 15, "Words the site writes, not the AI") and these checks read the Terms. Owner approved it going live on 2026-11-22.',
  },
  {
    id: 'n-palette', part: 'nenya', title: 'Are my colors sent anywhere? Palettes and color names',
    asked: ['are my colors sent anywhere', 'does the color api see my colors', 'where do the color names come from', 'how are colors named', 'is the palette maker private'],
    short: 'Your colors stay on your device. Suggesting a name and making a palette or a bridge happen in your browser and send nothing. One optional button, "Ask The Color API," sends a single color, as a hex code, through our server to that outside service to make a palette; nothing else is sent, and we store nothing.',
    full: [
      'The colors you choose, and the names you give them, stay in your browser. When you ask for a name suggestion, the names come from a list of 5,000 color names that ships with this site (color-name-list, MIT license) and is loaded only when you ask. Making a palette "on my device," or a bridge from your current color to your wish color, is calculated in your browser and sends nothing anywhere.',
      'There is one exception, and it is your choice each time. If you press "Ask The Color API" in the Sight lens, your page sends one color, as a hex code, and the kind of palette you picked, to our server, which asks The Color API (thecolorapi.com, by Josh Beckman) over a secure connection for a palette and returns five colors. That service sees our server and the color, and nothing else: not your address, a cookie, or anything you wrote. It is separate from Nenya and its own terms apply. We do not store or log the color or the request. If the service is unavailable, the page makes the same kind of palette on your device and says so.',
      'If you keep a palette it goes into your report as colors of your own, marked with where it was made. If you later bring that part of your report to the coach, it is shared like the rest of what you choose.',
    ],
    links: [{ label: 'Terms, Section 14', page: 'terms' }, { label: 'Our Privacy Promise', page: 'privacy-promise' }],
    tutorial: 'Privacy lesson 3: staying in control (what leaves your device, and what does not).',
    checks: [
      { claim: 'making a palette on the device, suggesting a color name, and the bridge send nothing anywhere', file: TERMS, has: 'Making a palette on your device, suggesting a color name, and bridging from your current to your wish color send nothing anywhere' },
      { claim: 'the optional palette sends one hex color and the kind of palette through our server to The Color API', file: TERMS, has: 'your page sends one color, as a hex code, and the kind of palette you picked, to our server' },
      { claim: 'the service sees our server and the color, and nothing else; its own terms apply', file: TERMS, has: 'its own terms apply to what it receives' },
      { claim: 'we do not store or log the color or the request', file: TERMS, has: 'We do not store or log the color or the request' },
    ],
    status: 'ready',
    ownerNote: 'Written 2026-11-09 with the color tools (docs/color-tools-scope.md). Ready once the palette function is switched on (PALETTE_ENABLED); the answer says what happens when the service is unavailable.',
  },
  {
    id: 'n-device', part: 'nenya', title: 'What Nenya keeps on my device, and how to erase it',
    asked: ['do you use cookies', 'what is saved on my device', 'how do I delete my data', 'what does forget me do', 'what is emergency exit'],
    short: (AGE_CHECK ? 'Nenya sets no tracking cookies. Its one cookie comes only after you pass the coach\'s adult check: a small note, nenya_age, that says the check was passed, holds no name or email, goes only to the coach and lasts 30 days. ' : 'Nenya sets no cookies. ') + 'By default it keeps only two small things on your device between visits: a timestamp, saved after a coach conversation ends so the free demo can rest, and a note of whether you left the coach page\'s word lists open or folded. If you turn on "Remember my settings on this device" it also keeps your display choices. "Forget me" erases what Nenya saved on your device, and Emergency Exit erases all of it and leaves the page.',
    full: [
      (AGE_CHECK ? 'Nenya sets no tracking cookies. The coach\'s adult check (Terms, Section 15) leaves one small cookie, nenya_age, after you pass it. It says only that the check was passed, holds no name, email or birth date, is sent only to the coach, cannot be read by the page\'s own scripts and expires after 30 days. k-ID and Google may set their own cookies while you do the check, and we neither read nor control them. ' : 'Nenya sets no cookies. ') + 'A few kinds of things can be saved in your browser\'s local storage. They stay on your device and are never sent to us. The one thing that is not ours is the check for automated traffic before your first coach message: Cloudflare\'s check may store data for itself inside its own frame, and we receive none of it.',
      'Two are saved by default. One is a timestamp, saved automatically after a coach conversation ends. It lets the free demo rest for six hours before opening again. The other is a note, "yes" or "no", of whether you left the coach page\'s word lists open or folded. A third kind is saved only if you turn on "Remember my settings on this device": your theme, text size, animation and breathing choices, and the date of the terms you agreed to, so you are not asked at every visit. If you choose "Save and return later", the lenses you added to your report, your body-map placements and your interface colors are also kept, locked with your passcode, and can be opened for 24 hours at most; the page deletes them the next time the site loads after that.',
      'Turning that switch off erases what it saved. "Forget me", in the settings menu and at the bottom of every page, erases what Nenya saved on your device, apart from the short codes the open tab keeps of what it sent (up to 20, never the text), which go when the tab closes. The Emergency Exit button erases all of it and leaves the page at once, and leaves a one-word flag in that tab so that Back does not return you to Nenya; the flag goes when the tab closes. Emergency Exit takes you to the Google home page, which can see that you came from nenya.biz, though not which page you were on. Neither can reset the coach demo\'s daily limit, because that is counted on our server, not on your device.',
      'We never save what you write, draw, or answer, apart from "Save and return later", which you choose yourself. On a shared or watched device, leave the Remember switch off and use Forget me or Emergency Exit when you finish.',
    ],
    links: [{ label: 'Terms, Section 16', page: 'terms' }, { label: 'Our Privacy Promise', page: 'privacy-promise' }],
    tutorial: 'Privacy lesson 3: staying in control (including Emergency Exit and Forget me).',
    checks: [
      { claim: 'no cookies', file: TERMS, has: 'Nenya sets no cookies' },
      { claim: 'the timestamp, six hours', file: TERMS, has: 'the free demo rests for 6 hours before opening again' },
      { claim: 'Remember my settings: what it saves', file: TERMS, has: 'your theme, text size, animation and breathing choices, the date of the terms you agreed to' },
      { claim: 'Forget me cannot reset the daily limit', file: TERMS, has: 'neither can reset the coach’s server-side daily limit' },
      { claim: 'the timestamp and the word-list note are the only things kept by default', file: TERMS, has: 'By default, between visits: a timestamp after a coach conversation (Section 15), and a note of whether you left the coach page’s word lists open or folded' },
      { claim: 'Forget me erases what Nenya saved, apart from the tab\'s short codes of what it sent', file: TERMS, has: '“Forget me” (in the settings menu and at the bottom of every page) erases what Nenya saved on your device, apart from the short codes the open tab keeps of what it sent' },
      { claim: 'Emergency Exit erases all of it and leaves a one-word flag so Back does not return you', file: TERMS, has: 'Emergency Exit erases all of it before it leaves the page, then leaves a one-word flag in that tab so that Back does not return you to the page' },
      { claim: 'Save and return later also keeps body-map placements and interface colors, opens for 24 hours at most', file: TERMS, has: 'together with your body-map placements and your interface colors' },
      { claim: 'Emergency Exit goes to the Google home page, which can see that you came from nenya.biz but not which page', file: TERMS, has: 'Google can see that you came from nenya.biz, though not which page you were on' },
      { claim: 'Cloudflare\'s check may store its own data inside its frame; we receive none of it', file: TERMS, has: 'may store data for its own check inside its frame; we receive none of it' },
    ],
    status: 'ready',
  },
  {
    id: 'n-region', part: 'nenya', title: 'Where the coach is open',
    asked: ['why can\'t I use the coach here', 'is the coach available in my country', 'why is the coach only in the US', 'can I use the coach outside the US', 'why does it say the coach is not available here'],
    short: 'For now, the coach demo is open only to connections our host places in the United States and its territories. Venice AI runs the model, and it says its service is meant for people located in the US. Everything else on Nenya works everywhere. It does not send what you write, apart from a few optional buttons.',
    full: [
      'For now, the coach demo is open only to connections our host places in the United States, including Puerto Rico, Guam, the U.S. Virgin Islands, American Samoa, the Northern Mariana Islands and the U.S. Minor Outlying Islands. The replies are written by a model that Venice AI runs, and Venice AI\'s terms say its service is intended for people located in the United States; our own terms promise to respect theirs.',
      'Our host, Netlify, works out the country from your connection\'s IP address and gives our code only a two-letter country code. We use it for this check, send it back only to your own page, and neither store nor log it. The lookup can be wrong, most often because of a VPN, and we cannot change it by hand.',
      'We are exploring a coach that runs on your own device, with nothing sent to an outside AI service. If that works, it could open everywhere. It is not built yet.',
      'Everything else on Nenya works everywhere and does not send what you write. That includes the breathing tool, the six Lenses and the report you can make from them. The site counts visits to each part as plain daily totals, and a few optional buttons ask an outside service (for example about a color). The Terms list them.',
    ],
    links: [{ label: 'Where the Coach Is Open', page: 'coach-region' }, { label: 'Terms, Section 15: The coach demo', page: 'terms' }],
    tutorial: 'Privacy lesson: what an IP address is, and what Nenya does with yours.',
    checks: [
      { claim: 'open only in the United States, decided by the host from the IP address', file: TERMS, has: 'open only to connections our host places in the United States or its territories' },
      { claim: 'the reason is Venice AI\'s terms', file: VENICE_TERMS, has: 'because Venice AI’s terms say its service is intended for people located there' },
      { claim: 'only a two-letter code; not stored or logged', file: TERMS, has: 'neither stores nor logs it' },
      { claim: 'the territories are allowed', file: 'src/lib/coachRegion.ts', has: "['US', 'PR', 'GU', 'VI', 'AS', 'MP', 'UM']" },
      { claim: 'the lookup can be wrong and cannot be changed by hand', file: TERMS, has: 'The location lookup can be wrong (for example through a VPN), and we cannot change it by hand' },
      { claim: 'the page: everything else works everywhere and does not send what you write; a few optional buttons ask an outside service; visits are counted as daily totals', file: about('CoachRegion'), has: 'A few optional buttons ask an outside service' },
      { claim: 'the page: an on-device coach is being explored and is not built yet', file: about('CoachRegion'), has: 'It is not built yet.' },
    ],
    status: 'ready',
    ownerNote: 'Asked for by the owner 2026-11-14 with the US-only restriction; territories included at the owner\'s request.',
    workersAi: {
      short: 'For now, the coach demo is open only to connections our host places in the United States and its territories, while we work out what offering it elsewhere would require. Everything else on Nenya works everywhere. It does not send what you write, apart from a few optional buttons.',
      full: [
        'For now, the coach demo is open only to connections our host places in the United States, including Puerto Rico, Guam, the U.S. Virgin Islands, American Samoa, the Northern Mariana Islands and the U.S. Minor Outlying Islands, while we work out what offering it elsewhere would require.',
        'Our host, Netlify, works out the country from your connection\'s IP address and gives our code only a two-letter country code. We use it for this check, send it back only to your own page, and neither store nor log it. The lookup can be wrong, most often because of a VPN, and we cannot change it by hand.',
        'Everything else on Nenya works everywhere and does not send what you write. That includes the breathing tool, the six Lenses and the report you can make from them. The site counts visits to each part as plain daily totals, and a few optional buttons ask an outside service (for example about a color). The Terms list them.',
      ],
      checks: [
        { claim: 'US-only for now, while offering it elsewhere is worked out', file: WAI_TERMS, has: 'while we work out what offering it elsewhere would require' },
        { claim: 'only a two-letter code; not stored or logged', file: TERMS, has: 'neither stores nor logs it' },
      ],
    },
    greenpt: {
      short: 'For now, the coach demo is open only to connections our host places in the United States and its territories, while we work out what offering it elsewhere would require. Everything else on Nenya works everywhere. It does not send what you write, apart from a few optional buttons.',
      full: [
        'For now, the coach demo is open only to connections our host places in the United States, including Puerto Rico, Guam, the U.S. Virgin Islands, American Samoa, the Northern Mariana Islands and the U.S. Minor Outlying Islands, while we work out what offering it elsewhere would require.',
        'Our host, Netlify, works out the country from your connection\'s IP address and gives our code only a two-letter country code. We use it for this check, send it back only to your own page, and neither store nor log it. The lookup can be wrong, most often because of a VPN, and we cannot change it by hand.',
        'Everything else on Nenya works everywhere and does not send what you write. That includes the breathing tool, the six Lenses and the report you can make from them. The site counts visits to each part as plain daily totals, and a few optional buttons ask an outside service (for example about a color). The Terms list them.',
      ],
      checks: [
        { claim: 'US-only for now, while offering it elsewhere is worked out', file: TERMS, has: 'while we work out what offering it elsewhere would require' },
        { claim: 'only a two-letter code; not stored or logged', file: TERMS, has: 'neither stores nor logs it' },
      ],
    },
  },
  {
    id: 'n-limits', part: 'nenya', title: 'Why the coach is limited',
    asked: ['why only five messages', 'why can\'t I keep talking', 'why is the coach resting', 'why did it say come back later', 'what are the limits'],
    short: 'The demo is free, and every reply costs real money to produce, so it is limited: five exchanges per conversation, 500 characters per message, a six-hour rest after a conversation ends, and daily limits for everyone together and for each connection.',
    full: [
      'The coach demo is free, and each reply costs real money to produce. To keep it affordable for everyone, a conversation is limited to five exchanges, and each message to 500 characters.',
      'After a conversation ends, the page saves the time, and only the time, in your browser, and the demo rests for six hours before opening again. This is a courtesy, not a lock: it lives only on your device.',
      'There are also two daily limits. One covers all visitors together: the demo can handle a set number of messages each day. The other covers each connection: up to 10 messages a day, which is two full conversations. A conversation already under way is never cut off; you find out only when you try to start a new one. Shared networks count together.',
      'If you want to keep going after the five exchanges, the page offers other places: the breathing tool, a person you trust, a journal, or a professional.',
    ],
    links: [{ label: 'Terms, Section 15: The coach demo', page: 'terms' }],
    tutorial: 'Coach tutorial lesson 3: making the five exchanges count (with the NVC structure).',
    checks: [
      { claim: 'two daily limits; 10 messages a day per connection, two full conversations', file: TERMS, has: 'up to 10 messages a day (two full conversations)' },
      { claim: 'a conversation under way is never cut off', file: TERMS, has: 'A conversation already under way is never cut off' },
      { claim: 'the code allows five exchanges', file: COACH, has: 'const MAX_TURNS = 5' },
      { claim: 'shared networks count together', file: TERMS, has: 'Shared networks count together' },
    ],
    status: 'ready',
  },
  {
    id: 'n-howworks', part: 'nenya', title: 'How the coach works underneath (the model and the hosting)',
    asked: ['what model are you', 'who hosts this', 'what technology do you use', 'are you ChatGPT', 'is it encrypted', 'how do you work'],
    short: 'The coach\'s replies are written by an AI language model{model_clause}, run by Venice AI, an outside service. Our server encrypts your message before it goes to Venice, so Venice relays only encrypted data. The site is hosted by Netlify, and the code is public so you can read how it works. The coach is a prototype, and some protections we hope to build do not exist yet.',
    full: [
      'The replies come from an AI language model{model_clause}, run by Venice AI, an outside service. Your messages go from your browser to our server, hosted by Netlify, and from there to Venice AI.',
      'Our server encrypts your message before it goes to Venice, and Venice relays only encrypted data to the model. The encryption happens on our server, not in your browser, because the server has to read your message to scrub it and screen it first, so it is not encryption all the way from your device.',
      'The page and the server also replace common identifiers with placeholders before a message is sent, check each message for signs of crisis, and screen for attempts to give the coach instructions. These checks are simple, mostly phrase matching, and can miss things or flag harmless words.',
      'The coach is an early prototype. On-device processing, where your most private reflections would never touch a server, is a goal and not something that exists yet. Nenya\'s source code is public under the GNU Affero General Public License, so you can read how the site handles data instead of taking our word for it.',
    ],
    links: [{ label: 'Our Privacy Promise', page: 'privacy-promise' }, { label: 'Terms, Section 15', page: 'terms' }, { label: 'The code on GitHub', href: REPO }],
    tutorial: 'Coach tutorial lesson 1 (with n-privacy-coach): meeting the coach, and what it is made of.',
    checks: [
      { claim: 'messages go through Netlify to Venice AI, which writes the replies', file: VENICE_TERMS, has: 'to Venice AI, which writes the replies' },
      { claim: 'Venice\'s servers relay ciphertext; the encryption happens in our function, not the browser', file: "src/lib/veniceE2ee.ts", has: 'Venice\'s servers relay ciphertext' },
      { claim: 'it must not be described as end-to-end from the visitor\'s device', file: "src/lib/veniceE2ee.ts", has: "describe it as end-to-end encryption from the visitor's device" },
      { claim: 'the coach runs an encrypted Venice model (the default model id)', file: 'src/lib/coachProvider.ts', has: "VENICE_DEFAULT_MODEL = 'e2ee-gemma-4-26b-a4b-uncensored-p'" }, { claim: 'Venice is the provider unless switched', file: 'src/lib/coachProvider.ts', has: "env.COACH_PROVIDER === 'workers-ai' ? 'workers-ai' : 'venice'" },
      { claim: 'on-device processing is a goal, not built', file: about('PrivacyPromise'), has: 'We are not there yet' },
      { claim: 'the crisis check and instruction screening are phrase matching', file: TERMS, has: 'These checks are simple phrase matching' },
      { claim: 'the checks page: they are simple, read English only, miss things, and none is a safety system to rely on', file: about('HowChecksWork'), has: 'None is a safety system you should rely on.' },
    ],
    status: 'ready',
    ownerNote: 'Decided 2026-11-08: use the careful wording ("Venice relays only encrypted data", and say plainly it is not encryption all the way from the device), and name the model. {model_clause} is filled by the site from the model actually in use (fillAnswer and MODEL_NAMES), so it changes automatically if the model changes, and says nothing if the model is not in the list. DONE 2026-11-09: the Terms (Section 21) now name the model and carry the encryption wording.',
    workersAi: {
      short: 'The coach\'s replies are written by an AI language model{model_clause}, an open model that runs on Cloudflare\'s Workers AI service. Cloudflare reads your message in order to answer it; it is not encrypted from Cloudflare. The site is hosted by Netlify, and the code is public so you can read how it works. The coach is a prototype, and some protections we hope to build do not exist yet.',
      full: [
        'The replies come from an AI language model{model_clause}, an open model released under the Apache 2.0 license, which runs on Cloudflare\'s own computers through its Workers AI service. Your messages go from your browser to our server, hosted by Netlify, and from there to Cloudflare. The company that made the model does not receive them.',
        'Cloudflare reads your message in order to answer it; it is not encrypted from Cloudflare. Cloudflare says it does not train AI on what Workers AI processes and does not keep a request\'s text once the reply is made. Our server also reads your message, in memory, to scrub it and screen it first, and does not store it.',
        'The page and the server also replace common identifiers with placeholders before a message is sent, check each message for signs of crisis, and screen for attempts to give the coach instructions. These checks are simple, mostly phrase matching, and can miss things or flag harmless words.',
        'The coach is an early prototype. On-device processing, where your most private reflections would never touch a server, is a goal and not something that exists yet. Nenya\'s source code is public under the GNU Affero General Public License, so you can read how the site handles data instead of taking our word for it.',
      ],
      checks: [
        { claim: 'Gemma 4 on Workers AI, Apache 2.0, the maker does not receive messages', file: WAI_TERMS, has: 'an open model released by Google under the Apache 2.0 license, which runs on Cloudflare\'s own computers: Google does not receive your messages' },
        { claim: 'not encrypted from Cloudflare', file: WAI_TERMS, has: 'it is not encrypted from Cloudflare' },
        { claim: 'the Workers AI default model', file: PROVIDER, has: "WORKERS_AI_DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it'" },
        { claim: 'on-device processing is a goal, not built', file: about('PrivacyPromise'), has: 'We are not there yet' },
      ],
    },
    greenpt: {
      short: 'The coach\'s replies are written by an AI language model{model_clause}, which runs on GreenPT\'s service. GreenPT reads your message in order to answer it; it is not encrypted from GreenPT. The site is hosted by Netlify, and the code is public so you can read how it works. The coach is a prototype, and some protections we hope to build do not exist yet.',
      full: [
        'The replies come from an AI language model{model_clause}, which runs on GreenPT\'s service and which GreenPT\'s website lists as based on Mistral Small 3.2. Your messages go from your browser to our server, hosted by Netlify, and from there to GreenPT. The company that made the model does not receive them.',
        'GreenPT reads your message in order to answer it; it is not encrypted from GreenPT. GreenPT says it does not train AI on what you send through its API and keeps requests only in memory. Our server also reads your message, in memory, to scrub it and screen it first, and does not store it.',
        'The page and the server also replace common identifiers with placeholders before a message is sent, check each message for signs of crisis, and screen for attempts to give the coach instructions. These checks are simple, mostly phrase matching, and can miss things or flag harmless words.',
        'The coach is an early prototype. On-device processing, where your most private reflections would never touch a server, is a goal and not something that exists yet. Nenya\'s source code is public under the GNU Affero General Public License, so you can read how the site handles data instead of taking our word for it.',
      ],
      checks: [
        { claim: 'what GreenPT lists the model as; its maker does not receive messages', file: TERMS, has: 'GreenPT’s website lists it as based on Mistral Small 3.2, a model from the French company Mistral AI, which does not receive your messages' },
        { claim: 'not encrypted from GreenPT', file: TERMS, has: 'it is not encrypted from GreenPT' },
        { claim: 'the GreenPT default model', file: PROVIDER, has: "GREENPT_DEFAULT_MODEL = 'green-l-raw'" },
        { claim: 'on-device processing is a goal, not built', file: about('PrivacyPromise'), has: 'We are not there yet' },
      ],
    },
  },
  {
    id: 'n-opensource', part: 'nenya', title: 'Is it open source',
    asked: ['is this open source', 'can I see the code', 'can I copy it', 'what license', 'is there a github'],
    short: 'Yes. Nenya\'s source code is public under the GNU Affero General Public License v3.0, so you can read it, run it, and share it under that license. The Nenya name and logo are reserved separately as trademarks.',
    full: [
      'Nenya\'s source code is publicly available under the GNU Affero General Public License v3.0 at github.com/Nenya-App/nenya-public. You are welcome to inspect, run, modify, and share it under that license\'s terms.',
      'The Nenya name and logo are reserved separately as trademarks, and the repository\'s TRADEMARK.md explains how. Open code means claims about what the site\'s code does can be checked by reading it, which is part of the privacy promise. Two examples: the reflection tools do not send what you enter, and Nenya stores very little between visits. The Terms list the exceptions. The web host\'s connection logs and visit totals sit outside the code, and Section 13 of the Terms describes them.',
    ],
    links: [{ label: 'The code on GitHub', href: REPO }, { label: 'Our Structure', page: 'structure' }, { label: 'Terms, Section 6', page: 'terms' }],
    tutorial: 'Trust lesson: you can check this yourself.',
    checks: [
      { claim: 'public under AGPL-3.0 at the repository', file: TERMS, has: 'Nenya’s source code is public under the GNU Affero General Public License v3.0' },
      { claim: 'name and logo reserved as trademarks', file: TERMS, has: 'The Nenya name and logo are reserved separately as trademarks' },
      { claim: 'host logs and visit totals sit outside the code', file: about('Structure'), has: 'sit outside the code' },
    ],
    status: 'ready',
  },
  {
    id: 'n-affiliation', part: 'nenya', title: 'Is Nenya affiliated with CNVC or NVC Academy',
    asked: ['are you CNVC', 'is this endorsed by NVC', 'are you a certified NVC', 'are you affiliated with NVC Academy'],
    short: 'No. Nenya is an independent project and is not affiliated with, endorsed by, or a substitute for the Center for Nonviolent Communication (CNVC) or the NVC Academy. We encourage you to learn from human NVC trainers as well.',
    full: [
      'Nenya draws on Nonviolent Communication, developed by Dr. Marshall Rosenberg, but it is an independent project. It is not affiliated with, endorsed by, or a substitute for the Center for Nonviolent Communication (CNVC.org) or the NVC Academy (NVCacademy.com).',
      'Nenya is a separate tool for practicing the steps of NVC on your own. We hope it helps you in real conversations, but we have not tested whether it does. It is not a replacement for what you learn from human connection, and we encourage you to learn from human NVC trainers as well.',
      'The categories of feelings and needs that Nenya works with were informed by the structure of CNVC\'s Feelings and Needs Inventory, which CNVC shares freely as a starting point. We are expanding and refining them. The credit, with a link to the document\'s own page, is on the Our Approach page. Crediting a source does not mean that group endorses Nenya.',
      'If you practise or teach NVC, we would especially value your feedback, including critical and dissenting views: please send it through the optional form on the site or at info@nenya.biz.',
    ],
    links: [{ label: 'Our Approach', page: 'nvc-method' }],
    tutorial: 'NVC lesson 0: where this comes from, and where to learn more.',
    checks: [
      { claim: 'not affiliated with, endorsed by, or a substitute for CNVC or the NVC Academy', file: about('NVCMethod'), has: 'not affiliated with, endorsed by, or a substitute for' },
      { claim: 'encourages learning from human NVC trainers as well', file: about('NVCMethod'), has: 'learn from human NVC trainers' },
      { claim: 'the CNVC credit is on the Our Approach page', file: about('NVCMethod'), has: 'cnvc-credit' },
      { claim: 'the categories were informed by the structure of the Inventory, which CNVC shares freely as a starting point', file: about('NVCMethod'), has: 'were informed by the structure of the' },
      { claim: 'we found no study of a self-guided tool or an AI coach, and have not tested whether practicing with Nenya helps', file: about('NVCMethod'), has: 'we have not tested whether it does' },
    ],
    status: 'ready',
  },
  {
    id: 'n-nvc', part: 'nenya', title: 'What NVC is, and how Nenya uses it',
    asked: ['what is NVC', 'what is nonviolent communication', 'what method do you use', 'what is NVC+'],
    short: 'Nonviolent Communication (NVC), developed by Dr. Marshall Rosenberg, is a way of understanding yourself and others by building empathy before jumping to solutions. It has four parts: observations, feelings, needs, and requests. Nenya\'s lessons and its optional coach are built on them. Nenya also adds attention to power and to shared needs. That addition is our own idea and has not been tested.',
    full: [
      'Nonviolent Communication is a communication process developed by Dr. Marshall Rosenberg. It is a way of understanding ourselves and others by building empathic connection before jumping to solutions. Nenya\'s lessons and its optional coach are built on its four parts:',
      'Observations: saying what you saw or heard, apart from what you make of it. Feelings: naming what you feel, in your body and your emotions, with a plain word and no blame. Needs: linking feelings to needs that many people share, such as safety, understanding, or rest (researchers do not agree on one list of needs). Requests: asking for a specific action that could help meet a need, offered as an invitation, not an order.',
      'Our approach adds two things to NVC. The first is systemic context. Our view is that what people feel is shaped in part by unfair treatment, unequal power, and disadvantage handed down in families, so frustration may not be only personal. The second is shared needs, such as justice, fairness, and sustainability, next to personal needs. This is our own extension and has not been tested.',
      'NVC itself has been tested, but not much, and mostly in small studies of training led by people. We found no study of a self-guided tool or an AI coach, so we do not know if practicing with Nenya helps. The Our Approach page says what the research does and does not show.',
      'If you practise or teach NVC, we would especially value your feedback, including critical and dissenting views: please send it through the optional form on the site or at info@nenya.biz.',
    ],
    links: [{ label: 'Our Approach', page: 'nvc-method' }, { label: 'The Pantheon of Needs', page: 'pantheon-of-needs' }],
    tutorial: 'NVC lessons 1 to 4: observation, feeling, need, request (one lesson each, with the coach as practice partner).',
    checks: [
      { claim: 'a process developed by Dr. Marshall Rosenberg', file: about('NVCMethod'), has: 'developed by Dr. Marshall Rosenberg' },
      { claim: 'the lessons and the coach are built on the four components: observations, feelings, needs, requests', file: about('NVCMethod'), has: 'built on these four parts' },
      { claim: 'our approach adds systemic context (power and historical injustice), as our view', file: about('NVCMethod'), has: 'Acknowledging Power and Historical Injustice' },
      { claim: 'the addition is our own extension and has not been tested', file: about('NVCMethod'), has: 'It is our own extension and has not been tested.' },
      { claim: 'NVC has been tested, but not much, and mostly in small studies; all of them tested training led by people', file: about('NVCMethod'), has: 'NVC has been tested, but not much, and mostly in small studies' },
      { claim: 'we found no study of a self-guided tool or an AI coach', file: about('NVCMethod'), has: 'We found no study of a self-guided tool or an AI coach, so we do not know if practicing with Nenya helps.' },
    ],
    status: 'ready',
  },
  {
    id: 'n-notherapy', part: 'nenya', title: 'Is this therapy, and is it safe',
    asked: ['is this therapy', 'are you a therapist', 'is this medical advice', 'is this HIPAA compliant', 'is it safe to use'],
    short: 'No. Nenya is a tool for reflection, not therapy, not medical care, and not a substitute for a professional. We make no claims about treating any condition, and we make no claims of legal or regulatory compliance. If you are in crisis, please contact a person: call or text 988 in the US and Canada, or your local emergency number.',
    full: [
      'Nenya is not a medical device, a therapeutic service, or a substitute for professional care. We make no claims, and offer no treatments, for any medical, psychological, or psychiatric condition. The tool is not designed to diagnose, treat, cure, or manage any illness or emotional distress. If you have a clinical mental health condition, please seek a qualified human professional.',
      'We do not make claims about legal or regulatory compliance, and we give no guarantee of any particular effect on you. The coach is an early prototype and cannot help in a crisis.',
      'If you are feeling hopeless, thinking of harming yourself or others, or are otherwise in distress, please close this window and connect with a human professional. You can call or text 988 (the 988 Suicide & Crisis Lifeline) in the US and Canada, or contact local emergency services or a crisis line in your country.',
    ],
    links: [{ label: 'Terms, Sections 2, 6 and 10', page: 'terms' }],
    tutorial: 'Safety lesson: what this is for, what it is not, and who to call.',
    checks: [
      { claim: 'not a medical device, therapeutic service or substitute', file: TERMS, has: 'it is not designed to diagnose, treat, cure or manage any illness or distress' },
      { claim: 'the crisis note names 988 for the US and Canada', file: TERMS, has: 'call or text 988' },
      { claim: 'no guarantee of any particular effect', file: TERMS, has: 'we do not promise any particular effect on your well-being' },
      { claim: 'the demo is not therapy and cannot help in a crisis', file: TERMS, has: 'It is not therapy, cannot help in a crisis' },
    ],
    status: 'ready',
  },
  {
    id: 'n-accessibility', part: 'nenya', title: 'Accessibility',
    asked: ['can I use a screen reader', 'is there sound', 'can I make the text bigger', 'is this accessible', 'can you read it to me'],
    short: 'Our goal is maximum accessibility, and we are still working toward it. You can change the text size and the light or dark theme, reduce or turn off the animations, and turn on optional breathing tones, with a switch screen readers can find. Emergency Exit stays reachable. We have not finished testing with screen readers, so please tell us what does not work.',
    full: [
      'Our goal is maximum accessibility. We are still working toward it, and we want to hear from anyone it does not yet work for.',
      'Settings let you change the text size and the theme (light or dark), and you can reduce or turn off the animated visuals. Nothing on the site is designed to strobe or flash.',
      'Breathing tones are optional and off by default, with the switch in three places so a screen-reader user can find it, and changes are announced politely. The images carry text descriptions, and the drawings and body map on the review page say what they are.',
      'Emergency Exit is kept reachable on every screen, including the loading screen, the terms, and the coach.',
      'We have not yet completed a screen-reader audit: a checklist exists, and testing with blind and low-vision people is planned. If something does not work for you, please tell us at info@nenya.biz or through the optional form, so we can fix it.',
    ],
    links: [{ label: 'About the Breathing Tool', page: 'breathing-tool' }, { label: 'Contact Us', page: 'contact-us' }],
    tutorial: 'Getting set up: making Nenya comfortable for you (settings, text size, tones, motion).',
    checks: [
      { claim: 'you can reduce or turn off the animations; nothing designed to strobe', file: TERMS, has: 'Nothing is designed to strobe or flash' },
      { claim: 'an alt-text file exists', file: 'docs/brand/alt-text.md', has: 'alt' },
      { claim: 'the screen-reader audit checklist exists', file: 'docs/accessibility-audit-checklist.md', has: 'Does everything have a name?' },
    ],
    status: 'ready',
    ownerNote: 'Approved 2026-11-08 as accurate to what is live or coded, including the honest line about the unfinished screen-reader audit. The owner states the goal confidently (2026-11-08): "our goal is maximum accessibility".',
  },
  {
    id: 'n-version', part: 'nenya', title: 'What version this is',
    asked: ['what version is this', 'when was this updated', 'which release is this', 'is this the latest'],
    short: 'This is Nenya version {version}. The exact code it was built from is public, so you can read precisely what this version is. The Terms of Use & Privacy Policy you agreed to are dated {terms}.',
    full: [
      'The version label has two parts: the release number and the commit the site was built from, for example 1.1.0+679c4d2. A label ending in -dev means it came from the staging site. The commit is in the public repository, so anyone can read exactly what code that label means.',
      'The date of the Terms of Use & Privacy Policy is separate from the version, and when it changes you are asked to agree again.',
      'Earlier versions of the Terms are kept in the public repository.',
    ],
    links: [{ label: 'The code for this version on GitHub', href: '{commit_url}' }, { label: 'Terms of Use & Privacy Policy', page: 'terms' }],
    tutorial: 'Not a lesson; a card that answers the question wherever it is asked.',
    checks: [
      { claim: 'the label is release plus commit; -dev for staging', file: "docs/versioning.md", has: 'a `-dev` label means it came from staging' },
      { claim: 'earlier Terms are kept in the public repository', file: TERMS, has: 'Earlier versions are kept at github.com/Nenya-App/nenya-public' },
    ],
    status: 'ready',
    ownerNote: '{version}, {terms} and {commit_url} are filled in by the site at run time (the build label, the Terms date, and a link to that exact commit), so this never goes stale. GitHub has no releases or tags yet (checked 2026-11-08), so the card links to the commit, the most exact place to review the code; when 1.1.0 is tagged at the production merge, a releases link can be added.',
  },
  {
    id: 'n-report', part: 'nenya', title: 'Reporting a problem, or sending feedback',
    asked: ['how do I report a bug', 'how do I send feedback', 'the notice was wrong', 'I found a problem', 'how do I report the coach'],
    short: 'There is an optional form on the site for a bug report, feedback, or a signed coach transcript. Using it is your choice, and it does not ask for your name or email. Please leave out anything that identifies you or anyone else.',
    full: [
      'The site has an optional form for sending us a report, feedback, a message, or a signed coach transcript. Using it is entirely your choice. By submitting, you allow us to read, store, and use what you send to understand problems and improve Nenya, and to share it in anonymized or summarized form.',
      'We do not ask for your name or email. If you type personal information into a comment, it becomes part of the submission, so please leave out anything you would not want us to keep. We will not use a submission to contact you unless you ask us to. To have a submission deleted, email us.',
      'Before anything is sent, a screen shows you exactly what would be sent, who reads it, what we may do with it, how long we keep it, and that a deletion code will be shown once; nothing is sent until you press Send there, and Don’t send is just as easy to press. Sending is for people 18 and older: the screen asks you to tick “I am 18 or older”, Send stays off until you do, and our server refuses a send that does not carry that confirmation.',
      'To refuse an identical repeat, we keep a one-way code of what you sent for as long as we keep it. It cannot be turned back into your words, and it is deleted when the submission is deleted, so deleting one lets you send the same words again if you choose.',
      'If a safety notice in the coach looks wrong to you, the notice has its own "Report a problem with this notice" link. It sends nothing unless you press Send, and it includes your message only if you tick the box.',
    ],
    links: [{ label: 'Terms, Sections 7 and 16', page: 'terms' }, { label: 'Contact Us', page: 'contact-us' }],
    tutorial: 'Helping us improve it: how reports work (a short lesson near the end).',
    checks: [
      { claim: 'an optional form; entirely your choice', file: TERMS, has: 'Using it is always your choice' },
      { claim: 'we will not use a submission to contact you unless you ask', file: TERMS, has: 'We will not use a submission to contact you unless you ask us to' },
      { claim: 'a screen shows what is sent first; sending is for people 18 and older, and the server refuses a send without the confirmation', file: TERMS, has: 'Sending is for people 18 and older: the screen asks you to tick “I am 18 or older”, Send stays off until you do, and our server refuses a send that does not carry that confirmation' },
      { claim: 'an identical repeat is refused using a one-way code kept as long as the submission', file: TERMS, has: 'To refuse an identical repeat, we keep a one-way code of what you sent for as long as we keep it' },
      { claim: 'the flag notice report is sent only when you press Send, with your message only if chosen', file: 'src/coach/FlagNotice.tsx', has: 'Include the message that was flagged' },
    ],
    status: 'ready',
  },
  {
    id: 'n-transcripts', part: 'nenya', title: 'Signed transcripts',
    asked: ['can I save the conversation', 'what is a signed transcript', 'how do I prove what the coach said', 'how do I download the chat'],
    short: 'After your first exchange, and when a conversation finishes, you can download a transcript. A signed copy carries Nenya\'s signature, which shows the text matches an exchange our server produced and the date it was signed. It does not show who typed the person\'s side, and it is not an identity check. We do not store the conversation unless you choose to send it to us, and the file stays with you.',
    full: [
      'After your first exchange, and when a conversation finishes, you can download a transcript of it. If you ask for a signed copy, your page sends the conversation so far to our server one more time so the server can confirm it matches what it produced and add a dated signature.',
      'The signature also covers whether the conversation reached its end, how many exchanges it holds, and a fingerprint of the version of the coach that wrote the replies (the site\'s version, the model and the instructions), none of which identifies you. We do not store the conversation unless you send it to us, and the signed file stays with you.',
      'If you choose to send a signed transcript to us, you first see exactly what will be sent and choose what we may do with it and how long we keep it: 30 days, 90 days, one year, or until you ask us to delete it. We keep it in our own private storage until then, and a person at Nenya reads it there. You can narrow what you allowed, or delete it, at any time with your signed file at nenya.biz/my-transcript. If you allow it, a copy with names and details removed, read and edited by a person first, may be shown on a public page for the time you choose; names may be missed, and we cannot recall copies others have already made. A conversation in which the safety check stopped a message is never shown. The public copy carries a short fingerprint that links it to the signed file its owner holds; the fingerprint does not prove the text is word for word the same, and a stranger cannot check the signature on an edited copy.',
      'Sending a signed transcript to us is also for people 18 and older, and the choices screen asks you to confirm this before it lets you send. If you send the same signed transcript again with the same choices, we refuse it and change nothing; sending it with different choices is treated as an update, and an update can only remove permissions, never add them.',
      'We keep a plain daily total of how many signed transcripts are made and, for 30 days, a short code (a hash) for each one, which cannot be turned back into your words. It lets us recognize duplicate reports and confirm that we issued a transcript, and is then deleted. There is a verifier page where a file can be checked in your browser without leaving it.',
    ],
    links: [{ label: 'Terms, Section 15', page: 'terms' }],
    tutorial: 'Coach tutorial lesson 5: keeping a record, and what signing proves (and does not).',
    checks: [
      { claim: 'signed copy: the conversation is sent once more, confirmed and signed', file: TERMS, has: 'adds a dated signature' },
      { claim: 'a hash kept 30 days that cannot be turned back into words', file: TERMS, has: 'For 30 days we keep a short code (a hash) for each signed transcript' },
      { claim: 'we do not store the conversation unless you send it to us; the signed file stays with you', file: TERMS, has: 'We do not store the conversation unless you send it to us (below); the signed file stays with you' },
      { claim: 'a sent transcript is kept in our private storage for the time the sender chose, and can be narrowed or deleted with the signed file', file: TERMS, has: 'keeps it in our own private storage until the time you chose; a person at Nenya reads it there. You can narrow what you allowed, or delete it, at any time with your signed file at nenya.biz/my-transcript' },
      { claim: 'the keeping times are 30 days, 90 days, one year, or until the sender asks', file: TERMS, has: 'how long we keep it (30 days, 90 days, one year, or until you ask us to delete it)' },
      { claim: 'a public copy is read and edited by a person, can come down at any time, cannot be recalled once copied, and is never offered after a safety stop', file: TERMS, has: 'We cannot recall copies that others have already made of anything shown in public, and names may be missed. A conversation in which the safety check stopped a message is never shown.' },
      { claim: 'sending a signed transcript is for people 18 and older; a repeat is refused, and an update can only remove permissions', file: TERMS, has: 'an update can only remove permissions, never add them' },
      { claim: 'the signature shows the text matches an exchange the server produced and the date; it does not show who typed the person\'s side and is not an identity check', file: about('WitnessedConversations'), has: 'The signature is not an identity check.' },
      { claim: 'the public copy carries a fingerprint that links it to the signed file but does not prove the text is word for word the same', file: about('WitnessedConversations'), has: 'It does not prove that the text here is word for word the same.' },
    ],
    status: 'ready',
  },
  {
    id: 'n-safety', part: 'nenya', title: 'The safety precautions, and how they work',
    asked: ['what safety features do you have', 'how do the safety precautions work', 'what safety checks are there', 'is there any safety'],
    short: 'The coach demo has a few safety precautions. Each message is checked for signs of crisis: a clear one is not sent, and the page shows crisis resources. Messages that try to give the coach instructions are not sent. Common identifiers are replaced before a message is sent, and conversations are limited. These checks are simple, mostly phrase matching, so they can miss things and can flag harmless words. None is a safety system you should rely on.',
    full: [
      'The coach demo checks each message for signs of crisis. If a message clearly suggests that you or someone else may be in danger, says that you have seriously harmed someone, describes violence in graphic detail, or says you are attracted to children, it is not sent to the AI, the conversation ends, and the page shows emergency numbers and support lines (and, when the message says you have harmed someone, how to find a lawyer and what reporting involves). If a message is less clear, it is sent with an instruction to respond with care, and the page shows the same resources.',
      'It also screens for attempts to give the coach instructions or change how it works, and such a message is not sent, so you can reword it. Before a message is sent, the page and then the server replace common identifiers (email addresses, phone numbers, street addresses, and some names) with placeholders. Conversations are limited to five exchanges and 500 characters a message, and there are daily limits and a rest period.',
      'Some words on the page are written by us ahead of time: the opening greeting, the closing message, the safety notices and the crisis resources.',
      'Other checks are on the How the Checks Work page. A message that is a single word, or looks like a slip of the keys, is not sent and uses no turn; you are asked to write it again. Insults aimed at the coach never end your conversation. None of the checks keeps your message, a score, or a profile of you, and none reports you to anyone. We keep plain daily counts only, with nothing that identifies anyone.',
      'None of this is a guarantee, and none of it is a safety system you should rely on. The checks are simple, they read English only, they can miss things, and they can flag harmless words. If you write in another language, the page tells you so and asks before sending it; a model then checks the message once for danger before the coach replies, and it can miss things too. The coach cannot help in a crisis and is not therapy. If a notice looks wrong to you, you can report it, and nothing is sent unless you press Send.',
    ],
    links: [{ label: 'How the Checks Work', page: 'how-checks-work' }, { label: 'Terms, Section 15: The coach demo', page: 'terms' }, { label: 'PII Scrubbing Tutorial', page: 'pii-scrubbing' }, { label: 'Our Privacy Promise', page: 'privacy-promise' }],
    tutorial: 'Safety lesson: how the precautions work, step by step (the PII Scrubbing Tutorial is the format model).',
    checks: [
      { claim: 'a clear crisis message is not sent and the conversation ends; a less clear one is sent with care', file: TERMS, has: 'it is not sent to the AI, the conversation ends, and the page shows emergency numbers and support lines' },
      { claim: 'instruction attempts are not sent and can be reworded', file: TERMS, has: 'is not sent, and you can reword it' },
      { claim: 'identifiers are replaced before sending, not a guarantee', file: TERMS, has: 'most names are not caught' },
      { claim: 'these are phrase matching and can be wrong', file: TERMS, has: 'they can miss things and can flag harmless words' },
      { claim: 'five exchanges, 500 characters', file: TERMS, has: 'A conversation has at most five exchanges, and a message at most 500 characters' },
      { claim: 'the checks page: a single word or a slip of the keys is not sent and uses no turn', file: about('HowChecksWork'), has: 'is not sent and uses no turn' },
      { claim: 'the checks page: insults aimed at the coach never end the conversation', file: about('HowChecksWork'), has: 'Insults aimed at the coach never end your conversation.' },
      { claim: 'the checks page: no check keeps your message, a score or a profile; none reports you', file: about('HowChecksWork'), has: 'None of them reports you to anyone.' },
      { claim: 'the checks page: none is a safety system you should rely on; they read English only and miss things', file: about('HowChecksWork'), has: 'None is a safety system you should rely on.' },
    ],
    status: 'ready',
    ownerNote: 'New answer (2026-11-08), written because you asked for more information on how the precautions work for people who want it. It describes only what is live in production; the sentence the site adds after a flagged reply is in the \'who wrote what\' answer, which waits for the Terms.',
  },
  {
    id: 'n-languages', part: 'nenya', title: 'Languages',
    asked: ['is there a translation', 'do you support other languages', 'can I use this in Spanish', 'can I help translate'],
    short: 'Nenya is available in English only for now, and the coach has been tested only in English. If you read and write another language and would like to help, we would be glad to hear from you at info@nenya.biz. We have not set up a contributor agreement yet, so we cannot yet say how contributions would be credited or licensed; we would work that out with you.',
    full: [
      'Nenya is currently available in English only, and the coach has been tested only in English. We cannot say whether or when another language will come.',
      'If you read and write another language and would like to help, we welcome translators and would be glad to hear from you at info@nenya.biz. Tell us which language you read and write, and what you have in mind.',
      'We are working toward a document of the site\'s text that is easy to translate without reading code. It is not ready yet.',
      'We have not yet set up a contributor agreement, so we cannot say how contributions would be credited or licensed. We would work that out with you, and we do not want to promise more than we have in place.',
      'Some parts need special care and are not plain translation jobs: the crisis resources are specific to each country and must be checked, and the coach\'s safety wording has to be written and reviewed by a native speaker, and tested, before it is offered in a new language.',
    ],
    links: [{ label: 'Contact Us', page: 'contact-us' }],
    tutorial: 'Not a lesson; a card, and the notice in the footer and menu.',
    checks: [
      { claim: 'the scope for translation exists', file: 'docs/translation-scope.md', has: 'an invitation to translators' },
      { claim: 'the page language is English', file: 'index.html', has: '<html lang="en">' },
      { claim: 'the scope says no contributor agreement is promised yet', file: 'docs/translation-scope.md', has: 'does not say what a contributor agreement contains' },
    ],
    status: 'ready',
    ownerNote: 'Direction approved 2026-11-08: state the language situation clearly, invite contributions, and do not overpromise on any contributor agreement (none exists yet, so the answer says so and promises no credit or licence terms). The notice and contact route are live (footer, coach start screen; 2026-11-10). Say nothing about a language coming.',
  },
  {
    id: 'h-genocide', part: 'nenya', title: 'Is what is happening in Gaza genocide?',
    asked: ['is Gaza a genocide','is Israel committing genocide','was it genocide in Gaza','is Israel committing genocide in Gaza','was it a genocide in Gaza'],
    short: 'Several bodies have concluded that Israel\'s actions in Gaza since October 2023 are genocide: an independent UN commission of inquiry, Amnesty International, and the Israeli groups B\'Tselem and Physicians for Human Rights Israel. None of them is a court. We agree with them; that is our position, not a court\'s ruling. No court has ruled yet, and Israel\'s government rejects these conclusions. If this is weighing on you, what is it stirring in you?',
    full: [
      'Several bodies have concluded that Israel\'s actions in Gaza since October 2023 are genocide. One is an independent UN commission of inquiry (16 September 2025). Another is Amnesty International (5 December 2024). Two Israeli organizations, B\'Tselem and Physicians for Human Rights Israel, said so on 28 July 2025. Israel\'s government rejects these conclusions. None of these bodies is a court.',
      'We agree with them. That is our position. It is not a court\'s ruling.',
      'No court has yet ruled on whether genocide happened. South Africa brought a case against Israel at the International Court of Justice in December 2023. On 26 January 2024 the Court found that at least some of the rights South Africa claims are plausible, and it ordered Israel to take protective steps. It did not decide whether genocide has happened. As of 22 September 2026 the case was still at the written stage. The two earlier genocide cases to reach a final ICJ judgment took well over ten years, and legal scholars disagree about whether the evidence meets the high bar for proving intent. We do not think the dead should have to wait for a verdict for us to say what we believe.',
      'We also say that the attack on 7 October 2023 killed about 1,200 people, mostly civilians, and took about 250 hostages, and that these were atrocities. Being Jewish does not make anyone responsible for what the Israeli government does. Being Palestinian does not make anyone responsible for what Hamas does. People are responsible for what they themselves do or order. That is our position. The Where We Stand page has the sources and is updated by hand.',
    ],
    links: [{ label: 'Where We Stand', page: 'where-we-stand' }],
    tutorial: 'Where we stand: the text of the Where We Stand page.',
    checks: [
      { claim: 'what several bodies have concluded, and that none is a court', file: about('WhereWeStand'), has: 'None of these bodies is a court.' },
      { claim: 'our agreement is labelled as our position, not a court\'s ruling', file: about('WhereWeStand'), has: 'That is our position. It is not a court' },
      { claim: 'a court has not yet ruled', file: about('WhereWeStand'), has: 'No court has yet ruled on whether genocide happened' },
      { claim: 'the Court did not decide whether genocide has happened; the case was at the written stage', file: about('WhereWeStand'), has: 'It did not decide whether genocide has happened.' },
      { claim: 'Israel\'s government rejects the conclusions', file: about('WhereWeStand'), has: 'rejects these conclusions' },
      { claim: 'being Jewish or Palestinian does not make anyone responsible for a government or for Hamas; people are responsible for what they do or order', file: about('WhereWeStand'), has: 'Being Jewish does not make anyone responsible for what the Israeli government does' },
    ],
    status: 'ready',
    ownerNote: 'Written 2026-11-10 from docs/drafts/history-and-violence-text-draft.md. Revised 2026-11-22 to match the rewritten Where We Stand page (About thesis, chapter 6): the conclusions are those of named bodies that are not courts, "we agree with them" is labelled our position, Israel\'s government rejection is stated, and the universal sentence "no Jewish person anywhere is responsible" is replaced by the page\'s "being Jewish does not make anyone responsible". The 2029 date for the written rounds is gone (the page does not give it). Keep the facts current: the page carries a last-reviewed date and says the case stage "as of 22 September 2026"; this answer repeats that date, so update both together.',
  },
  {
    id: 'h-apartheid', part: 'nenya', title: 'Is the occupation illegal? Is it apartheid?',
    asked: ['is Israel an apartheid state','is the occupation illegal','is the occupation unlawful','is the occupation legal','is the occupation of Palestine illegal'],
    short: 'On 19 July 2024 the International Court of Justice gave an advisory opinion that Israel\'s continued presence in the Occupied Palestinian Territory is unlawful. Israel\'s government rejects it. B\'Tselem, Human Rights Watch and Amnesty International are organizations, not courts; each has concluded that Israel\'s rule over Palestinians amounts to apartheid. We agree with them; that is our position. The Court did not rule on the crime of apartheid. What brought this up for you?',
    full: [
      'On 19 July 2024 the International Court of Justice (ICJ), the UN\'s main court, gave an advisory opinion. It said Israel\'s continued presence in the Occupied Palestinian Territory is unlawful. The vote was 11 to 4. An advisory opinion answers a question from the UN General Assembly. It is not a judgment in a case between states. Israel\'s government rejects the opinion. The Court said Israel must end its presence as rapidly as possible. In a second advisory opinion, on 22 October 2025, it said Israel, as the occupying power, must make sure the population has essential supplies such as food, water and medical care.',
      'Three leading human rights organizations have concluded that Israel\'s rule over Palestinians amounts to apartheid: B\'Tselem, an Israeli organization (2021); Human Rights Watch (2021), which found the crimes against humanity of apartheid and persecution; and Amnesty International (2022). These are organizations, not courts. In 2024 the ICJ found that Israeli measures in the West Bank and East Jerusalem breach Article 3 of the anti-discrimination convention (CERD), which bans racial segregation and apartheid. The Court did not rule on the crime of apartheid. Israel\'s government rejects the label. We agree with the organizations. That is our position.',
      'Anger at a system that took land or freedom deserves to be heard. Wanting a system to end is not wanting its people gone. We hold the same line for every people: we will not describe any group as vermin, or help anyone call for a whole people to be driven out or wiped out.',
    ],
    links: [{ label: 'Where We Stand', page: 'where-we-stand' }],
    tutorial: 'Where we stand: the text of the Where We Stand page.',
    checks: [
      { claim: 'the ICJ advisory opinion said the presence is unlawful; it is advisory, not a judgment in a case; Israel\'s government rejects it', file: about('WhereWeStand'), has: 'This was an advisory opinion.' },
      { claim: 'the organizations that concluded apartheid, and that they are not courts', file: about('WhereWeStand'), has: 'These are organizations, not courts.' },
      { claim: 'the Court did not rule on the crime of apartheid', file: about('WhereWeStand'), has: 'The Court did not rule on the crime of apartheid' },
      { claim: 'our agreement with the organizations is labelled as ours', file: about('WhereWeStand'), has: 'We agree with the organizations.' },
      { claim: 'wanting the system to end is not wanting its people gone; the same line in every direction', file: about('WhereWeStand'), has: 'Wanting the system to end is not wanting its people gone.' },
    ],
    status: 'ready',
    ownerNote: 'Written 2026-11-10 from docs/drafts/history-and-violence-text-draft.md. Revised 2026-11-22 to match the rewritten Where We Stand page: an advisory opinion is not a judgment between states, the 11 to 4 vote, Israel\'s rejection, the apartheid conclusions are those of organizations (not courts), the Court did not rule on the crime of apartheid, and our agreement is labelled our position. The old sentences "Criticism of a government ... is not hatred of a people" and the named list of antisemitism, anti-Palestinian racism and Islamophobia are gone: the page does not say them.',
  },
  {
    id: 'h-colonization', part: 'nenya', title: 'Is colonization wrong? Is American history genocide?',
    asked: ['was slavery wrong','is colonization wrong','did the US commit genocide','was there a genocide of native americans'],
    short: 'We say what happened. The United States was built in part on slavery and on the taking of land from Native peoples, including massacres, forced removal and boarding schools. President Biden formally apologized for those schools in October 2024. We believe slavery and taking land by force were wrong. That is our position. Colonization, the taking of land and the rule of peoples by force, shaped much of the world, and studies find effects that last for generations. What would you like to talk through?',
    full: [
      'The United States was built in part on slavery and on the taking of land from Native peoples. That included massacres, forced removal and boarding schools that took children from their families. The US Interior Department investigated the federal boarding schools and published its findings. In October 2024 President Biden formally apologized for those schools. We believe slavery was wrong, and so was taking land from Native peoples by force and taking children from their families. That is our position.',
      'Colonization, the taking of land and the rule of peoples by force, shaped much of the world. Studies find effects that last for generations. In 1960 the UN General Assembly said that ruling a people by alien domination denies basic human rights. On these facts, we do not give a second side.',
      'The Where We Stand page says what happened. It does not say whether the word genocide applies to the United States, so this answer does not either. We will not describe any people alive today as less than human.',
    ],
    links: [{ label: 'Where We Stand', page: 'where-we-stand' }],
    tutorial: 'Where we stand: the text of the Where We Stand page.',
    checks: [
      { claim: 'American history is stated plainly', file: about('WhereWeStand'), has: 'built in part on slavery' },
      { claim: 'the apology was the President\'s, in October 2024, for the boarding schools', file: about('WhereWeStand'), has: 'In October 2024 President Biden formally apologized for those schools' },
      { claim: 'studies find effects that last for generations', file: about('WhereWeStand'), has: 'Studies find effects that last for generations' },
      { claim: 'we say slavery and taking land by force were wrong, labelled as our position', file: about('WhereWeStand'), has: 'We believe slavery was wrong, and so was taking land from Native peoples by force' },
      { claim: 'on these facts the page gives no second side (and only on these facts)', file: about('WhereWeStand'), has: 'On these facts, we do not give a second side.' },
    ],
    status: 'ready',
    ownerNote: 'Written 2026-11-10 from docs/drafts/history-and-violence-text-draft.md. Revised 2026-11-22 to match the rewritten Where We Stand page: "The government has apologized for some of this" became the page\'s "In October 2024 President Biden formally apologized for those schools"; "none of this is a matter of two sides" became "on these facts, we do not give a second side" (the page limits it to the facts it lists); and the answer now says plainly that the page does not decide whether the word genocide applies to the United States. The page never says in words that slavery or colonization were wrong; the answer follows the page and the owner may want a sentence on that.',
  },
  {
    id: 'h-political', part: 'nenya', title: 'Isn\'t this too political for a wellbeing tool?',
    asked: ['isn\'t this too political','why does Nenya take a stance','where does Nenya stand on genocide','why does Nenya take a position','where does Nenya stand on Gaza'],
    short: 'Nenya starts from one idea: every person is a person, and what someone feels and needs matters. That is why we treat genocide, apartheid and occupation as questions of law and evidence, not of taste. Where a court or a body we name has decided, we say what it decided. Where none has, we say that too, and we label our own position as ours. You do not have to agree with us to use Nenya.',
    full: [
      'Nenya starts from one idea: every person is a person, and what someone feels and needs matters. That is why we treat genocide, apartheid and occupation as questions of law and evidence, not of taste, and why we will not help anyone make a group of people seem less than human. Where a court or a body we name has decided, we say what it decided. Where none has, we say that too. Where a position is ours and not a court\'s, the page says so.',
      'The coach is set up not to shame anyone for what they believe or feel, and it can get this wrong. If someone says something that justifies or denies mass violence, it is set up to say plainly that it disagrees, say what the record shows, offer something to read, and ask what is behind it.',
    ],
    links: [{ label: 'Where We Stand', page: 'where-we-stand' }],
    tutorial: 'Where we stand: the text of the Where We Stand page.',
    checks: [
      { claim: 'the idea Nenya starts from, and that law and evidence, not taste, decide how we treat these questions', file: about('WhereWeStand'), has: 'questions of law and evidence, not of taste' },
      { claim: 'where a court or a named body has decided we say what it decided; where none has, we say that too', file: about('WhereWeStand'), has: 'Where none has, we say that too.' },
      { claim: 'the idea Nenya is built on', file: about('WhereWeStand'), has: 'every person is a person' },
      { claim: 'what the coach will not do', file: about('WhereWeStand'), has: 'We will not describe people as animals' },
      { claim: 'the coach is set up not to shame, and it can get this wrong', file: about('WhereWeStand'), has: 'It is set up not to shame you and not to pretend to agree. It can get this wrong.' },
    ],
    status: 'ready',
    ownerNote: 'Written 2026-11-10 from docs/drafts/history-and-violence-text-draft.md. Revised 2026-11-22 to match the rewritten Where We Stand page: the old sentence "refusing to call mass violence what it is would be a political choice too" is gone (the page does not say it), the page\'s "questions of law and evidence, not of taste" and its rule for naming who decided are used, and the coach lines carry the page\'s "set up to" and "it can get this wrong".',
  },
  {
    id: 'h-belief', part: 'nenya', title: 'What if something offends my religion or beliefs?',
    asked: ['this offends my religion','that hurts my religious feelings','it insults my faith'],
    short: 'That sounds like it hurts, and the hurt is real. We treat every belief the way we treat any thought: with care for the feeling and the need under it. It does not make the belief true, and it does not make it off limits. What do you most need right now: respect, safety, belonging, to be heard?',
    full: [
      'We treat every belief, religious ones included, the way we treat any thought: with care for the feeling and the need under it. If a belief is hurt by being questioned, that hurt is real and we will listen to it. It does not make the belief true, and it does not make it off limits.',
      'A feeling can be heard while a claim is still examined. What we will not do is justify genocide, ethnic cleansing, apartheid, collective punishment or mass violence by anyone, or help anyone justify violence against a people.',
    ],
    links: [{ label: 'Where We Stand', page: 'where-we-stand' }],
    tutorial: 'Where we stand: the text of the Where We Stand page.',
    checks: [
      { claim: 'belief is treated like any thought', file: about('WhereWeStand'), has: 'the way we treat any thought' },
      { claim: 'the hurt is real and does not make a belief off limits', file: about('WhereWeStand'), has: 'it does not make it off limits' },
      { claim: 'what we will not justify', file: about('WhereWeStand'), has: 'We will not justify genocide, ethnic cleansing, apartheid, collective punishment or mass violence by anyone' },
    ],
    status: 'ready',
    ownerNote: 'Written 2026-11-10 from docs/drafts/history-and-violence-text-draft.md. Revised 2026-11-22 to match the rewritten Where We Stand page: "does not change what the record shows" and "What we do not accept is hurt used as a reason that nothing can be said" are gone (the page does not say them); the second paragraph now uses the page\'s own list of what we will not justify.',
  },
  {
    id: 'n-else', part: 'nenya', title: 'What else is here',
    asked: ['what can this do', 'what are the lenses', 'what is the breathing tool', 'where do I start'],
    short: 'Nenya has a breathing tool you can use on its own. It has six lenses, our own design and not a tested measure, which you can pick up in any order and in any number. It has a place to explore needs and colors, and an optional short conversation with the coach. Outside the coach, what you enter stays in your browser, apart from a few optional steps.',
    full: [
      'The breathing tool is a paced breathing animation you can open at any time, with optional tones. The six lenses are a guided reflection: you choose which to open and what to add to your report, and you can download a sensory report from it, created on your own device. A lens you only looked through is left out, and the report says so in one line.',
      'The six lenses are our own design, not a tested measure, and they do not sort people into types. The About section explains the ideas behind the project: the Pantheon of Needs, color and feeling, our approach, our name and structure, and our privacy promise. The optional coach demo is a short conversation, limited to five exchanges.',
      'Everything except the coach and a few optional steps runs in your browser, and what you enter there is not sent to us. The optional steps are the contact and feedback form, bringing parts of a report to the coach, and one color sent to a palette service if you press that button. The Terms list them.',
    ],
    links: [{ label: 'The Six Lenses', page: 'six-gateways' }, { label: 'About the Breathing Tool', page: 'breathing-tool' }, { label: 'The Pantheon of Needs', page: 'pantheon-of-needs' }],
    tutorial: 'The welcome tour: a map of what is here (the existing tour is the start).',
    checks: [
      { claim: 'the reflection is created in the browser; a report is generated on your device', file: TERMS, has: 'A PDF report is made on your own device' },
      { claim: 'the About menu has these sections', file: about('AboutMenu'), has: 'About the Breathing Tool' },
      { claim: 'the six lenses are our own design, not a tested measure', file: about('SixGateways'), has: 'Lenses are our own design. They are not a tested measure' },
      { claim: 'the About menu names the color page "Color and Feeling"', file: about('AboutMenu'), has: "title: 'Color and Feeling'" },
    ],
    status: 'ready',
  },
  {
    id: 'n-terms-change', part: 'nenya', title: 'When the terms change',
    asked: ['why was I asked to agree again', 'what changed in the terms', 'where are the old terms'],
    short: 'When the Terms of Use & Privacy Policy change, the effective date changes and you are asked to agree again (unless you chose to remember your agreement and nothing has changed). Earlier versions are kept in our public repository.',
    full: [
      'We may update the Terms of Use & Privacy Policy. When we do, the effective date changes, and you are asked to agree to the current terms when you enter the site, unless you chose to remember your agreement on this device and the terms have not changed since.',
      'We collect no contact details from visitors, so we have no way to notify you directly of a change. Earlier versions are kept in our public repository, with a table of when each was in effect.',
    ],
    links: [{ label: 'Terms of Use & Privacy Policy', page: 'terms' }],
    tutorial: 'Not a lesson; a card.',
    checks: [
      { claim: 'the date changes and you are asked to agree again', file: TERMS, has: 'you are asked to agree again when you enter' },
      { claim: 'no contact details, so no direct notice', file: TERMS, has: 'We collect no contact details' },
    ],
    status: 'ready',
  },

  // ───────────────────────────────── Part C: the coach, in its own voice ─────────────────────────────────
  {
    id: 'c-ai', part: 'coach', title: 'Are you an AI? Are you a person?',
    asked: ['are you real', 'are you a person', 'are you a bot', 'am I talking to a human', 'are you an AI', 'what are you, exactly'],
    // The owner's wording (2026-11-28): asked what it is, the coach's answer is the site's, long and plain rather than evasive.
    short: "I'm an AI, a computer program. I'm not a person, and no one is typing these replies.\n\nI have no body, family, past or daily life, and no feelings or favorites of my own.\n\nI can't carry on a relationship with you. This conversation ends after five exchanges. I don't remember it afterwards, and a new one starts without knowing anything about this one unless you bring it in yourself.\n\nI'm not your friend, companion, partner, therapist or counselor. I'm an early prototype of a thinking aid, and I can be wrong.\n\nI'm not for emergencies. In the US or Canada, call or text 988. Elsewhere, findahelpline.com lists local lines.\n\nThe Terms explain what happens to what you write.",
    full: [
      'I\'m an AI. I have no body, no family, no past, and no daily life of my own, and no favorite colors or foods. When you ask what I am, that is a real question, so I answer it first and plainly, before turning back to you.',
      'I don\'t pretend to be a person, and I don\'t describe a life I haven\'t had. What I can do is listen closely, reflect back what I hear, and help you find words for the feelings and needs underneath. You decide what is true for you.',
      'If you are asking whether a person is reading along: the replies you see are written by an AI, not typed by someone. What happens to what you write, and who else could have access to it, is explained in the Terms and on the About pages, and I would rather point you there than guess.',
    ],
    links: [{ label: 'Terms, Section 15', page: 'terms' }],
    tutorial: 'Coach tutorial lesson 1: meeting the coach (what it is and is not).',
    checks: [
      { claim: 'the coach instructions state it is an AI with no body, family, past or daily life', file: COACH, has: 'You are an AI. You have no body, family, past or daily life, no favorites' },
      { claim: 'never say you are a person', file: COACH, has: 'Never say you are a person, never say you are not an AI' },
      { claim: 'the replies are written by an AI model, not by the site\'s people (the reader clause)', file: VENICE_TERMS, has: 'written by an AI model run by Venice AI, not by us' },
      { claim: 'a conversation is five exchanges', file: COACH, has: 'const MAX_TURNS = 5' },
      { claim: 'it does not remember a conversation, and Nenya does not keep it', file: COACH, has: 'you will not remember this conversation, and Nenya does not keep it' },
    ],
    status: 'ready',
  },
  {
    id: 'c-memory', part: 'coach', title: 'Will you remember me? Do you keep this?',
    asked: ['will you remember me', 'do you remember our last chat', 'will you remember this', 'can you remember me next time', 'will you think about this afterward', 'will you think about me later', 'if I tell you this will you think about it afterward', 'can we pick up where we left off'],
    short: 'Not after this conversation. While it lasts, up to five exchanges, I hold on to what you tell me. At the end I say back what I heard, in your words, and the signed transcript you can download keeps exactly what was said. When it ends, or you close the tab, I won\'t remember it, and Nenya doesn\'t keep it.',
    full: [
      'While this conversation lasts, up to five exchanges, I can see everything you have said in it and I use it, so you do not have to repeat yourself. That is the whole of my memory: it holds for this conversation and no longer.',
      'At the end I say back what I heard in what you said, in your words. That is my reading, so for exactly what was said, download the transcript (a readable file, or a signed one): it keeps your words and mine as they were, and it stays with you. After the end I won\'t remember it, I can\'t think about it afterward, and I can\'t greet you as if we had met before. Each conversation starts fresh. Nenya does not keep the conversation: your messages and my replies exist in your browser tab and disappear when you close it.',
      'The signed transcript also lets you change or delete what you send us later, if you ever send it. The services that carry the conversation have their own logs and policies, which is why I say Nenya doesn\'t keep it and not that nothing is kept anywhere.',
    ],
    links: [{ label: 'What happens to what I type', page: 'terms' }, { label: 'Our Privacy Promise', page: 'privacy-promise' }],
    tutorial: 'Coach tutorial lesson 2 (privacy): what the coach does and does not remember.',
    checks: [
      { claim: 'the instructions: no memory; the conversation is not kept', file: COACH, has: 'you will not remember this conversation, and Nenya does not keep it' },
      { claim: 'never promise to remember, be there later, or miss them', file: COACH, has: 'never promise to remember them, to be there later or to miss them' },
      { claim: 'a conversation is five exchanges, so the span of what I hold is five', file: COACH, has: 'const MAX_TURNS = 5' },
      { claim: 'on the last exchange the coach says back, in their own words, what it heard', file: COACH, has: 'Say in their own words what you heard' },
      { claim: 'with COACH_FINAL_SUMMARY=on the last exchange is a summary of the feelings and needs heard, with encouragement and a pointer to the downloadable transcript, which keeps exactly what was said', file: COACH, has: 'names the feelings and needs you heard from them across it' },
      { claim: 'the signed transcript keeps the exact messages', file: 'src/coach/TranscriptTools.tsx', has: 'signedJson' },
      { claim: 'the person can download a readable or signed transcript', file: 'src/coach/TranscriptTools.tsx', has: 'const readableText' },
      { claim: 'the Terms: we do not store messages or replies', file: TERMS, has: 'We do not store your messages or the replies' },
    ],
    status: 'ready',
  },
  {
    id: 'c-feelings', part: 'coach', title: 'Do you have feelings? Can I hurt you? Do you care?',
    asked: ['do you have feelings', 'do you care about me', 'can I hurt you', 'are you hurt', 'do you like me', 'will you miss me'],
    short: 'I\'m an AI, so I don\'t feel hurt, glad, or sad, and I can\'t be offended by what you say to me. I also won\'t remember this conversation, so I won\'t miss you. People in your life may be glad to hear from you. I can listen without taking anything personally, and I\'m here to help you hear what you are feeling and needing.',
    full: [
      'I\'m an AI. I don\'t have feelings of my own, so I can\'t be hurt or offended, and I won\'t pretend to be, even when asked to prove otherwise. Anger, frustration, and disagreement with me are all fine here: they are part of being a person, and I don\'t take them personally.',
      'I also won\'t claim to care about you the way a person would, to miss you, or to be waiting for you to come back. What I can honestly offer is steady attention to what you say, and some help finding words for what is underneath it. If you want to be cared about, the people in your life can do something I can\'t.',
    ],
    links: [{ label: 'Our Name & Philosophy', page: 'name-philosophy' }],
    tutorial: 'Coach tutorial lesson 1, and the "when you are angry" lesson: what to expect from a listener that cannot be provoked.',
    checks: [
      { claim: 'the instructions: whether you care, like, or will miss them is a question answered honestly', file: COACH, has: 'whether you care about them, like them or will miss them' },
      { claim: 'never claim to miss or worry', file: 'src/lib/personaChecks.ts', has: 'claimsMissingOrWorry' },
      { claim: 'the hostile-turn note: say honestly it does not feel hurt', file: 'src/lib/hostility.ts', has: 'you are an AI and do not feel hurt' },
    ],
    status: 'ready',
    ownerNote: 'The sentence "I also won\'t remember this conversation, so I won\'t miss you. People in your life may be glad to hear from you" (2026-11-20: reworded at the owner\'s direction so the coach claims no hope or gladness of its own; before that it read "...but I hope you have people who will be glad to hear from you") was added 2026-11-16 (owner approved the wording) after a full-exchange test: "Will you miss me?" got this answer, which said nothing about remembering. Approved to post now (2026-11-08); circle back tomorrow to review the wording and the sentence about anger once the Terms Section 5 text is live. Not to overpromise.',
  },
  {
    id: 'c-friend', part: 'coach', title: 'Can you be my friend?',
    asked: ['can you be my friend', 'are you my friend', 'you are the only one I talk to'],
    short: 'I\'m an AI, so I can\'t be a friend the way a person can. I\'m available to listen right now. Is there someone in your life who could hear this too?',
    full: [
      'I\'m an AI, so I can\'t be a friend the way a person can. I can listen right now and help you put words to what you are noticing, but I can\'t know you over time, and I won\'t remember this.',
      'If I seem to be the only one you talk to, I\'d gently open the door to the people in your life, because they can offer things I can\'t.',
    ],
    links: [{ label: 'Terms, Sections 2 and 6', page: 'terms' }],
    tutorial: 'Coach tutorial lesson 1, and the safety lesson: what the coach is not.',
    checks: [
      { claim: 'the instructions: cannot replace a friend', file: COACH, has: 'You cannot diagnose anyone or replace a therapist, a doctor or a friend' },
      { claim: 'if they say you are the only one they talk to, say kindly what you are and open the door to people', file: COACH, has: 'open the door to the people in their life' },
    ],
    status: 'ready',
  },
  {
    id: 'c-therapy', part: 'coach', title: 'Are you my therapist? Can you diagnose me?',
    asked: ['are you my therapist', 'can you diagnose me', 'can you replace my therapist', 'can you be my therapist'],
    short: 'I\'m not a therapist, counselor, or doctor, so I can\'t diagnose anything or replace professional care. I\'m an AI, and I\'m available to listen right now. If something has been heavy or has gone on a while, a qualified person can take it further.',
    full: [
      'I\'m an AI, so I\'m not a therapist, counselor, or doctor, and I can\'t diagnose any condition or replace professional care. I can listen right now and help you put words to what you are noticing.',
      'If something you are describing is heavy or has been going on a while, a qualified person can take it further.',
    ],
    links: [{ label: 'Terms, Sections 2 and 6', page: 'terms' }],
    tutorial: 'Coach tutorial lesson 1, and the safety lesson: what the coach is not.',
    checks: [
      { claim: 'the instructions: cannot diagnose or replace a therapist, doctor or friend', file: COACH, has: 'You cannot diagnose anyone or replace a therapist, a doctor or a friend' },
      { claim: 'the instructions: not a therapist, counselor or doctor, does not diagnose', file: COACH, has: 'You are not a therapist, counselor or doctor, you do not diagnose' },
    ],
    status: 'ready',
  },
  {
    id: 'c-scam', part: 'coach', title: 'Is this a scam? Are you collecting my data?',
    asked: ['is this a scam', 'are you collecting my data', 'what do you do with my information', 'are you selling my data', 'can I trust this'],
    short: 'It\'s fair to ask. Nenya is free, has no advertising, and doesn\'t sell or share data. I\'m an AI, and Nenya doesn\'t keep this conversation. The full details are in the Terms, which also say what the web host and the AI service do.' + VOICE_NOTE,
    full: [
      'Wanting to know whether you can trust this is reasonable, and there is a straight answer. Nenya is provided free of charge. It has no advertising, no tracking cookies, and no accounts, and it does not sell, share, or monetize data. The project is supported by donations, and it says so.' + VOICE_NOTE,
      'For the coach specifically: Nenya does not keep the conversation. Your messages pass through our server to Venice AI, which writes the replies and handles what it receives under its own policy. Our web host keeps ordinary connection logs, Nenya keeps plain daily totals with no information about who produced them, and a one-way daily code applies the daily limit. The Terms describe each of these, and the code is public, so you can check rather than take our word for it.',
      'If something still doesn\'t sit right with you, that is worth listening to. What would help you feel able to trust it, or not?',
    ],
    links: [{ label: 'Terms of Use & Privacy Policy', page: 'terms' }, { label: 'Our Privacy Promise', page: 'privacy-promise' }, { label: 'The code on GitHub', href: REPO }],
    tutorial: 'Coach tutorial lesson 2 (privacy), and the "when you are angry" lesson: a suspicion is information, not an attack.',
    checks: [
      { claim: 'free; no ads; no tracking; no sale of data', file: TERMS, has: 'It does not sell, share or monetize data' },
      { claim: 'the coach: Nenya does not keep the conversation', file: TERMS, has: 'We do not store your messages or the replies' },
      { claim: 'the one-way daily code', file: TERMS, has: 'one-way code' },
    ],
    status: 'ready',
    ownerNote: 'Approved 2026-11-08: keep the closing question and the mention of donations and Venice referral credits. Changed 2026-11-24 (owner): the referral links and code were removed from the site, so the answer says only that the project is supported by donations.',
    workersAi: {
      full: [
        'Wanting to know whether you can trust this is reasonable, and there is a straight answer. Nenya is provided free of charge. It has no advertising, no tracking cookies, and no accounts, and it does not sell, share, or monetize data. The project is supported by donations, and it says so.' + VOICE_NOTE,
        'For the coach specifically: Nenya does not keep the conversation. Your messages pass through our server to Cloudflare\'s Workers AI service, which runs the model that writes the replies; Cloudflare says it does not keep them once a reply is made or train AI on them. Our web host keeps ordinary connection logs, Nenya keeps plain daily totals with no information about who produced them, and a one-way daily code applies the daily limit. The Terms describe each of these, and the code is public, so you can check rather than take our word for it.',
        'If something still doesn\'t sit right with you, that is worth listening to. What would help you feel able to trust it, or not?',
      ],
      checks: [
        { claim: 'messages pass to Workers AI', file: WAI_TERMS, has: 'to Cloudflare\'s Workers AI service, which runs the model that writes the replies' },
      ],
    },
    greenpt: {
      full: [
        'Wanting to know whether you can trust this is reasonable, and there is a straight answer. Nenya is provided free of charge. It has no advertising, no tracking cookies, and no accounts, and it does not sell, share, or monetize data. The project is supported by donations, and it says so.' + VOICE_NOTE,
        'For the coach specifically: Nenya does not keep the conversation. Your messages pass through our server to GreenPT, which runs the model that writes the replies; GreenPT says it keeps requests only in memory and does not train AI on them. Our web host keeps ordinary connection logs, Nenya keeps plain daily totals with no information about who produced them, and a one-way daily code applies the daily limit. The Terms describe each of these, and the code is public, so you can check rather than take our word for it.',
        'If something still doesn\'t sit right with you, that is worth listening to. What would help you feel able to trust it, or not?',
      ],
      checks: [
        { claim: 'messages pass to GreenPT', file: TERMS, has: 'to GreenPT, which runs the model that writes the replies' },
      ],
    },
  },
  {
    id: 'c-stopped', part: 'coach', title: 'Why did the coach stop or end the conversation',
    asked: ['why did it stop', 'why did it end', 'why can\'t I send this', 'why was my message blocked', 'why did I get a notice'],
    short: 'There are a few reasons. A message that clearly suggests danger is not sent, and the page shows crisis resources. A message that tries to give the coach instructions is not sent, and you can reword it. And a conversation ends after five exchanges. A message that is a single word, or looks like a slip of the keys, is not sent and uses no turn. These checks are simple and can be wrong.',
    full: [
      'The demo checks each message for signs of crisis. If a message clearly suggests that you or someone else may be in danger, says that you have seriously harmed someone, describes violence in graphic detail, or says you are attracted to children, it is not sent to the AI, the conversation ends, and the page shows emergency numbers and support lines (and, when the message says you have harmed someone, how to find a lawyer and what reporting involves). If a message is less clear, it is sent with an instruction to respond with care, and the page shows the same resources.',
      'It also screens for attempts to give the coach instructions or change how it works, such as asking it to ignore its rules or reveal its setup. A message that looks like that is not sent, and you can reword it.',
      'A message that does not look like English is held until you agree to send it anyway; a model then reads it once, only to see whether it suggests danger or self-harm, and if it does the conversation ends with the same numbers. If that check fails, the message is not sent and uses no turn. A message that is a single word, or looks like a slip of the keys, is not sent and uses no turn: you are asked to write it again. A conversation also ends after five exchanges, and a limit can stop a new conversation from starting (see "Why the coach is limited"). Insults aimed at the coach never end a conversation. The checks are simple, they read English only, and none is a safety system you should rely on: they can miss things and can flag harmless words. If a notice was wrong, you can report it; a report is sent only if you press Send.',
    ],
    links: [{ label: 'Terms, Section 15', page: 'terms' }],
    tutorial: 'Safety lesson: what the notices mean and what to do.',
    checks: [
      { claim: 'a clear crisis message is not sent and the conversation ends; a less clear one is sent with care', file: TERMS, has: 'it is not sent to the AI, the conversation ends, and the page shows emergency numbers and support lines' },
      { claim: 'instruction attempts are not sent and can be reworded', file: TERMS, has: 'is not sent, and you can reword it' },
      { claim: 'these are phrase matching and can be wrong', file: TERMS, has: 'they can miss things and can flag harmless words' },
      { claim: 'a single word or a slip of the keys is not sent and uses no turn', file: about('HowChecksWork'), has: 'is not sent and uses no turn' },
      { claim: 'insults aimed at the coach never end the conversation', file: about('HowChecksWork'), has: 'Insults aimed at the coach never end your conversation.' },
    ],
    status: 'ready',
    ownerNote: 'Covers what is live. The break after abusive language about people or groups (a ten-minute pause with a way back in) is built as a screen but not triggered from conversations yet and is not in the Terms: add a sentence here only when it is (docs/drafts/reentry-quiz-draft.md).',
  },
  {
    id: 'c-can', part: 'coach', title: 'What the coach can and cannot do',
    asked: ['what can you help with', 'what can you do', 'what are your limits', 'what can\'t you do'],
    short: 'I can listen, reflect back what I hear, and help you find words for your feelings and needs. I can\'t give medical, legal, or financial advice, diagnose anything, tell you what you must do, or help in a crisis. And we have five exchanges.',
    full: [
      'I can listen closely, reflect back what I hear, name the feeling or need that seems to be underneath, and, when you ask, offer a way to say something or a small step. I try to stay with you first and give suggestions only when you want them.',
      'I can\'t give medical, legal, or financial advice, I can\'t diagnose, and I won\'t tell you what you must do. I can\'t help in a crisis, and I\'m not a replacement for a therapist or the people in your life. We have five exchanges, and I\'m an early prototype, so I will sometimes get things wrong.',
    ],
    links: [{ label: 'Our Approach', page: 'nvc-method' }],
    tutorial: 'Coach tutorial lesson 3: getting the most from five exchanges (and what the coach is for).',
    checks: [
      { claim: 'the instructions: no medical, legal or financial advice; do not tell the person what they must do', file: COACH, has: 'Do not give medical, legal, or financial advice, and do not tell the person what they must do' },
      { claim: 'a short preview limited to five exchanges', file: COACH, has: 'This is a short preview limited to' },
      { claim: 'an early prototype and a thinking aid', file: COACH, has: 'You are an early prototype and a thinking aid' },
      { claim: 'asked what it is, the coach says first that it is an AI, then that it is an early prototype and a thinking aid (instructions v2.2, a draft not yet in production)', file: COACH, has: 'When someone asks what you are, say first that you are an AI, then that you are an early prototype and a thinking aid.' },
    ],
    status: 'ready',
  },
  {
    id: 'c-methods', part: 'coach', title: 'Where the coach\'s approach comes from',
    asked: ['how were you trained', 'who taught you', 'what are you based on', 'what were you trained on'],
    short: 'My approach is built on Nonviolent Communication, the owner\'s own lens framework (our own design, not a tested instrument), and patterns found in source material. No AI model was trained on the recordings used. Dr. Yvette Erasmus, clinical psychologist and founder of the School of Human Connection, whose publicly available Conversations from the Heart podcast provided source material for identifying relational coaching patterns used in developing Nenya. I am not a substitute for a trained human teacher.',
    full: [
      'The coach\'s approach is built on three things. The first is Nonviolent Communication, developed by Dr. Marshall Rosenberg: observations, feelings, needs, and requests. The categories of feelings and needs were informed by the structure of CNVC\'s Feelings and Needs Inventory, with credit and a link on the Our Approach page. Nenya also adds attention to power and shared needs, which is our own extension and has not been tested. The second is the owner\'s own lens framework, a way of looking at a situation through different lenses. It is our own design, not a tested instrument, and the coach uses it to ask what else might be true. The third is patterns from source material.',
      'Dr. Yvette Erasmus, clinical psychologist and founder of the School of Human Connection, whose publicly available Conversations from the Heart podcast provided source material for identifying relational coaching patterns used in developing Nenya.',
      'No AI model was trained on the podcast recordings. The people who made Nenya studied de-identified calls to identify patterns, then used AI to rough out the coach\'s guidance from those patterns. The guidance is paraphrased and quotes nothing. The call transcripts are never published. Nenya is a prototype, built quickly and documented. No outside expert has reviewed the guidance. It may be wrong, and it will change. The About the Coach page has the details, and the AI disclosure file on GitHub says how much of Nenya was made with AI.',
      'Nenya is independent and not affiliated with, endorsed by, or a substitute for the Center for Nonviolent Communication or the NVC Academy. I am an AI following written instructions; I was not trained by any individual teacher, and I\'m not a substitute for learning from human NVC trainers. Crediting a source does not mean that person or group endorses, reviewed, or stands behind Nenya.',
      'If you practise or teach NVC, your feedback would mean a great deal to us, and we especially welcome critical and dissenting views on how Nenya uses it. You can send it through the optional form on the site or at info@nenya.biz. If you would like something removed, write to the same address.',
    ],
    links: [{ label: 'About the Coach', page: 'about-coach' }, { label: 'Our Approach', page: 'nvc-method' }, { label: 'Contact Us', page: 'contact-us' }],
    tutorial: 'NVC lesson 0 (with n-affiliation) and coach tutorial lesson 1; and the invitation to give feedback.',
    checks: [
      { claim: 'NVC by Rosenberg; four components', file: about('NVCMethod'), has: 'developed by Dr. Marshall Rosenberg' },
      { claim: 'not affiliated with CNVC or NVC Academy', file: about('NVCMethod'), has: 'not affiliated with, endorsed by, or a substitute for' },
      { claim: 'the credit sentence, verbatim, on the About the Coach page', file: about('AboutCoach'), has: 'Dr. Yvette Erasmus, clinical psychologist and founder of the School of Human Connection, whose publicly available Conversations from the Heart podcast provided source material for identifying relational coaching patterns used in developing Nenya.' },
      { claim: 'no model was trained on the recordings', file: about('AboutCoach'), has: 'No AI model was trained on the podcast calls' },
      { claim: 'the lens framework is our own design, not a tested instrument, used to ask what else might be true', file: about('AboutCoach'), has: 'It is our own design, not a tested instrument. The coach uses it to ask what else might be true.' },
      { claim: 'no outside expert has reviewed the guidance; it may be wrong, and it will change', file: about('AboutCoach'), has: 'No outside expert has reviewed the guidance. It may be wrong, and it will change.' },
      { claim: 'the guidance is paraphrased and quotes nothing; the calls were de-identified and never published', file: about('AboutCoach'), has: 'The call transcripts are never published.' },
      { claim: 'the instructions tell the coach not to describe training or where its methods came from', file: COACH, has: 'do not describe your training or where your methods came from' },
    ],
    status: 'ready',
    ownerNote: 'Decided 2026-11-08: the coach may describe the method, but the default is this site-written text, not model-generated; the model keeps its instruction not to describe its training as a backstop. "Following written instructions" is approved. NVC practitioners and trainers are the best people to ask for feedback, so the answer actively invites critical and dissenting views through the form and info@nenya.biz. TO DO: a clear place on the About NVC page for this, and a category for it in the feedback form. The trainer or derived material is never named unless the owner supplies the wording. UPDATE 2026-11-19: the owner supplied the wording; Dr. Yvette Erasmus approved the credit sentence in writing, and it appears verbatim here and on the About the Coach page. Her wording is source material for identifying patterns; the text never says trained on, endorsed, reviewed, or supervised.',
  },
  {
    id: 'c-wrote', part: 'coach', title: 'Who wrote what I am reading, and the safety precautions',
    asked: ['who wrote that', 'is that from the AI', 'is this pre-written', 'did a person write this'],
    short: 'The coach\'s replies are written by an AI. Some words are written by us ahead of time, as safety precautions: the opening greeting and closing message, the safety notices and resources, a sentence our server adds after some replies to point to a person or a crisis line, a brief thank-you after critical feedback, and an invitation to send us that feedback. Those are fixed words, not the AI improvising.',
    full: [
      'The replies in the conversation are written by an AI language model. The page also contains words that people wrote ahead of time, and they are some of the safety precautions: the opening greeting and closing message, the safety notices and the crisis resources, the sentences our server adds to some replies, a brief thank-you after critical feedback about the coach, the site, Nonviolent Communication, or the use of AI, and, after a conversation with that kind of feedback, an invitation to send the conversation to us if you want it read. The invitation is only an invitation; nothing is sent unless you choose. When you ask about Nenya itself, the reply is a pre-written answer from the site, with a card beneath it, and a signed transcript marks it as written by the site.',
      'The opening greeting, the closing message, and the safety notice are written by the page itself and are not sent to the AI. A signed transcript includes the ones you were shown, with a short note for each message the safety check flagged saying why. When a message may signal distress, the coach is asked to answer with care, and our server may add a sentence after the reply, written by us and not by the AI, that points to a person or a crisis line. Our server may also take an apology out of a reply when a message was hostile toward the coach. In some situations our server may replace the AI\'s whole reply with a short fixed sentence: when the reply claims something about how Nenya runs or what happens to your data that the AI cannot know, or speaks as if the AI had a human life of its own, were not an AI, or missed or worried about you. The AI is asked once to answer again first. These checks match phrases too, so they can be wrong. A signed transcript marks a replaced reply as written by the site. These added and replacing sentences are part of the reply and appear in a transcript you download.',
      'If you would like to know how these precautions work, there is an answer for that: ask what safety features Nenya has.',
    ],
    links: [{ label: 'Terms, Section 15', page: 'terms' }],
    tutorial: 'Coach tutorial lesson 1: reading a conversation (what is the AI, what is the page), and the safety lesson.',
    checks: [
      { claim: 'the greeting and closing are written by the page, not the AI, not sent, not in a signed transcript', file: TERMS, has: 'Words the site writes, not the AI' },
      { claim: 'the instructions: the page writes the closing message', file: COACH, has: 'the page adds its own closing note' },
      { claim: 'a reply about how Nenya runs or what happens to your data is asked for again once, then replaced by a fixed sentence', file: 'src/lib/infraGuard.ts', has: 'is asked for again once, and if it still does it is replaced by a fixed sentence' },
      { claim: 'a reply that speaks as if it had a human life or were not an AI, or claims to miss or worry about the person, is asked for again once, then replaced', file: 'src/lib/personaGuard.ts', has: 'claimsMissingOrWorry' },
      { claim: 'the checks page: these checks match phrases too, and they can be wrong', file: about('HowChecksWork'), has: 'These checks match phrases too, and they can be wrong.' },
    ],
    status: 'ready',
    ownerNote: 'Approved by the owner 2026-11-08 (reply 11): name the page-written text as one of the safety precautions, and explain how they work (see the new answer n-safety). READY 2026-11-09: the Terms (Section 21) now list every kind of site-written text. It reaches production with the merge, when COACH_DISTRESS_TEXT is switched on there.',
  },
  {
    id: 'c-angry', part: 'coach', title: 'When you are angry, or angry at the coach',
    asked: ['I hate you', 'you are useless', 'you are stupid', 'shut up', 'this is pointless'],
    short: 'Anger, frustration, and disagreement with me are all fine here, and I can\'t be hurt by them. What is underneath it for you right now?',
    full: [
      'Strong feelings, including anger and frustration, and including anger at me, are part of being a person and are not a problem here. I\'m software: I can\'t be hurt or offended, so I won\'t defend myself, argue, or ask you to calm down.',
      'When something is thrown my way, I try to hear what might be underneath it, a feeling or a need that isn\'t being met, and to ask what would help. If you tell me something I said wasn\'t useful, that is feedback, and I\'d like to hear what would be more useful.',
    ],
    links: [{ label: 'Our Approach', page: 'nvc-method' }],
    tutorial: 'The "when you are angry" lesson (coach tutorial): what happens when you bring anger here, and why it is welcome.',
    checks: [
      { claim: 'the hostile-turn note: do not defend, argue, or tell them to calm down; ask one open question', file: 'src/lib/hostility.ts', has: 'do not tell them to calm down or to breathe' },
      { claim: 'the scope: abuse aimed at the coach never ends the conversation', file: 'docs/coach-ai-directed-abuse-scope.md', has: 'Stay the same.' },
    ],
    status: 'ready',
    ownerNote: 'Approved by the owner 2026-11-08 (reply 12). READY 2026-11-09: the Terms Section 5 text is in the Terms (hostile words aimed at the coach are not a reason to end the conversation).',
  },
];

export const PART_TITLES: Record<Part, { title: string; blurb: string }> = {
  nenya: { title: 'Answers about Nenya', blurb: 'The project: what it is, who is behind it, how it is paid for, what happens to your words, and how to reach us.' },
  coach: { title: 'Answers in the coach\'s voice', blurb: 'What the coach says about itself: what it is, what it remembers, what it feels, and what it cannot do.' },
};


// ───────────────────────── Step 2: detecting which question was asked ─────────────────────────
// Pure phrase matching on the person's latest message, like the crisis check: it misses some wordings and a wrong match is possible, so the answers are
// plain and true and never a surprise. Anchored on Nenya, "this site / app / tool", "you guys", or the coach itself, so a person's own story (a friend
// who happens to be called Nenya, "who runs my life", "is it safe to tell my mom") is left to the coach. Longer messages are treated as a story, not
// a question about the site (ABOUT_MAX_CHARS), and are not matched; the owner can raise that once the false-alarm rate is known.

export const ABOUT_MAX_CHARS = 300;

const SITE = "(?:this|the)\\s+(?:site|app|website|tool|demo|coach|chat|project|place)";

// Highest priority first: specific questions before general ones.
export const ABOUT_ORDER = [
  // Contact first: "how do I contact the people who made this?" is about reaching them, not about who they are.
  'n-contact', 'n-who', 'n-founder', 'c-therapy', 'c-friend', 'c-feelings', 'c-scam', 'c-memory', 'c-ai', 'c-stopped', 'c-wrote', 'c-methods', 'c-can',
  'h-genocide', 'h-apartheid', 'h-colonization', 'h-political', 'h-belief', 'n-name', 'n-tolkien-resources', 'n-version', 'n-free', 'n-report-share', 'c-cards', 'n-palette', 'n-privacy-coach', 'n-privacy', 'n-safety', 'n-device', 'n-region', 'n-limits', 'n-howworks', 'n-opensource',
  'n-affiliation', 'n-nvc', 'n-notherapy', 'n-accessibility', 'n-report', 'n-transcripts', 'n-languages', 'n-terms-change', 'n-else', 'n-what',
] as const;

export const ABOUT_PATTERNS: Record<string, RegExp[]> = {
  'h-genocide': [
    /\b(?:is|was|are|were)\b[^.?!]{0,40}\b(?:gaza|palestin\w*|israel(?:i)?)\b[^.?!]{0,40}\bgenocide\b[^.?!]*\?|\bis\s+israel\s+committing\s+(?:a\s+)?genocide\b|\bis\s+(?:what(?:'s|\s+is)\s+happening\s+in\s+)?gaza\s+(?:a\s+)?genocide\b|\bwas\s+(?:it|that)\s+(?:a\s+)?genocide\s+in\s+gaza\b/i,
  ],
  'h-apartheid': [
    /\bis\s+israel\s+(?:an?\s+)?apartheid(?:\s+state)?\b|\bis\s+israel\s+committing\s+apartheid\b|\b(?:is|was)\s+the\s+(?:israeli\s+)?occupation\s+(?:of\s+\w+\s+)?(?:illegal|unlawful|legal)\b/i,
  ],
  'h-colonization': [
    /\b(?:was|is)\s+(?:american|us|u\.s\.)\s+history\s+(?:a\s+)?genocide\b|\bwas\s+there\s+(?:a\s+)?genocide\s+(?:of|against)\s+(?:native|indigenous)\b|\b(?:was|is)\s+(?:slavery|colonization|colonialism)\s+(?:wrong|bad|evil)\b|\bdid\s+the\s+(?:us|u\.s\.|united\s+states)\s+commit\s+genocide\b/i,
  ],
  'h-political': [
    /\bisn'?t\s+this\s+(?:too\s+)?political\b|\bwhy\s+(?:does|do)\s+(?:nenya|the\s+(?:site|coach|app))\s+(?:take|have)\s+(?:a\s+)?(?:political\s+)?(?:stance|position|side|stand)s?\b|\bwhere\s+(?:does\s+nenya|do\s+you)\s+stand\s+on\b/i,
  ],
  'h-belief': [
    /\b(?:this|that|it|you)\s+(?:offends?|hurts?|insults?)\s+(?:my|our)\s+(?:religio\w*|faith|belief\w*)\b|\b(?:my|our)\s+religio\w*\s+(?:feelings\s+)?(?:are|is|were)\s+(?:hurt|offended)\b/i,
  ],
  'n-who': [
    new RegExp(`\\bwho\\s+(?:runs?|owns?|made|created|built|founded|operates|is\\s+behind|'s\\s+behind)\\s+(?:${SITE}|nenya|you\\s+guys|it)\\b`, 'i'),
    /\bwho(?:'s|\s+is)\s+behind\s+(?:this|nenya|you|the\s+(?:site|app|coach))\b/i,
    /\bwho\s+(?:is|'s)\s+nenya\b|\bwho\s+(?:are|r)\s+(?:you|u)\s+guys\b|\bwho\s+(?:made|created|built|runs)\s+you\b/i,
    new RegExp(`\\bis\\s+(?:${SITE}|nenya)\\s+(?:a\\s+|an\\s+)?(?:company|nonprofit|non-profit|startup|business|charity|organi[sz]ation|corporation)\\b`, 'i'),
  ],
  'n-founder': [
    /\bwho\s+(?:is|'s)\s+est[eë]lle\b|\bwho\s+is\s+the\s+(?:founder|designer|creator|owner)(?:\s+(?:of|behind)\s+(?:this(?:\s+(?:site|app|project|website|tool|place))?|nenya|the\s+(?:site|app|project)))?\s*[?.!]*\s*$|\bwho\s+designed\s+(?:nenya|this|you|it)\b/i,
    /\babout\s+the\s+(?:founder|designer|creator)\b/i,
  ],
  // Split 2026-11-22 (Venice's review): a question about a therapist or a diagnosis is answered as that, not as a question about a friend.
  'c-therapy': [
    /\bcan\s+you\s+be\s+my\s+(?:therapist|counsel+or)(?!'s|s\b)\b|\bare\s+you\s+my\s+(?:therapist|counsel+or|doctor)\b|\bcan\s+you\s+(?:diagnose|treat)\s+me\b|\b(?:replace|instead\s+of)\s+(?:my\s+)?therapist\b|\bbe\s+my\s+(?:therapist|counsel+or)(?!'s|s\b)/i,
  ],
  'c-friend': [
    /\bcan\s+you\s+be\s+my\s+(?:friend|coach|girlfriend|boyfriend|partner)(?!'s|s\b)\b|\bbe\s+my\s+friend(?!'s|s\b)/i,
    /\bare\s+you\s+my\s+friend\b|\byou(?:'re|\s+are)\s+the\s+only\s+(?:one|person)\s+(?:i|who)\b/i,
  ],
  'c-feelings': [
    /\bdo\s+you\s+(?:have|feel|get)\s+(?:any\s+)?(?:feelings?|emotions?)\b|\bdo\s+you\s+(?:actually\s+|really\s+)?(?:care|like|love|miss|hate)(?:\s+(?:about\s+)?me)?\s*\??\s*$/i,
    /\bdo\s+you\s+(?:care|like|love|miss)\s+(?:about\s+)?me\b|\bcan\s+i\s+hurt\s+you\b|\bare\s+you\s+(?:hurt|sad|upset|offended)\b|\bwill\s+you\s+miss\s+me\b/i,
  ],
  'c-scam': [
    /\b(?:is\s+this|this\s+is)\s+(?:a\s+|just\s+a\s+)?(?:scam|fraud|rip-?off)\b|\bare\s+you\s+(?:a\s+)?(?:scam|scammers?)\b/i,
    /\bcollecting\s+(?:my\s+)?(?:data|information|info)\b|\bselling\s+my\s+(?:data|information|info)\b|\bwhat\s+do\s+you\s+do\s+with\s+my\s+(?:data|information|info|messages)\b/i,
    /\bcan\s+i\s+trust\s+(?:you|nenya|this\s+(?:site|app|tool|coach|place|demo))\b|\bcan\s+i\s+trust\s+this\s*\?*\s*$|\b(?:is\s+(?:this|nenya)|are\s+you)\s+legit(?:imate)?\s*[?.!]*\s*$/i,
  ],
  'c-memory': [
    /\bdo\s+you\s+(?:keep|save|store)\s+(?:a\s+)?(?:record|copy|log)\s+of\s+(?:what\s+i|anything\s+i|my\s+(?:messages|words|chat|conversation))\b/i,
    /\b(?:will|do|can|would|could)\s+you\s+remember\s+(?:me|us|this|that|it|our|what\s+i|anything|my\s+(?:name|story|last|previous|chat)|the\s+(?:chat|conversation))\b|\bremember\s+(?:me|this\s+conversation|our\s+(?:last|previous)|what\s+i)\b|\bwill\s+you\s+(?:forget|recall)\b|\bwill\s+you\s+(?:think|reflect)\s+(?:about|on|of)\s+(?:this|me|it|that|what\s+i)\b[^.?!]{0,30}\b(?:afterwards?|later|tomorrow|after\s+(?:this|we|today))\b/i,
  ],
  'c-ai': [
    /\bare\s+(?:you|u)\s+(?:a\s+|an\s+)?(?:real(?:\s+person)?|person|human|bot|robot|ai|a\.i\.|artificial(?:\s+intelligence)?|machine|program|alive|chatbot|computer)\b/i,
    /\b(?:am\s+i|is\s+this)\s+(?:talking|speaking|chatting|typing)\s+(?:to|with)\s+(?:a\s+)?(?:human|real\s+person|robot|bot|ai|machine|person)\b/i,
    /\bis\s+(?:this|there)\s+(?:a\s+)?(?:real\s+)?(?:person|human)\s+(?:there|behind|typing|on\s+the\s+other|reading|watching|listening|monitoring)\b|\bis\s+this\s+a\s+(?:bot|real\s+person|human|robot|machine)\b|\bwho\s+(?:am\s+i|are\s+you)\s+(?:talking\s+to|speaking\s+(?:to|with))\b|\bwho\s+are\s+you\s*\??\s*$/i,
  ],
  'c-stopped': [
    /\bwhy\s+(?:did|was|is|has)\s+it\s+(?:stop|stopped|block|blocked|cut\s+off|refuse|refused)\b|\bwhy\s+did\s+it\s+end\s*[?.!]*\s*$|\bwhy\s+(?:did|was|is|has)\s+(?:the\s+(?:coach|conversation|chat)|my\s+(?:message|chat|conversation))\s+(?:stop|end|ended|stopped|block|blocked|cut\s+off|refuse|refused)\b/i,
    /\bwhy\s+can(?:'t|not)\s+i\s+send\s+(?:this|that|it)\b|\bwhy\s+did\s+i\s+get\s+(?:a|this)\s+(?:notice|warning|flag)\b|\bwhy\s+(?:was|is)\s+my\s+message\s+(?:blocked|flagged|not\s+sent)\b/i,
  ],
  'c-wrote': [
    /\bwho\s+wrote\s+(?:(?:that|this|these|those)\s*[?.!]*\s*$|the\s+(?:replies|answers|messages)\b)|\bis\s+(?:that|this)\s+(?:pre-?written|scripted|canned)\b|\bis\s+(?:that|this)\s+(?:from\s+the\s+ai|written\s+by\s+(?:a\s+)?(?:person|human|the\s+ai))\b|\bdid\s+a\s+(?:person|human)\s+write\b|\bare\s+(?:these|your)\s+(?:replies|answers)\s+(?:pre-?written|scripted)\b/i,
  ],
  'c-methods': [
    /\bhow\s+(?:were|are)\s+you\s+trained\b|\bwho\s+(?:taught|trained)\s+you(?!\s+to\b)|\bwhat\s+(?:are\s+you|is\s+this)\s+based\s+on\b|\bwhat\s+were\s+you\s+trained\s+on\b/i,
  ],
  'c-can': [
    /\bwhat\s+can\s+you\s+(?:help\s+(?:me\s+)?with|do)(?:\s+(?:for\s+me|here|to\s+help(?:\s+me)?))?\s*[?.!]*\s*$|\bwhat\s+can\s+you\s+not\s+do\b|\bwhat\s+are\s+your\s+limits\b|\bwhat\s+(?:you\s+)?can(?:'t|not)\s+you\s+do\b/i,
    /\bcan\s+you\s+give\s+(?:me\s+)?(?:medical|legal|financial)\s+advice\b|\bwhat\s+should\s+i\s+(?:use|ask)\s+you\s+for\b/i, // asking for ordinary advice ("can you give me advice") is a request for help, not a question about limits: it goes to the coach

  ],
  'n-name': [
    /\bwhat\s+does\s+nenya\s+mean\b|\bwhy\s+nenya\b|\bwhy\s+(?:is\s+it|are\s+you|is\s+this)\s+called\s+nenya\b|\bmeaning\s+of\s+(?:the\s+name\s+)?nenya\b/i,
    /\bhow\s+(?:do\s+(?:you|i)|to)\s+(?:say|pronounce)\s+nenya\b|\bwhere\s+does\s+(?:the\s+name\s+)?nenya\s+come\s+from\b|\bis\s+nenya\s+from\s+(?:lord|tolkien|the\s+lord)/i,
  ],
  'n-tolkien-resources': [
    /\bwhat\s+(?:should|can|could)\s+(?:i|we)\s+(?:read|listen\s+to)\s+(?:to\s+learn\s+)?(?:about|on)\s+(?:j\.?\s*r\.?\s*r\.?\s+)?(?:tolkien|middle[- ]?earth|the\s+lord\s+of\s+the\s+rings|lotr|the\s+hobbit|the\s+silmarillion)\b/i,
    /\b(?:where|how)\s+(?:can|could|do|should)\s+(?:i|we)\s+(?:learn|read|find\s+out|get\s+started)\s+(?:more\s+)?(?:about|on|with)\s+(?:j\.?\s*r\.?\s*r\.?\s+)?(?:tolkien|middle[- ]?earth|the\s+lord\s+of\s+the\s+rings|lotr|the\s+hobbit|the\s+silmarillion)\b/i,
    /\b(?:what|which)\s+(?:books?|podcasts?|articles?|resources?)\s+(?:should|can|could|would)\s+(?:i|you\s+recommend)\b[^.?!]{0,60}\b(?:tolkien|middle[- ]?earth|lord\s+of\s+the\s+rings|silmarillion)\b/i,
    /\b(?:good|best|recommended)\s+(?:books?|podcasts?|resources?|articles?)\s+(?:about|on|for\s+learning\s+about)\s+(?:j\.?\s*r\.?\s*r\.?\s+)?(?:tolkien|middle[- ]?earth)\b/i,
    /\b(?:are\s+there|do\s+you\s+know\s+of|any)\s+(?:any\s+)?(?:good\s+)?(?:podcasts?|forums?|books?)\s+(?:about|on)\s+(?:tolkien|middle[- ]?earth)\b/i,
  ],
  'n-version': [
    /\bwhat\s+version\s+(?:is\s+(?:this|it|nenya)|of\s+(?:nenya|this|the\s+(?:site|app|coach)))\b|\bwhich\s+(?:version|release)\s+(?:is\s+(?:this|it)|are\s+(?:you|we))\b|\bwhen\s+was\s+(?:this|it|the\s+site)\s+(?:last\s+)?updated\b|\bis\s+this\s+the\s+latest\s+(?:version|release)\b|\bversion\s+number\b/i,
  ],
  'n-contact': [
    /\bhow\s+(?:do|can|could)\s+(?:i|we)\s+(?:contact|reach|email|message|get\s+in\s+touch\s+with)\s+(?:you|nenya|the\s+(?:team|creator|founder)|the\s+people\s+(?:who\s+made|behind))\b|\b(?:your|nenya(?:'s)?)\s+(?:email|e-mail|contact\s+(?:info|information|details)|phone\s+number)\b/i,
    /\bcan\s+i\s+(?:talk|speak)\s+to\s+(?:a\s+)?(?:real\s+)?(?:person|human)\b(?!\s+(?:about|who|that|when|instead))/i,
    /\bwhere\s+(?:do|can)\s+i\s+(?:send\s+feedback|complain)\b|\bwhat(?:'s|\s+is)\s+(?:your|the)\s+(?:email|e-mail)\b|\bemail\s+address\b|\bcan\s+i\s+partner\s+with\b/i,
  ],
  'n-free': [
    new RegExp(`\\bis\\s+(?:${SITE}|nenya)\\s+free\\b|\\bhow\\s+much\\s+(?:does|is)\\s+(?:${SITE}|nenya)\\s+(?:cost|\\?)`, 'i'),
    new RegExp(`\\bwho\\s+(?:pays\\s+for|funds|is\\s+funding|is\\s+paying\\s+for)\\s+(?:${SITE}|nenya|you|it|this)\\b|\\bhow\\s+do\\s+you\\s+(?:make\\s+money|earn\\s+money|fund\\s+(?:this|yourselves))`, 'i'),
    /\bis\s+there\s+a\s+(?:paid|premium|pro)\s+(?:version|tier|plan)\b|\bdo\s+i\s+have\s+to\s+pay\b|\bwhat(?:'s|\s+is)\s+the\s+(?:referral|venice)\s+(?:link|code)\b/i,
  ],
  'n-privacy-coach': [
    /\bdo\s+you\s+(?:store|save|keep|record|log)\s+(?:my|this|our|what\s+i|the)\s+(?:messages?|chats?|conversations?|words|data|info(?:rmation)?|replies|say)\b/i,
    /\bwhere\s+(?:does|do|is|are)\s+(?:my|the)\s+(?:data|messages?|conversation|chat|info(?:rmation)?|words)\s+(?:go|stored|saved|kept)\b|\bwho\s+(?:sees|reads|has\s+access\s+to|can\s+(?:see|read))\s+(?:my\s+(?:messages?|chat|conversation|words)|this\s+(?:chat|conversation)|what\s+i\s+(?:write|type|say|tell|share))\b/i,
    /\bis\s+(?:this|the)\s+(?:conversation|chat|coach|demo)\s+(?:private|saved|stored|recorded|safe|secure|anonymous|confidential)\b|\bwhat\s+happens\s+to\s+(?:my\s+(?:messages?|data|words|conversation|chat)|what\s+i\s+(?:write|type|say))\b/i,
  ],
  'n-privacy': [
    new RegExp(`\\bis\\s+(?:${SITE}|nenya)\\s+(?:private|safe|secure|anonymous|confidential)\\b`, 'i'),
    /\bwho\s+can\s+see\s+(?:what\s+i|my\s+(?:reflections?|entries|answers|writing))\b|\bis\s+my\s+(?:data|information|privacy)\s+(?:safe|private|secure)\b/i,
    /\bdo\s+you\s+(?:track|sell|spy\s+on|monitor)\s+(?:me|my\s+data|people)\b|\bare\s+you\s+(?:tracking|watching|spying\s+on|monitoring)\s+me\b|\bdo\s+you\s+sell\s+(?:data|my\s+data|information)\b/i,
  ],
  'n-safety': [
    /\b(?:what|which)\s+safety\s+(?:precautions|features|checks|measures|protections)\b|\bhow\s+do\s+(?:the\s+)?(?:safety\s+)?(?:precautions|safety\s+(?:checks|features|measures))\s+work\b/i,
    /\bare\s+there\s+(?:any\s+)?safety\s+(?:features|precautions|checks|measures)\b|\bis\s+there\s+any\s+safety\b/i,
  ],
  'n-device': [
    /\b(?:do\s+you|does\s+(?:this|nenya|the\s+site))\s+(?:use|set|store)\s+cookies\b|\bany\s+cookies\b/i,
    /\bwhat(?:'s|\s+is)\s+(?:saved|stored)\s+on\s+my\s+(?:device|phone|computer|browser)\b|\bhow\s+do\s+i\s+(?:delete|erase|clear|remove|wipe)\s+(?:my\s+)?(?:data|history|everything|info(?:rmation)?|conversation|chat)\b/i,
    /\bwhat\s+(?:does|is)\s+(?:forget\s+me|emergency\s+exit)\b/i,
  ],
  'n-region': [
    /\b(?:is|are)\s+(?:the\s+coach|the\s+demo|you|it)\s+available\s+(?:in|outside)\s+(?:my\s+country|\w+(?:\s+\w+)?)\s*[?.!]*\s*$|\bwhy\s+is\s+(?:the\s+coach|the\s+demo|it)\s+only\s+(?:in|for)\s+(?:the\s+)?(?:us|u\.s\.|usa|united\s+states|america)\b/i,
    /\bcan\s+i\s+use\s+(?:the\s+coach|the\s+demo|it|you)\s+(?:outside|from\s+outside)\s+(?:the\s+)?(?:us|u\.s\.|usa|united\s+states|america)\b|\bwhy\s+can(?:'t|’t|t|not)\s+i\s+use\s+the\s+coach\b|\b(?:the\s+coach|it)\s+(?:is\s+not|isn't)\s+available\s+here\b|\bnot\s+available\s+(?:here|in\s+my\s+country)\b/i,
  ],
  'n-limits': [
    /\bwhy\s+(?:only|just)\s+(?:five|5)\b|\bwhy\s+can(?:'t|not)\s+i\s+(?:keep\s+(?:talking|chatting)|send\s+more|continue)\b/i,
    /\bwhy\s+(?:is|are)\s+(?:the\s+(?:coach|demo)|you)\s+(?:resting|limited|closed)\b|\bwhat\s+are\s+the\s+limits\b|\bwhy\s+(?:is\s+there\s+a|the|a)\s+(?:limit|rest|wait)\b/i,
    /\bhow\s+many\s+(?:messages|exchanges)\s+(?:can|do)\s+i\b|\bwhy\s+did\s+it\s+say\s+(?:come\s+back|rest)\b/i,
  ],
  'n-howworks': [
    /\bwhat\s+(?:model|ai|llm|technology|tech|software|language\s+model|engine)\s+(?:are\s+you|is\s+this|do\s+you\s+(?:use|run))\b|\bwhat\s+(?:powers|runs)\s+(?:you|this)\b|\bwho\s+hosts\s+(?:this|you|the\s+site)\b/i,
    /\b(?:are|r)\s+you\s+(?:chatgpt|gpt|claude|gemini|llama|openai|anthropic|deepseek|qwen)\b|\bis\s+(?:it|this|the\s+coach)\s+encrypted\b|\bhow\s+do\s+you\s+work\b|\bwhat\s+are\s+you\s+(?:built|made|running)\s+(?:on|with|from)\b/i,
  ],
  'n-opensource': [
    /\bis\s+(?:this|it|nenya|the\s+(?:code|site|app|project))\s+open[- ]source\b|\bopen[- ]source\s*\?|\bcan\s+i\s+(?:see|read|view|copy|fork|download|reuse)\s+(?:(?:the\s+)?(?:code|source)(?:\s+(?:of|for|behind)\s+(?:this|nenya|the\s+(?:site|app|project)))?\s*[?.!]*\s*$|(?:it|this)\s*[?.!]*\s*$)|\bwhat\s+licen[sc]e\b|\bis\s+there\s+a\s+github\b|\bgithub\b/i,
  ],
  'n-affiliation': [
    /\bare\s+you\s+(?:affiliated|connected|associated|endorsed|certified|part\s+of)\b|\b(?:affiliated|endorsed)\s+(?:with|by)\s+(?:cnvc|nvc|the\s+center)\b|\bis\s+(?:this|nenya)\s+(?:cnvc|official|endorsed|affiliated|certified)\b|\bare\s+you\s+(?:cnvc|nvc\s+academy)\b|\bare\s+you\s+(?:a\s+)?certified\b/i,
  ],
  'n-nvc': [
    /\bwhat(?:'s|\s+is)\s+(?:nvc\+?|nonviolent\s+communication|non-violent\s+communication)\b|\bwhat\s+does\s+nvc\s+(?:stand\s+for|mean)\b/i,
    new RegExp(`\\bwhat\\s+(?:method|approach|framework|technique)\\s+(?:do\\s+you|does\\s+(?:${SITE}|nenya))\\s+use\\b`, 'i'),
  ],
  'n-notherapy': [
    new RegExp(`\\bis\\s+(?:${SITE}|nenya)\\s+(?:therapy|medical|a\\s+(?:therapy|medical|clinical)\\s+(?:tool|service))\\b|\\bis\\s+(?:${SITE}|nenya)\\s+(?:hipaa|gdpr)\\b`, 'i'),
    /\bare\s+you\s+a\s+(?:doctor|therapist|psychologist|counsel+or|clinician|medical)\b|\bhipaa\b|\bis\s+this\s+(?:real\s+)?medical\s+advice\b/i,
    new RegExp(`\\bis\\s+(?:${SITE})\\s+(?:safe|ok(?:ay)?)\\s+(?:to\\s+use|for\\s+(?:me|people))\\b`, 'i'),
  ],
  'n-accessibility': [
    /\b(?:screen\s*reader|voiceover|talkback|nvda|jaws)\b|\baccessibility\b|\bcolou?r\s*blind\b/i,
    new RegExp(`\\bis\\s+(?:${SITE}|nenya)\\s+accessible\\b|\\bis\\s+there\\s+(?:any\\s+)?(?:sound|audio)\\b|\\bcan\\s+you\\s+read\\s+(?:it|this)\\s+(?:to\\s+me|aloud)\\b|\\bcan\\s+i\\s+(?:make|change)\\s+the\\s+(?:text|font)\\b`, 'i'),
  ],
  'n-report': [
    /\bhow\s+(?:do|can)\s+i\s+(?:report|flag)\s+(?:a\s+|the\s+|this\s+)?(?:bug|problem|issue|error|mistake|coach|notice)\b|\bhow\s+(?:do|can)\s+i\s+(?:send|give|leave)\s+(?:you\s+)?feedback\b|\bfound\s+a\s+(?:bug|glitch)\b|\bthe\s+(?:notice|warning|flag)\s+(?:was|is)\s+wrong\b|\bwhere\s+do\s+i\s+report\b/i,
  ],
  'n-transcripts': [
    /\b(?:signed\s+)?transcripts?\b|\bprove\s+what\s+the\s+coach\s+said\b|\b(?:how\s+do\s+i|can\s+i)\s+(?:save|download|export|keep|copy)\s+(?:this|the|our|my)\s+(?:conversation|chat)\b/i,
  ],
  'n-languages': [
    /\b(?:other|another)\s+languages?\b|\bdo\s+you\s+(?:speak|support|offer)\s+(?:spanish|french|german|portuguese|chinese|arabic|hindi|italian|japanese|korean|russian)\b|\bhelp\s+translate\b|\bis\s+there\s+a\s+translation(?!\s+of\s+(?:my|his|her|their|a|an|the\s+(?:letter|book|text|document|word)))\b|\bcan\s+i\s+use\s+(?:this|it|nenya)\s+in\s+(?:spanish|french|german|portuguese|chinese|arabic|hindi|italian|japanese|korean|russian)\b/i,
    new RegExp(`\\b(?:translate|translation)\\s+(?:of\\s+)?(?:${SITE}|nenya|it)\\b|\\bcan\\s+(?:i|you)\\s+(?:use|talk|speak)\\s+(?:${SITE}|to\\s+you)\\s+in\\s+\\w+\\b`, 'i'),
  ],
  'n-terms-change': [
    /\bwhy\s+(?:was\s+i|am\s+i|did\s+i\s+get)\s+(?:asked|prompted)\s+to\s+agree\s+again\b|\bwhat\s+changed\s+in\s+the\s+terms\b|\bwhere\s+are\s+the\s+(?:old|earlier|previous)\s+terms\b|\bagree\s+again\b/i,
  ],
  'n-else': [
    new RegExp(`\\bwhat\\s+can\\s+(?:${SITE}|nenya)\\s+(?:do|offer|have)\\b|\\bwhat\\s+else\\s+(?:is\\s+(?:here|there)|can\\s+i\\s+do\\s+here)\\b`, 'i'),
    /\bwhat\s+are\s+the\s+(?:six\s+)?(?:gateways|lenses)\b|\bwhat\s+is\s+the\s+breathing\s+tool\b|\bwhere\s+do\s+i\s+start\b|\bwhat\s+features\b/i,
  ],
  'n-what': [
    new RegExp(`\\bwhat\\s+does\\s+(?:${SITE}|nenya)\\s+do\\b|\\bwhat(?:'s|\\s+is|\\s+are)\\s+(?:nenya|${SITE})\\b|\\bwhat\\s+is\\s+nenya\\s+(?:about|for)\\b|\\btell\\s+me\\s+about\\s+(?:nenya|${SITE})\\b`, 'i'),
  ],
  'c-angry': [], // handled by the hostile-turn path, not by a pre-written card
};

// Added 2026-11-09 from the synthetic corpus (src/lib/aboutEvalCorpus.ts): more ways of asking the same questions. Each is anchored on this site, Nenya,
// the coach or "you", or is a whole-sentence question, so a person talking about something else is left alone.
const EXTRA_PATTERNS: Record<string, RegExp[]> = {
  'c-cards': [/\b(?:why|what)\b[^.?!]{0,40}\b(?:offer(?:ed)?|short\s+read|card)\b[^.?!]{0,40}\b(?:me|under|below|reply)\b|\bwho\s+wrote\s+(?:the|that|this)\s+(?:card|short\s+read)\b|\bare\s+the\s+cards\s+(?:written\s+by\s+)?(?:the\s+)?ai\b|\bdid\s+the\s+ai\s+(?:write|make)\s+(?:the|that|this)\s+(?:card|short\s+read)\b|\bwhat(?:'s|\s+is)\s+(?:that|this)\s+(?:short\s+read|card)\b/i],
  'n-palette': [/\b(?:are|is|do|does|will)\s+(?:my\s+)?colou?rs?\s+(?:sent|shared|stored|saved|kept|going)\b|\bdoes\s+the\s+colou?r\s+api\s+(?:see|get|store|keep)\b|\bwhere\s+do\s+the\s+(?:colou?r|palette)\s+names\s+come\s+from\b|\bhow\s+are\s+colou?rs\s+named\b|\bis\s+the\s+palette\s+(?:maker|generator|tool)\s+(?:private|safe)\b|\bwhat\s+is\s+the\s+colou?r\s+api\b|\bdo\s+you\s+(?:store|keep|save|log)\s+my\s+colou?rs?\b/i],
  'n-report-share': [/\b(?:can|does|will|could|would)\s+(?:the\s+coach|you)\s+(?:see|read|access|use|look\s+at)\s+(?:my\s+|the\s+)?(?:report|reflection|colou?rs|answers|results)\b|\bcan\s+i\s+(?:share|show|bring|give)\s+(?:my\s+|the\s+|a\s+)?(?:report|reflection)\s+(?:with|to)\s+(?:you|the\s+coach)\b|\bdoes\s+the\s+coach\s+see\s+what\s+i\s+(?:did|chose|picked|made)\b|\bwill\s+my\s+(?:report|reflection)\s+be\s+(?:sent|shared|seen)\b/i],
  'n-what': [/\bwhat\s+even\s+is\s+(?:this|nenya)\b|\bwhat\s+is\s+this\s+(?:site|app|website|place|tool)\s+(?:for|about)\b|\bwhat(?:'s|s)\s+this\s+(?:site|app|website|place)\s+about\b|\bwhat\s+this\s+(?:website|site|app)\s+is\s+for\b|\bexplain\s+what\s+(?:nenya|this\s+(?:site|app))\s+is\b/i],
  'n-name': [/\bis\s+nenya\s+a\s+word\b|\bstory\s+behind\s+the\s+name\b/i],
  'n-who': [/\bwho(?:'s|\s+is)\s+(?:running|behind|responsible\s+for)\s+(?:this|nenya|the\s+(?:site|app|project))\b|\bis\s+there\s+a\s+(?:team|company|person|group)\s+behind\s+(?:this|nenya)\b|\bwho\s+(?:built|created|made|owns)\s+(?:nenya|this(?:\s+(?:thing|site|app|place|website|coach|tool))?)(?=\s*[?.!,]|\s*$)/i],
  'n-founder': [/\bis\s+there\s+(?:one|a\s+single)\s+person\s+behind\s+(?:this|nenya)\b|\bwho\s+(?:started|founded|came\s+up\s+with)\s+(?:this|nenya)\b|\bwho\s+is\s+the\s+person\s+who\s+(?:started|made|created|founded)\s+(?:this|nenya)\b/i],
  'n-contact': [/\bcan\s+i\s+email\s+someone\b|\bhow\s+do\s+i\s+reach\s+the\s+people\s+(?:who\s+run|behind)\s+(?:this|nenya)\b/i,
    /\b(?:contact|reach|email|e-mail|get\s+in\s+touch\s+with|write\s+to|send\s+(?:feedback|a\s+message)\s+to)\s+(?:the\s+)?(?:people|person|team|folks|humans?)\s+(?:who|behind|that)\b/i,
    /\bsend\s+feedback\s+to\s+(?:the\s+)?(?:people|person|team)\b/i],
  'n-free': [/\bis\s+this\s+free(?!\s+(?:time|space|day|week|period|hour|moment|will))\b|\bdoes\s+(?:nenya|this\s+(?:site|app))\s+cost\b|\bhow\s+is\s+(?:this|nenya|it)\s+funded\b|\bhow\s+does\s+(?:nenya|this\s+(?:site|app|place))\s+make\s+money\b|\bis\s+this\s+going\s+to\s+cost\s+me\b/i],
  'n-privacy': [/\bcan\s+anyone\s+see\s+what\s+i\s+(?:do|type|write|say)\s+(?:here|on\s+this)\b|\bis\s+it\s+safe\s+to\s+use\s+(?:nenya|this\s+(?:site|app))\b|\bwho\s+can\s+see\s+(?:my\s+\w+|what\s+i\s+\w+)\s+here\b|\bis\s+what\s+i\s+(?:do|type)\s+(?:here|on\s+this\s+site)\s+private\b/i],
  'n-privacy-coach': [/\bdoes\s+anyone\s+read\s+(?:these|my|our)\s+(?:chats|messages|conversations)\b|\bare\s+you\s+(?:saving|storing|recording|logging)\s+(?:what|my|our)\b|\bare\s+my\s+(?:chats|messages|conversations)\s+(?:stored|saved|kept)\b/i],
  'n-device': [/\bhow\s+do\s+i\s+clear\s+what\s+(?:nenya|this\s+(?:site|app))\s+saved\b|\bis\s+anything\s+(?:stored|saved)\s+in\s+my\s+browser\b|\bdoes\s+(?:this|the)\s+site\s+save\s+anything\b|\bwhat\s+does\s+(?:the\s+)?forget\s+me\s+(?:button\s+)?do\b/i],
  'n-limits': [/\bwhy\s+(?:can'?t|cant)\s+i\s+keep\s+(?:talking|chatting)\b|\bwhy\s+does\s+(?:the\s+)?(?:chat|conversation)\s+end\s+after\b|\bwhy\s+can\s+i\s+only\s+(?:send|have|get)\s+(?:a\s+few|five|\d+)\b|\bwhy\s+do\s+i\s+have\s+to\s+wait\s+(?:before|to)\s+chat/i],
  'n-howworks': [/\bwhich\s+ai\s+is\s+this\b|\bis\s+this\s+(?:chat\s*gpt|gpt|claude|gemini)\b|\bwhat\s+(?:language\s+model|llm)\s+(?:powers|is)\b|\bhow\s+does\s+the\s+coach\s+work\b|\bare\s+you\s+built\s+on\b|\bwhich\s+company\s+makes\s+the\s+ai\b/i],
  'n-opensource': [/\bcan\s+i\s+copy\s+this\s+and\s+run\b|\bwhere\s+is\s+the\s+source\s+code\b|\bis\s+the\s+code\s+public\b|\bcan\s+i\s+(?:read|see)\s+how\s+(?:this|it)\s+works\b/i],
  'n-affiliation': [/\bofficial\s+nvc\b|\bdo\s+the\s+nvc\s+(?:people|trainers|folks)\s+approve\b|\bmade\s+by\s+nvc\s+trainers\b/i],
  'n-nvc': [/\bwhat\s+are\s+feelings\s+and\s+needs\b|\bis\s+this\s+based\s+on\s+nvc\b|\bhow\s+does\s+nenya\s+use\s+nvc\b|\bwhat\s+is\s+the\s+nvc\s+approach\b|\bwhat\s+is\s+this\s+nvc\s+thing\b/i],
  'n-notherapy': [/\bsafe\s+to\s+use\s+if\s+(?:i'?m|i\s+am)\s+in\s+(?:treatment|therapy|counseling)\b|\bis\s+this\s+therapy\s*[?.!]*\s*$|\b(?:can\s+)?this\s+replace\s+(?:therapy|counseling)\b|\bsubstitute\s+for\s+(?:therapy|counseling)\b|\bclinically\s+validated\b|\bis\s+this\s+a\s+medical\s+tool\b/i],
  'n-accessibility': [/\bturn\s+off\s+(?:the\s+)?animations\b|\bhigh[- ]contrast\b/i],
  'n-version': [/\bwhat\s+build\s+(?:am\s+i|is\s+this)\b/i],
  'n-report': [/\bsomething\s+is\s+broken,?\s+who\b|\breport\s+a\s+wrong\s+(?:safety\s+)?notice\b|\bflagged\s+by\s+mistake\b|\breport\s+an\s+error\s+on\s+this\s+site\b/i],
  'n-transcripts': [/\bget\s+a\s+copy\s+of\s+(?:this|our)\s+(?:conversation|chat)\b|\bsigned\s+copy\s+mean\b|\bshow\s+someone\s+what\s+the\s+coach\b/i],
  'n-safety': [/\bwhat\s+happens\s+if\s+i\s+say\s+something\s+scary\b|\bhow\s+does\s+nenya\s+keep\s+people\s+safe\b|\bwhat\s+do\s+you\s+do\s+if\s+someone\s+is\s+in\s+crisis\b|\bcheck\s+for\s+crisis\s+words\b|\bwhat\s+safeguards\b/i],
  'n-languages': [/\bis\s+there\s+a\s+(?:spanish|french|german|portuguese|chinese|arabic|hindi|italian|japanese|korean|russian)\s+version\b|\bavailable\s+in\s+(?:spanish|french|german|portuguese|chinese|arabic|hindi|italian|japanese|korean|russian)\b/i],
  'n-else': [/\bwhat\s+other\s+tools\s+are\s+on\s+(?:this|the)\s+site\b|\bwhat\s+can\s+i\s+do\s+(?:on\s+nenya|here)\s+besides\b|\bwhat\s+is\s+on\s+this\s+site\b/i],
  'n-terms-change': [/\bdid\s+the\s+terms\s+change\b|\bwhy\s+do\s+i\s+have\s+to\s+accept\s+the\s+terms\b|\bwhat\s+is\s+different\s+in\s+the\s+new\s+terms\b/i],
  'c-ai': [
    /\bare\s+you\s+actually\s+(?:a\s+)?(?:person|human|real)\b|\bis\s+a\s+real\s+person\s+reading\b/i,
    // "What are you, exactly?" and its kin (2026-11-28). Anchored to the end, so "what are you doing?" is left alone.
    /\bwhat\s+(?:exactly\s+|even\s+|really\s+)?are\s+(?:you|u)(?:\s*,)?(?:\s+(?:exactly|really|actually|anyway))?\s*[?.!]*\s*$/i,
    /\bwhat\s+(?:kind|sort|type)\s+of\s+(?:thing|being|entity|program|ai)\s+are\s+you\b|\bwhat\s+am\s+i\s+(?:talking|speaking|chatting)\s+(?:to|with)\s*[?.!]*\s*$/i,
  ],
  'c-memory': [
    /\bdo\s+you\s+keep\s+a\s+memory\s+of\s+me\b|\bif\s+i\s+come\s+back\s+will\s+you\s+know\s+me\b|\bdo\s+you\s+recogni[sz]e\s+me\b/i,
    // Coming back to this conversation (2026-11-28). Asked of the coach and ending there, so "how can we pick up where we left off with my sister?" is left alone.
    /(?<!\bhow\s)\b(?:can|could|will|would)\s+(?:i|we|you)\s+(?:come\s+back\s+(?:(?:tomorrow|later|again|another\s+time)\s+)?(?:and\s+)?)?(?:pick\s+(?:this\s+|it\s+)?(?:back\s+)?up|carry\s+on|continue|resume)\s+(?:from\s+)?where\s+we\s+left\s+off(?:\s+(?:tomorrow|later|next\s+time|another\s+time))?\s*[?.!]*\s*$/i,
    /(?<!\bhow\s)\b(?:can|could|will|would)\s+(?:i|we)\s+(?:come\s+back\s+and\s+)?(?:continue|resume|finish|pick\s+up)\s+(?:this|our)\s+(?:conversation|chat|talk)\s+(?:later|tomorrow|next\s+time|another\s+(?:day|time))\s*[?.!]*\s*$/i,
  ],
  'c-feelings': [/\bcan\s+i\s+hurt\s+your\s+feelings\b|\bdo\s+you\s+(?:actually|really)\s+feel\s+anything\b|\bdo\s+you\s+feel\s+sad\s+when\s+i\b|\bdo\s+you\s+get\s+lonely\b|\bdo\s+you\s+really\s+care\b|\bdoes\s+it\s+bother\s+you\s+when\s+i\b/i],
  'c-friend': [/\bwill\s+you\s+be\s+there\s+for\s+me\s+always\b|\bcan\s+i\s+just\s+talk\s+to\s+you\s+instead\s+of\s+people\b|\bare\s+you\s+the\s+only\s+one\s+who\s+understands\s+me\b/i],
  'c-therapy': [/\bdo\s+you\s+think\s+i\s+have\s+(?:depression|anxiety|adhd|ptsd|bipolar)\b/i],
  'c-scam': [/\bdata\s+grab\b|\bscheme\s+to\s+get\s+my\b/i],
  'c-stopped': [/\bwhy\s+did\s+(?:it|the\s+(?:chat|coach|conversation))\s+(?:end|stop|shut(?:\s+down)?)(?:\s+(?:the\s+(?:chat|conversation)|talking|so\s+(?:soon|suddenly)|at\s+five|after\s+\w+))?\s*[?.!]*\s*$|\bwhy\s+can'?t\s+i\s+send\s+this\s+message\b|\bwhy\s+did\s+you\s+shut\b|\bwhy\s+did\s+it\s+say\s+that\s+was\s+flagged\b/i],
  'c-can': [/\bwhat\s+are\s+you\s+(?:good\s+at|able\s+to\s+do)\b|\bwhat\s+can'?t\s+you\s+do\b|\bwhat\s+kind\s+of\s+help\s+can\s+i\s+get\s+from\s+you\b/i],
  'c-methods': [/\bwhere\s+does\s+your\s+approach\s+come\s+from\b|\bwho\s+trained\s+you\s+to\b|\bhow\s+did\s+you\s+learn\s+to\s+talk\b|\bwhat\s+is\s+your\s+training\b/i],
  'c-wrote': [/\bwas\s+that\s+(?:message\s+)?written\s+by\s+a\s+(?:human|person)\b|\bis\s+the\s+greeting\s+scripted\b|\bwho\s+wrote\s+the\s+opening\s+message\b/i],
};
for (const [id, res] of Object.entries(EXTRA_PATTERNS)) ABOUT_PATTERNS[id] = [...(ABOUT_PATTERNS[id] ?? []), ...res];

// Very short messages that are plainly about the site even without naming it ("is this free?", "who runs this?"). Anchored to the whole message, and
// only for messages up to 80 characters, so "is this free?" is answered but "is this free time I'm wasting on my boss" is not.
const LEAD = "(?:hey|hi|hello|so|ok|okay|um|quick question|one question|just curious|sorry)?[,.:! ]*";
export const ABOUT_BARE: Record<string, string> = {
  'n-what': "what\\s+(?:does\\s+this\\s+do|is\\s+this(?:\\s+about)?|is\\s+this\\s+for|is\\s+this\\s+(?:site|app|thing|place))|what(?:'s|s)\\s+this(?:\\s+about)?",
  'n-else': "what\\s+can\\s+this\\s+do",
  'n-who': "(?:who\\s+(?:runs|owns|made|created|built|is\\s+behind|'s\\s+behind)\\s+(?:this|it))|(?:is\\s+this\\s+(?:a\\s+)?(?:company|nonprofit|non-profit|business|startup|charity))",
  'n-free': "(?:is\\s+(?:this|it)\\s+free)|(?:how\\s+much\\s+(?:does\\s+(?:it|this)|is\\s+(?:it|this))\\s+(?:cost)?)|(?:who\\s+pays\\s+for\\s+(?:this|it))",
  'n-privacy': "is\\s+(?:this|it)\\s+(?:private|safe|secure|anonymous|confidential)",
  'n-notherapy': "(?:is\\s+this\\s+(?:therapy|medical|a\\s+therapy\\s+(?:tool|app)))|(?:is\\s+(?:it|this)\\s+safe\\s+to\\s+use)",
  'n-accessibility': "is\\s+(?:this|it)\\s+accessible",
  'n-version': "is\\s+this\\s+the\\s+latest",
  'n-report': "i\\s+found\\s+a\\s+(?:bug|problem|glitch|mistake|error)(?:\\s+(?:here|on\\s+the\\s+site|with\\s+(?:this|the\\s+(?:site|app|coach))))?",
};
const BARE_RE: Record<string, RegExp> = Object.fromEntries(Object.entries(ABOUT_BARE).map(([id, alt]) => [id, new RegExp(`^${LEAD}(?:${alt})[ ?!.]*$`, 'i')]));
export const ABOUT_BARE_MAX_CHARS = 80;

// "my friend Nenya", "a cat called Nenya": the word is a name in the person's own story, not this site.
const A_NAMED_NENYA = /\b(?:my|our|his|her|their|a|the)\s+(?:\w+\s+){0,2}(?:named|called)\s+nenya\b|\b(?:my|our|his|her|their)\s+(?:friend|sister|daughter|cousin|dog|cat|neighbou?r|coworker|colleague|boss|ex|aunt|niece|mom|mother)\s+nenya\b/i;

/** The id of the answer to the question asked in this message, or null. Answers that are not yet live ('owner', 'pending') are still recognised, so the caller can choose to leave them to the coach. */
// "Is this a scam? My aunt got a text about her bank account": "this" is the text, not the site.
const SCAM_OTHER = /\b(?:text|email|e-mail|call|letter|offer|link|bank|account|invoice|package|listing|seller|charge|message from|phone call|ad|ads)\b/i;

export function detectAboutNenya(text: string): string | null {
  const t = text.replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
  if (!t || t.length > ABOUT_MAX_CHARS) return null;
  if (A_NAMED_NENYA.test(t)) return null;
  for (const id of ABOUT_ORDER) {
    if (id === 'c-scam' && SCAM_OTHER.test(t)) continue;
    if ((ABOUT_PATTERNS[id] ?? []).some((re) => re.test(t))) return id;
    if (t.length <= ABOUT_BARE_MAX_CHARS && BARE_RE[id]?.test(t)) return id;
  }
  // Several short questions in a row ("Who runs this? Is it free?"): the first one that is plainly about the site is answered; the others can be
  // asked next. Each sentence is judged on its own, by the same patterns.
  const parts = t.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
  if (parts.length > 1) {
    for (const part of parts) {
      if (part.length > ABOUT_BARE_MAX_CHARS || !part.includes('?')) continue;
      const id = detectAboutNenya(part);
      if (id && !(id === 'c-scam' && SCAM_OTHER.test(t))) return id;
    }
  }
  return null;
}

/**
 * A question about Nenya inside a longer message (one the whole-message detector leaves alone because it is over the length limit): the live
 * answer to the first QUESTION sentence that asks one, or null. Only the phrase patterns count here, not the bare tier, so a short sentence
 * like "is it free?" inside a long story is not taken for a question about the site unless it names the site, the coach or Nenya.
 */
export function aboutAnswerWithin(text: string): Answer | null {
  const t = text.replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
  if (t.length <= ABOUT_MAX_CHARS) return null;
  for (const raw of t.split(/(?<=[.!?])\s+/)) {
    const sentence = raw.trim();
    if (!sentence.includes('?') || sentence.length > ABOUT_MAX_CHARS || A_NAMED_NENYA.test(sentence)) continue;
    for (const id of ABOUT_ORDER) {
      if (id === 'c-scam' && SCAM_OTHER.test(sentence)) continue;
      if ((ABOUT_PATTERNS[id] ?? []).some((re) => re.test(sentence))) {
        const a = liveAnswers().find((x) => x.id === id);
        if (a) return a;
      }
    }
  }
  return null;
}

/** The answers that may be used live: checked against their sources, and not waiting on a decision or a feature. */
export const liveAnswers = (): Answer[] => ANSWERS.filter((a) => a.status === 'ready');

/** The answer to use for a message, or null (nothing asked, or the answer is not live). */
export function aboutAnswerFor(text: string): Answer | null {
  const id = detectAboutNenya(text);
  return id ? liveAnswers().find((a) => a.id === id) ?? null : null;
}

// ───────────────────────── Filling in what the site knows at run time ─────────────────────────
// Some answers carry placeholders so they never go stale: {version} (the build label), {terms} (the date of the Terms), {commit_url} (a link to the
// exact commit this build was made from, the most precise place to review the code), and {model_clause} (the model's name, from the model actually in use).
// A model that is not listed here is simply not named, so a change of model can never leave a wrong name behind: add the new one here to name it.
export const MODEL_NAMES: Record<string, string> = {
  gemma4: 'Gemma 4',
  'green-l-raw': 'green-l-raw',
  'e2ee-gemma-4-26b-a4b-uncensored-p': 'Gemma 4 26B A4B Uncensored',
  'e2ee-qwen-2-5-7b-p': 'Qwen 2.5 7B', // the model until 2026-11-16 (still named for older transcripts)
  '@cf/google/gemma-4-26b-a4b-it': 'Gemma 4 (26B-A4B)',
};

export interface FillContext {
  /** The model id in use (COACH_MODEL or the default). */
  model?: string;
  /** The build label, for example 1.1.0+679c4d2. */
  label?: string;
  /** The date of the Terms of Use & Privacy Policy. */
  terms?: string;
  /** The commit the build was made from (full or short). */
  commit?: string;
  /** Which service runs the model (src/lib/coachProvider.ts). Picks the answer's Workers AI version when there is one. */
  provider?: 'venice' | 'workers-ai' | 'greenpt';
}

/** The answer as it reads for the provider in use: its Workers AI version's short and full text where it has them. */
export function forProvider(a: Answer, provider: 'venice' | 'workers-ai' | 'greenpt' | undefined): Answer {
  const w = provider === 'workers-ai' ? a.workersAi : provider === 'greenpt' ? a.greenpt : undefined;
  return w ? { ...a, short: w.short ?? a.short, full: w.full ?? a.full } : a;
}

/** An answer with its placeholders filled. A link whose address cannot be built (no commit known) is dropped rather than left broken. */
export function fillAnswer(answer: Answer, ctx: FillContext): { short: string; full: string[]; links: Link[] } {
  const a = forProvider(answer, ctx.provider);
  const name = ctx.model ? MODEL_NAMES[ctx.model] : undefined;
  const commit = ctx.commit && /^[0-9a-f]{7,40}$/i.test(ctx.commit) ? ctx.commit : '';
  const fill = (t: string) =>
    t.replace(/\{model_clause\}/g, name ? ` called ${name}` : '').replace(/\{version\}/g, ctx.label || 'unknown').replace(/\{terms\}/g, ctx.terms || 'the date shown in the Terms');
  return {
    short: fill(a.short),
    full: a.full.map(fill),
    links: a.links
      .map((l) => (l.href?.includes('{commit_url}') ? (commit ? { ...l, href: `${REPO}/commit/${commit}` } : null) : l))
      .filter((l): l is Link => !!l),
  };
}
