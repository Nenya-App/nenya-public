// The reviewer code agreement, version 1 (owner's draft of 2026-12-29). The form shows it, and an application keeps only its version and the date it was accepted
// (src/lib/reviewerApply.ts). Every link points at one fixed commit, so it keeps showing this version after the site changes. Change the text or the commit
// only together with a new version number.
export const REVIEWER_AGREEMENT_VERSION = '1';
export const REVIEWER_AGREEMENT_DATE = 'December 29, 2026';
/** The commit the links below point at (the main branch on 2026-12-29). */
export const REVIEWER_AGREEMENT_COMMIT = 'de079d0b63b4ab43592989fb1befa0e4cd2fd19a';

const at = (path: string): string => `https://github.com/Nenya-App/nenya-public/blob/${REVIEWER_AGREEMENT_COMMIT}/${path}`;

export const REVIEWER_AGREEMENT_LINKS: { name: string; version: string; url: string }[] = [
  { name: 'Terms of Use & Privacy Policy', version: 'effective December 29, 2026', url: at('src/lib/legalDocument.ts') },
  { name: 'Artificial Intelligence Safety Notice', version: 'as of commit de079d0', url: at('src/app/components/about/AiSafetyNotice.tsx') },
  { name: 'What AI is, and how the coach uses it', version: 'as of commit de079d0', url: at('src/app/components/about/AiExplained.tsx') },
  { name: 'How the checks work', version: 'as of commit de079d0', url: at('src/app/components/about/HowChecksWork.tsx') },
  { name: 'Our privacy promise', version: 'as of commit de079d0', url: at('src/app/components/about/PrivacyPromise.tsx') },
  { name: 'How reviewer codes work', version: 'as of commit de079d0', url: at('docs/coach-review-panel-scope.md') },
  { name: 'Licence (AGPL-3.0 or later)', version: 'as of commit de079d0', url: at('LICENSE') },
  { name: 'Trademark', version: 'as of commit de079d0', url: at('TRADEMARK.md') },
];

export interface AgreementSection { heading: string; paragraphs?: string[]; items?: string[] }

export const REVIEWER_AGREEMENT_INTRO =
  'I am giving you a code so you can try Nenya’s coach and tell me what is wrong with it. You are not paid and not obliged to do any minimum. You can stop at any time. Reviews are feedback, not an endorsement of Nenya.';

export const REVIEWER_AGREEMENT: AgreementSection[] = [
  { heading: '1. What you are doing', paragraphs: ['You try the coach on invented situations, score its replies with the panel on the coach page, and may send your scores and comments with a signed transcript. You must be 18 or older. Please do not describe real people or your own clients. Use invented situations only.'] },
  { heading: '2. The documents, and which version applies', paragraphs: ['The table above lists the versions in force on the date you accept. Each link points to a fixed commit, so it keeps showing that version after the site changes. The live Terms may change. The version above governs your review unless you and I agree in writing to a newer one. When you send a transcript, it carries the date of the Terms you agreed to on the site.'] },
  { heading: '3. What the code does', paragraphs: ['It raises your daily messages to the coach to 60. It stops working on the date I give you, 30 days after it is made unless I say otherwise, and I can extend it if you ask. It does not turn off any safety check. You still pass the adult check like anyone else. The code is yours alone: do not share it. Your browser keeps it until you remove it.'] },
  {
    heading: '4. What is sent, kept and read',
    items: [
      'Your scores and comments leave your device only if you tick “Send my review with this transcript” and press Send. Nothing is sent otherwise.',
      'They go with a signed transcript, under the choices you make on the sending screen: what I may do with it and how long I keep it.',
      'A review is stored with your code’s label, not the code, so I know who sent it. A person at Nenya reads it in private storage. It is deleted with the transcript, whichever way the transcript goes.',
      'The email that tells me a transcript arrived says only that a review came with it. Not the scores, text or label.',
      'I may download all reviews into one file to study them. That file is a copy on my device. I delete it by hand when you ask, and in any case when I no longer need it.',
      'Nothing you send is used to train a model.',
    ],
  },
  { heading: '5. Not therapy, not an endorsement', paragraphs: ['Your review is not therapy, supervision or clinical care and creates no such relationship with me or anyone who uses Nenya. You are not responsible for Nenya or for what the coach says. I will not say you endorse, approve, certify or supervise Nenya, or that it is clinically reviewed. If I mention your review, I will say what you reviewed and the date, and no more.'] },
  { heading: '6. Your comments', paragraphs: ['You keep the copyright in what you write. You allow me to use your scores and comments to change Nenya, and to quote short parts in public without your name, unless you chose otherwise when sending. Wording you give for use in Nenya’s own text is shared under the project’s open licence (AGPL-3.0 or later). Anything you see of the coach’s private instructions, and your comments on them, stay private and are not published.'] },
  { heading: '7. Credit', paragraphs: ['You choose whether you are credited, and how. I will agree the exact words with you first and will ask before quoting you by name.'] },
  { heading: '8. Pay and status', paragraphs: ['There is no pay. This makes no one an employee, partner or board member. Your professional duties are yours: if something here does not fit your licence, ethics code or insurance, tell me and we will change it or stop.'] },
  {
    heading: '9. How to stop, and what that does',
    paragraphs: ['You can stop at any time, by any of these:'],
    items: [
      'On the coach page, choose “Remove it from this device” in the reviewer code box. Your code stops being sent. This does not delete anything already sent.',
      'Write to info@nenya.biz and say you are withdrawing. I will reply within 2 to 3 business days, end your code, and confirm in writing.',
      'To take back a review you already sent, open nenya.biz/my-transcript with your signed transcript file. You can narrow what you allowed or delete it. Deleting it deletes the review too.',
      'To have me delete a review or my downloaded copy of it, write to info@nenya.biz. I will delete it within 30 days and confirm.',
    ],
  },
  { heading: '9a. When I end your code', paragraphs: ['I can end your code at any time. It stops working at once, and I will tell you. I will not delete your sent reviews just because I ended the code, unless you ask. What cannot be undone: something already quoted in public, a copy someone else has made of it, and wording already released under the open licence.'] },
  { heading: '10. Changes', paragraphs: ['If the Terms or this agreement change in a way that touches reviewers, I will write to you with the new version and its links. You may accept it or stop. Reviews you sent earlier stay under the version in force when you sent them.'] },
  { heading: '11. Moving to a nonprofit', paragraphs: ['When Nenya moves to the Minnesota nonprofit corporation, this agreement moves with it on the same terms. I will tell you when that happens.'] },
  { heading: '12. Agreement', paragraphs: ['By ticking the box on the form you confirm that you are 18 or older and that you agree to this version. The site keeps the version and the date you accepted, with your application, as the Terms of the site describe.'] },
];

/** Plain text of the whole agreement, for tests and for a copy in an email. */
export function reviewerAgreementText(): string {
  const parts = [REVIEWER_AGREEMENT_INTRO];
  for (const l of REVIEWER_AGREEMENT_LINKS) parts.push(`${l.name} (${l.version}): ${l.url}`);
  for (const s of REVIEWER_AGREEMENT) parts.push(s.heading, ...(s.paragraphs ?? []), ...(s.items ?? []));
  return parts.join('\n');
}
