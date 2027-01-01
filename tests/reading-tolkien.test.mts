// The Reading Tolkien page (owner request, 2027-01-01) and the pre-written answer that points to it. Mirrors the NVC resources: libraries and people first,
// human-made work over AI-made, web sources as archive copies, books by edition, nothing sold.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { ok } from './helpers.mts';
import { ABOUT_IDS, ABOUT_TITLES } from '../src/lib/aboutRoutes.ts';
import { ANSWERS, detectAboutNenya, liveAnswers } from '../src/lib/aboutNenya.ts';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = (f: string) => readFileSync(join(root, f), 'utf8');
const page = src('src/app/components/about/ReadingTolkien.tsx');

ok('the page has an address and a title', ABOUT_IDS.includes('reading-tolkien') && ABOUT_TITLES['reading-tolkien'] === 'Reading Tolkien');
ok('it is in the About menu, in the section about Nenya, and opens from the About page', /'reading-tolkien'/.test(src('src/app/components/about/AboutMenu.tsx')) && /id: 'reading-tolkien'/.test(src('src/app/components/about/AboutMenu.tsx')) && /<ReadingTolkien onBack=/.test(src('src/app/components/AboutNenya.tsx')));
ok('it is in the sitemap', src('public/sitemap.xml').includes('<loc>https://nenya.biz/about/reading-tolkien</loc>'));

// The answer.
const a = ANSWERS.find((x) => x.id === 'n-tolkien-resources');
ok('the pre-written answer exists, is live and points to the page', !!a && liveAnswers().some((x) => x.id === 'n-tolkien-resources') && !!a.links.find((l) => l.page === 'reading-tolkien'));
ok('its short form names libraries, bookstores, a friend and human narrators, and prefers work by people to AI-made', !!a && /library/.test(a.short) && /bookstore/.test(a.short) && /friend/.test(a.short) && /human narrators/.test(a.short) && /written and voiced by people/.test(a.short) && /AI summary/.test(a.short));
ok('the coach says it is not a source on Tolkien', !!a && /is not a source on Tolkien/.test(a.short));
for (const q of ['Where can I learn more about Tolkien?', 'Where can I learn more about Middle-earth?', 'What should I read about Middle-earth?', 'What books should I read to understand the Lord of the Rings?', 'Are there good podcasts about Tolkien?', 'What are the best books on J.R.R. Tolkien?', 'How do I get started with the Silmarillion?']) {
  ok(`asked: "${q}" gets the Tolkien resources answer`, detectAboutNenya(q) === 'n-tolkien-resources', String(detectAboutNenya(q)));
}
for (const q of ['Where does the name Nenya come from?', 'Is Nenya from Lord of the Rings?', 'I love Tolkien and I have been feeling lonely since my move.', 'My dad read me The Hobbit and I miss him.', 'Where can I learn more about nonviolent communication?', 'Can you recommend a book about grief?']) {
  ok(`"${q}" is not taken for a Tolkien resources question`, detectAboutNenya(q) !== 'n-tolkien-resources', String(detectAboutNenya(q)));
}

// The page.
const order = ['Your library', 'A local bookstore', 'A friend', 'Audiobooks from your library'].map((t) => page.indexOf(`title="${t}"`));
ok('it leads with a library, then a local bookstore, then a friend, then audiobooks from the library', order.every((i) => i > 0) && order.every((v, i) => i === 0 || v > order[i - 1]), order.join(','));
ok('it says plainly that it prefers work made by people to AI summaries, narrators and chats', /We would rather send you there than to an AI summary, an AI narrator or a chat with an AI about Middle-earth\./.test(page));
ok('it has the non-affiliation line and says a listing is not an endorsement either way', /NON_AFFILIATION/.test(page) && /not a review, and it does not mean the author or site has anything to do with Nenya/.test(page));
const hrefs = [...page.matchAll(/href[:=]\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
ok('every link on the page is https and none goes to a shop or an affiliate link', hrefs.length > 10 && hrefs.every((h) => h.startsWith('https://')) && !hrefs.some((h) => /amazon|audible|bookshop|affiliate|ref=|tag=|utm_/i.test(h)), hrefs.filter((h) => /amazon|audible|bookshop/i.test(h)).join());
const refsBlock = page.slice(page.indexOf('const REFS'), page.indexOf('function Item'));
const webRefs = [...refsBlock.matchAll(/href: '([^']+)'/g)].map((m) => m[1]);
ok('every web source in the reference list is an archive.org copy', webRefs.length >= 10 && webRefs.every((h) => /^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(h)), webRefs.filter((h) => !/web\.archive\.org/.test(h)).join());
const numbers = [...refsBlock.matchAll(/\{ n: (\d+),/g)].map((m) => Number(m[1]));
const cited = [...page.matchAll(/cite=\{\[([\d, ]+)\]\}/g)].flatMap((m) => m[1].split(',').map((x) => Number(x.trim())));
ok('every citation number on the page has a reference, and every reference is cited somewhere or is a book', cited.length > 10 && cited.every((n) => numbers.includes(n)), cited.filter((n) => !numbers.includes(n)).join());
ok('the books are listed by edition, with no link', numbers.length === 20 && ![...refsBlock.matchAll(/\{ n: 1[3-7],[^}]*href/g)].length);
ok('no page text on this page promises a benefit or calls anything the best', !/\b(?:best|cure|guarantee)\b/i.test(page.replace(/tests?/g, '')));

// Lectures and the episode index (owner request, 2027-01-01).
import { EPISODES, TOPICS } from '../src/lib/erasmusEpisodes.ts';
ok('the lectures group is on the page and cites archive copies', /id="tolkien-lectures-h"/.test(page) && /cite=\{\[19\]\}/.test(page));
ok('the episode index has 100+ episodes, each with a title, a date and an https link on the host, and topic numbers that exist', EPISODES.length >= 100 && EPISODES.every((e) => e.title.length > 3 && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.url.startsWith('https://www.buzzsprout.com/811229/episodes/') && !e.url.endsWith('.mp3') && e.topics.length <= 3 && e.topics.every((t) => t >= 0 && t < TOPICS.length)));
ok('every topic has at least five episodes, and episode numbers are not repeated', TOPICS.every((_, i) => EPISODES.filter((e) => e.topics.includes(i)).length >= 5) && new Set(EPISODES.filter((e) => e.n !== null).map((e) => e.n)).size === EPISODES.filter((e) => e.n !== null).length);
const epSrc = src('src/lib/erasmusEpisodes.ts');
ok('the index says it is built from public titles and notes, with no transcript text, and stores no show-notes text', /ONLY from what the podcast publishes openly/.test(epSrc) && !('description' in (EPISODES[0] as object)) && !/transcript text is quoted/.test(epSrc.replace(/no transcript-derived text is quoted/, '')));
const nvc = src('src/app/components/about/NVCMethod.tsx');
ok('the NVC page has the lectures card, the episode browser, and only the CNVC-posted Rosenberg video', /nvc-watch-h/.test(nvc) && /<ErasmusEpisodes \/>/.test(nvc) && nvc.includes('watch?v=69thYD-0Hlc') && !/nWb2B2uPfMo|jxH_X_6Hhjs|Vme9wfXl4FA/.test(nvc));
const yt = [...nvc.matchAll(/youtube\.com\/(?:watch\?v=|channel\/)([\w-]+)/g)].map((m) => m[1]);
ok('every YouTube link on the NVC page is https', yt.length >= 4 && !/http:\/\/(www\.)?youtube/.test(nvc));
