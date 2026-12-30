// The reviewer-code page, its menu entry, the admin panel and the Terms paragraph (docs/reviewer-applications-design.md): each shows only in a build with VITE_REVIEWER_APPLY=on.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const page = read('src/app/components/about/ReviewerCode.tsx');
const menu = read('src/app/components/about/AboutMenu.tsx');
const admin = read('src/admin/AdminPage.tsx');
const panel = read('src/admin/ApplicationsPanel.tsx');
const terms = read('src/lib/legalDocument.ts');
const flag = read('src/lib/reviewerApplyFlag.ts');
const { aboutPath, aboutTitle, aboutSectionFromLocation } = await import('../src/lib/aboutRoutes.ts');
const { REVIEWER_AGREEMENT_LINKS } = await import('../src/lib/reviewerAgreement.ts');

ok('the switch is VITE_REVIEWER_APPLY', /VITE_REVIEWER_APPLY === 'on'/.test(flag));
ok('the page has its own address and title, and the address opens it', aboutPath('reviewer-code') === '/about/reviewer-code' && aboutTitle('reviewer-code') === 'Ask for a Reviewer Code — Nenya' && aboutSectionFromLocation('/about/reviewer-code') === 'reviewer-code');
ok('with the switch off the page says requests are closed and shows no form', /!REVIEWER_APPLY_ON \? \(/.test(page) && /data-reviewer-closed/.test(page) && /not open right now/.test(page));
ok('the form posts to the function, with the agreement version, the two ticks and the hidden field', /\/api\/reviewer-apply/.test(page) && /version: REVIEWER_AGREEMENT_VERSION/.test(page) && /over18, agree/.test(page) && /website/.test(page));
ok('the hidden field is out of sight and out of the tab order, and the ticks start unticked', /tabIndex=\{-1\}/.test(page) && /aria-hidden="true"/.test(page) && /useState\(false\)/.test(page));
ok('every field has a label and the errors are announced', (page.match(/<Label htmlFor=/g) ?? []).length >= 5 && /role="alert"/.test(page) && /role="status"/.test(page));
ok('the page shows the whole agreement, every versioned link, and says what is kept and for how long', page.includes('REVIEWER_AGREEMENT.map') && /REVIEWER_AGREEMENT_LINKS\.map/.test(page) && /What we keep/.test(page) && /APPLY_KEEP_DAYS/.test(page) && REVIEWER_AGREEMENT_LINKS.length >= 6);
ok('the links open in a new tab and say so to a screen reader', /target="_blank" rel="noopener noreferrer"/.test(page) && /opens in a new tab/.test(page));
ok('the page promises no outcome and no measured benefit', !/(proven|clinically (reviewed|tested)|improves|helps you)/i.test(page) && /No study has been done/.test(page));
ok('the menu lists the page only with the switch on', /id !== 'reviewer-code' \|\| REVIEWER_APPLY_ON/.test(menu) && /id: 'reviewer-code'/.test(menu));
ok('the admin page shows the panel only with both reviewer switches on', /REVIEWS_ON && REVIEWER_APPLY_ON && \(phase === 'in' \|\| stats\) && <ApplicationsPanel/.test(admin));
ok('the panel shows a new code once, says the site sends no message, asks for a label that is not a legal name, and offers the days', /Shown once/.test(panel) && /sends no message/.test(panel) && /legal name/.test(panel) && /Days it lasts/.test(panel) && /Revoke now/.test(panel));
ok('the panel calls only the owner-only function', /\/api\/witnessed-review/.test(panel) && !/fetch\('\/api\/(?!witnessed-review)/.test(panel));
ok('the Terms describe applications only with the switch on, and say what is kept, for how long, and that no message is sent', /REVIEWER_APPLY \? \[/.test(terms) && /Ask for a Reviewer Code/.test(terms) && /30 days after it arrived/.test(terms) && /The site sends no message about it/.test(terms) && /not the address they connected from/.test(terms));
ok('the Terms switch needs the reviewer switch too', /REVIEWER_APPLY = COACH_REVIEW && import\.meta\.env\?\.VITE_REVIEWER_APPLY === 'on'/.test(terms));
const { termsDateFor } = await import('../src/lib/legalDocument.ts');
ok('applications do not move the Terms date', termsDateFor({ picker: false, workersAi: false, cells: false }) === 'December 29, 2026');
ok('revoking a code also clears it from the screen if it is still shown', /setShown\(\(cur\) => \(cur && cur\.label === c\.label \? null : cur\)\)/.test(panel));
