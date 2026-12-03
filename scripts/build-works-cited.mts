// Writes docs/works-cited.md from the site's own source, so the list cannot drift from the pages.
//   node scripts/build-works-cited.mts
// tests/works-cited.test.mts fails when the committed file is out of date. Nothing here fetches anything or fills in a missing detail.
// Read: the About reference lists, the "learn more" lists and links, the learning cards, ATTRIBUTIONS.md and docs/REFERENCE_LINKS.md.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { LEARNING_CARDS_DATA } from '../src/lib/learningCardsData.ts';
import { KNOWN_RESOURCE_DOMAINS } from '../src/lib/externalLinks.ts';
import { WAITING_CITATIONS } from './lib/waiting-citations.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f: string) => readFileSync(root + f, 'utf8').replace(/\r\n/g, '\n');
const walk = (dir: string): string[] =>
  readdirSync(root + dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`])).sort();
const pageName = (f: string) => f.split('/').pop()!.replace(/\.(tsx?|html|txt)$/, (m) => (m === '.html' || m === '.txt' ? m : ''));
const unique = <T,>(a: T[]) => [...new Set(a)];
const byText = (a: string, b: string) => a.localeCompare(b, 'en', { sensitivity: 'base' }) || (a < b ? -1 : a > b ? 1 : 0);
const isArchive = (u: string) => /^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(u);
const doiFromUrl = (u: string) => /^https:\/\/doi\.org\/(10\..+)$/.exec(u)?.[1];
const link = (u: string, label: string) => `[${label}](<${u}>)`;
const plain = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

interface Citation { page: string; text: string; doi?: string; href?: string; further?: boolean }

// ---------- reference entries written in the About pages ----------
function referenceEntries(file: string): Citation[] {
  const src = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true);
  const out: Citation[] = [];
  const visit = (node: ts.Node, further: boolean) => {
    if (ts.isVariableDeclaration(node) && /FURTHER_READING/.test(node.name.getText())) further = true;
    if (ts.isObjectLiteralExpression(node)) {
      const props: Record<string, string> = {};
      for (const p of node.properties) {
        if (!ts.isPropertyAssignment(p)) continue;
        const key = p.name.getText().replace(/['"]/g, '');
        if (ts.isStringLiteralLike(p.initializer) || ts.isNumericLiteral(p.initializer)) props[key] = p.initializer.text;
      }
      if (props.text && (props.n || further)) {
        const marked = /^Further reading, not counted as support:\s*/;
        out.push({ page: pageName(file), text: props.text.replace(marked, ''), doi: props.doi, href: props.href, further: further || marked.test(props.text) });
      }
    }
    ts.forEachChild(node, (c) => visit(c, further));
  };
  visit(src, false);
  // The biosocial list is shown by the BioSocialDesign page.
  return out.map((c) => (c.page === 'biosocialReferences' ? { ...c, page: 'BioSocialDesign' } : c));
}

// ---------- papers named in ATTRIBUTIONS.md ----------
interface Credit { heading: string; lines: string[]; links: string[] }
const urlsIn = (s: string) => unique([...s.matchAll(/https?:\/\/[^\s<>)\]`"]+/g)].map((m) => m[0].replace(/[.,;:]+$/, '')));

function attributions(): { credits: Credit[]; papers: Citation[] } {
  const credits: Credit[] = [];
  const papers: Citation[] = [];
  let fenced = false;
  let current: Credit = { heading: 'Components and photos', lines: [], links: [] };
  const close = () => {
    if (!current.lines.length) return;
    current.links = urlsIn(current.lines.join('\n'));
    credits.push(current);
    const field = (name: string) => current.lines.find((l) => new RegExp(`^- ${name}:`).test(l))?.replace(new RegExp(`^- ${name}:\\s*`), '');
    for (const line of current.lines.filter((l) => /^- (Paper|Title):/.test(l))) {
      const quoted = /"([^"]+)"/.exec(line);
      if (!quoted) continue;
      const body = line.replace(/^- (Paper|Title):\s*/, '');
      const authors = (body.startsWith('"') ? field('Creators') ?? '' : body.slice(0, body.indexOf('"'))).replace(/[,.\s]+$/, '');
      const rest = body.slice(body.indexOf('"') + quoted[0].length);
      const year = /\b(19|20)\d{2}\b/.exec(rest.replace(/<[^>]*>|https?:\S+|arXiv:\S+/g, ''))?.[0];
      const venue = rest.replace(/<[^>]*>/g, '').replace(/If you use .*$/, '').replace(/\(\s*\)/g, '').replace(/^[\s,.()]+|[\s,.:()]+$/g, '');
      const url = urlsIn(line)[0];
      papers.push({ page: 'ATTRIBUTIONS.md', text: `${authors}${year ? ` (${year})` : ''}. ${quoted[1]}. ${venue}${venue.split('(').length > venue.split(')').length ? ')' : ''}.`, href: url });
    }
  };
  for (const line of read('ATTRIBUTIONS.md').split('\n')) {
    if (line.startsWith('```')) { fenced = !fenced; continue; }
    if (fenced) continue;
    if (line.startsWith('## ')) { close(); current = { heading: line.slice(3).trim(), lines: [], links: [] }; } else if (line.trim()) current.lines.push(line);
  }
  close();
  return { credits, papers };
}

// ---------- one entry per work ----------
interface Work { cites: Citation[] }
function parts(text: string) {
  const dated = /^(.*?)\s*\((\d{4})\)\.\s*(.*)$/.exec(text);
  const authors = dated ? dated[1] : text.split('. ')[0];
  const after = dated ? dated[3] : text.slice(authors.length + 2);
  const title = after.split(/(?<=[.?!])\s/)[0] ?? '';
  const first = authors.split(/[,;&]| and /)[0].trim().split(/\s+/);
  // "Lieberman M" and "Esben Kran" both give the family name.
  const initials = first.length > 1 && /^[A-Z]{1,3}\.?$/.test(first[first.length - 1]);
  return { authors, year: dated?.[2], title: plain(title), surname: plain(first[initials ? first.length - 2 : first.length - 1] ?? '') };
}
const doiOf = (c: Citation) => (c.doi ?? (c.href ? doiFromUrl(c.href) : undefined))?.toLowerCase();

function group(cites: Citation[]): Work[] {
  const works: Work[] = [];
  const index = new Map<string, Work>();
  for (const c of cites) {
    const p = parts(c.text);
    const keys = [doiOf(c) && `doi:${doiOf(c)}`, p.title && `title:${p.surname}|${p.title}`].filter(Boolean) as string[];
    const found = unique(keys.map((k) => index.get(k)).filter(Boolean) as Work[]);
    const work = found[0] ?? { cites: [] };
    if (!found.length) works.push(work);
    for (const other of found.slice(1)) {
      work.cites.push(...other.cites);
      works.splice(works.indexOf(other), 1);
      for (const [k, v] of index) if (v === other) index.set(k, work);
    }
    work.cites.push(c);
    for (const k of keys) index.set(k, work);
  }
  return works;
}

const STATUS = {
  archived: 'archived copy (link)',
  waiting: "waiting for a person's check",
  live: 'live link used as a citation',
  doi: 'DOI only, no link',
  none: 'no link and no DOI',
};
function statusOf(w: Work): keyof typeof STATUS {
  const hrefs = w.cites.map((c) => c.href).filter(Boolean) as string[];
  if (hrefs.some(isArchive)) return 'archived';
  if (hrefs.some((u) => WAITING_CITATIONS.has(u))) return 'waiting';
  if (hrefs.length) return 'live';
  return w.cites.some(doiOf) ? 'doi' : 'none';
}
const mainText = (w: Work) => w.cites.map((c) => c.text).sort((a, b) => b.length - a.length || byText(a, b))[0];

// ---------- quotations and named sources that no reference list entry covers ----------
// Kept by hand: add a line when a page quotes or credits something outside its list. A line drops out when its words leave the page.
const UNLISTED: [file: string, words: string, note: string][] = [
  ['about/NamePhilosophy.tsx', 'merely to be there was a cure', 'quotes The Fellowship of the Ring (Book 2, chapter 1); no list entry, no edition or page'],
  ['about/SixGateways.tsx', 'Mirror of Galadriel in', 'refers to The Fellowship of the Ring (Book 2, chapter 7); no list entry, no edition or page'],
  ['about/NVCMethod.tsx', 'Rosenberg described it as rooted in', 'reports what Marshall Rosenberg wrote; no Rosenberg entry in the page list'],
  ['about/AboutTheFounder.tsx', "Marshall Rosenberg's method", "states Rosenberg's idea; no Rosenberg entry in the page list"],
  ['about/TheoryU.tsx', 'Scharmer&rsquo;s own books', "describes Otto Scharmer's framework and books; no Scharmer book entry in the page list"],
  ['about/AboutCoach.tsx', 'Conversations from the Heart podcast', 'credits a podcast as source material; no list entry'],
];

export function buildWorksCited(): string {
  const aboutDir = 'src/app/components/about';
  const aboutFiles = walk(aboutDir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('AboutReferences.tsx'));
  const listed = aboutFiles.flatMap(referenceEntries);

  // "Where you can learn more" lists name their works in the link text.
  const learnMore: Citation[] = aboutFiles.flatMap((f) =>
    [...read(f).matchAll(/<L href="([^"]+)">([^<]+)<\/L>/g)].map((m) => ({ page: pageName(f), href: m[1], text: m[2].replace(/&ldquo;|&rdquo;/g, '"').replace(/&rsquo;/g, '’').replace(/&amp;/g, '&') })));

  const { credits, papers } = attributions();
  const works = group([...listed, ...papers]);
  // A learn-more item joins the work that has the same link; otherwise it is listed on its own.
  const alone: Citation[] = [];
  for (const c of learnMore) {
    const w = works.find((x) => x.cites.some((y) => y.href === c.href));
    if (w) w.cites.push({ ...c, text: mainText(w) }); else alone.push(c);
  }
  works.push(...group(alone));

  // Learning cards give short citations and one link each. A card whose DOI matches a listed work joins it.
  const cards = new Map<string, { ids: string[]; where: string[] }>();
  const cardsOn = new Map<Work, string[]>();
  for (const card of LEARNING_CARDS_DATA) {
    if (!card.url) continue;
    const doi = doiFromUrl(card.url)?.toLowerCase();
    const w = doi ? works.find((x) => x.cites.some((c) => doiOf(c) === doi)) : undefined;
    if (w) cardsOn.set(w, [...(cardsOn.get(w) ?? []), card.id]);
    const e = cards.get(card.url) ?? { ids: [], where: [] };
    e.ids.push(card.id);
    e.where.push(card.where);
    cards.set(card.url, e);
  }

  works.sort((a, b) => byText(mainText(a), mainText(b)));

  const counts: Record<string, number> = {};
  const workLines = works.map((w) => {
    const status = statusOf(w);
    counts[status] = (counts[status] ?? 0) + 1;
    const dois = unique(w.cites.map(doiOf).filter(Boolean) as string[]);
    const shownDois = dois.map((d) => w.cites.find((c) => c.doi?.toLowerCase() === d)?.doi ?? d);
    const hrefs = unique(w.cites.map((c) => c.href).filter(Boolean) as string[]).sort(byText);
    const pages = unique(w.cites.map((c) => c.page + (c.further ? ' (further reading)' : ''))).sort(byText);
    if (cardsOn.has(w)) pages.push(`learning cards ${cardsOn.get(w)!.join(', ')}`);
    return [
      `- ${mainText(w)}${shownDois.map((d) => ` doi:${d}`).join('')}`,
      `  - Cited by: ${pages.join(', ')}`,
      `  - Status: ${STATUS[status]}${hrefs.length ? ': ' + hrefs.map((u) => link(u, isArchive(u) ? 'archived copy' : 'live link')).join(', ') : ''}`,
    ].join('\n');
  });

  const cardLines = [...cards].map(([url, c]) => ({ text: unique(c.where).join(' / '), url, ids: c.ids }))
    .sort((a, b) => byText(a.text, b.text))
    .map((c) => `- ${c.text}\n  - Cards: ${c.ids.join(', ')}\n  - ${isArchive(c.url) ? 'Archived copy' : 'Live link'}: <${c.url}>`);

  // ---------- links that are not citations ----------
  const terms = read('docs/REFERENCE_LINKS.md').split('\n')
    .map((l) => /^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(https?:\/\/\S+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/.exec(l))
    .filter(Boolean).map((m) => ({ term: m![1], url: m![3], source: m![4], checked: m![5] }));
  const siteFiles = [...walk('src/app'), ...walk('src/coach'), ...walk('src/verify'), 'src/lib/coachService.ts', 'src/lib/feelingsNeeds.ts',
    'index.html', ...walk('public').filter((f) => /\.(html|txt)$/.test(f) && !f.endsWith('mind-facts.txt'))]
    .filter((f) => /\.(tsx?|html|txt)$/.test(f));
  const cited = new Set([...listed, ...learnMore].map((c) => c.href).filter(Boolean));
  const other = new Map<string, string[]>();
  const inCode = new Set<string>();
  // A link waiting for its check can also sit in a page's text, outside the list.
  const waiting = new Map<string, string[]>();
  for (const c of listed) if (c.href && WAITING_CITATIONS.has(c.href)) waiting.set(c.href, unique([...(waiting.get(c.href) ?? []), c.page]));
  for (const f of siteFiles) {
    for (const line of read(f).split('\n')) {
      if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) continue;
      for (const m of line.matchAll(/https:\/\/[^\s'"`<>{}$\\]+/g)) {
        // Brackets can be part of an address; trailing punctuation is not.
        let url = m[0].replace(/[.,;:]+$/, '');
        while (url.endsWith(')') && url.split(')').length > url.split('(').length) url = url.slice(0, -1);
        inCode.add(url);
        if (WAITING_CITATIONS.has(url)) {
          const where = line.includes(`href: '${url}'`) || line.includes(`href: "${url}"`) ? pageName(f) : `${pageName(f)} (in the page text)`;
          if (!(waiting.get(url) ?? []).includes(pageName(f)) || where !== pageName(f)) waiting.set(url, unique([...(waiting.get(url) ?? []), where]));
          continue;
        }
        // The site's own pages and code, page metadata, and addresses the code only talks to are not references.
        if (/^https:\/\/(nenya\.biz|github\.com\/Nenya-App|schema\.org|www\.gnu\.org|challenges\.cloudflare\.com)/.test(url) || cited.has(url) || terms.some((t) => t.url === url)) continue;
        other.set(url, unique([...(other.get(url) ?? []), pageName(f)]));
      }
    }
  }
  const termLines = terms.map((t) => `- ${t.term}: ${link(t.url, t.source)} (checked ${t.checked})`).sort(byText);
  const otherLines = [...other].sort(([a], [b]) => byText(a, b)).map(([u, f]) => `- <${u}> (${f.sort(byText).join(', ')})`);

  // ---------- needs attention ----------
  const attention: string[] = [];
  const livePages = new Map<string, number>();
  for (const c of [...listed, ...learnMore]) if (c.href && !isArchive(c.href) && !WAITING_CITATIONS.has(c.href)) livePages.set(c.page, (livePages.get(c.page) ?? 0) + 1);
  const section = (title: string, items: string[]) => { if (items.length) attention.push(`### ${title}\n\n${items.map((i) => `- ${i}`).join('\n')}`); };
  section('Live links used as citations on pages', [...livePages].sort(([a], [b]) => byText(a, b)).map(([p, n]) => `${p}: ${n} link${n === 1 ? '' : 's'} that ${n === 1 ? 'is' : 'are'} not an archived copy`));
  const cardLive = [...cards].filter(([u]) => !isArchive(u));
  section('Live links used as citations elsewhere', [
    ...(cardLive.length ? [`Learning cards: ${cardLive.length} links that are not archived copies (listed under "Learning cards")`] : []),
    ...(papers.some((p) => p.href) ? [`ATTRIBUTIONS.md: ${papers.filter((p) => p.href && !isArchive(p.href)).length} paper links that are not archived copies`] : []),
  ]);
  section("Waiting for a person's check", [...waiting].map(([u, p]) => `${p.sort(byText).join(', ')}: <${u}>`).sort(byText));
  section('Quotations and named sources without a source entry', UNLISTED.filter(([f, words]) => read(`src/app/components/${f}`).includes(words)).map(([f, , note]) => `${pageName(f)}: ${note}`));
  const short = (w: Work) => `${parts(mainText(w)).authors}, "${mainText(w).replace(/^.*?\(\d{4}\)\.\s*/, '').split(/(?<=[.?!])\s/)[0]}"`;
  const inconsistent: string[] = [];
  for (const w of works) {
    const own = w.cites.filter((c) => !learnMore.some((l) => l.page === c.page && l.href === c.href));
    const differ: string[] = [];
    const show = (label: string, value: (c: Citation) => string | undefined) => {
      const seen = new Map<string, string[]>();
      for (const c of own) { const v = value(c) ?? 'none'; seen.set(v, unique([...(seen.get(v) ?? []), c.page])); }
      if (seen.size > 1) differ.push(`${label} (${[...seen].map(([v, p]) => `${v} on ${p.sort(byText).join(', ')}`).sort(byText).join('; ')})`);
    };
    show('year', (c) => parts(c.text).year);
    show('DOI', doiOf);
    show('link', (c) => (!c.href ? undefined : isArchive(c.href) ? c.href.replace(/^.*?\/web\/(\d{14}).*$/, 'archive $1') : 'live'));
    if (unique(own.map((c) => parts(c.text).title)).length > 1) differ.push('title wording');
    if (differ.length) inconsistent.push(`${short(w)}: ${differ.join(', ')} differs`);
  }
  section('The same work entered in different ways', inconsistent.sort(byText));
  section('Missing year or author', works.filter((w) => w.cites.some((c) => !parts(c.text).year || !parts(c.text).authors)).map((w) => {
    const m = mainText(w);
    return `${m} (${unique(w.cites.map((c) => c.page)).join(', ')})`;
  }));
  const shortOnly = [...cards].filter(([u]) => !works.some((w) => cardsOn.has(w) && w.cites.some((c) => doiOf(c) === doiFromUrl(u)?.toLowerCase()))).flatMap(([, c]) => c.ids);
  section('Learning card citations with no matching full reference', shortOnly.length ? [`Short form only: ${shortOnly.sort(byText).join(', ')}`] : []);
  section('"Learn more" table out of step with the code', terms.filter((t) => !inCode.has(t.url)).map((t) => `${t.term}: the address in docs/REFERENCE_LINKS.md is not in the code`));

  return `# Works cited

<!-- GENERATED by scripts/build-works-cited.mts. Do not edit by hand. -->

Every work the Nenya site cites, made from the site's own source. To bring it up to date, run \`node scripts/build-works-cited.mts\` and commit the result.

Web sources are meant to be cited as web.archive.org copies; live service links (helplines and the like) stay live; books are cited by edition and page. Nothing here has been looked up or filled in beyond what the source files say, and no link was checked while making it.

## Counts

${works.length} works.

${(Object.keys(STATUS) as (keyof typeof STATUS)[]).map((k) => `- ${STATUS[k]}: ${counts[k] ?? 0}`).join('\n')}

## Works

${workLines.join('\n')}

## Learning cards

The short citations printed on the learning cards, one item for each address.

${cardLines.join('\n')}

## Credits from ATTRIBUTIONS.md

Software, data, pictures and documents the project credits. Their licences and terms are in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md). Papers named there are also in "Works".

${credits.map((c) => `- ${c.heading}${c.links.length ? ': ' + c.links.map((u) => `<${u}>`).join(', ') : ''}`).sort(byText).join('\n')}

## Live service and learn-more links

These are not citations. Helplines given only as phone numbers are not listed; they are in \`src/lib/safetyFlags.ts\`.

### "Learn more" links beside terms

${termLines.join('\n')}

### Other links on the site

${otherLines.join('\n')}
${KNOWN_RESOURCE_DOMAINS.filter((d) => !d.startsWith('github.com')).map((d) => `- ${d} (support resources)`).join('\n')}

The touch surface pictures link to their originals one by one; they are listed in \`src/lib/touchTexturesData.ts\`.

## Needs attention

${attention.join('\n\n')}
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(root + 'docs/works-cited.md', buildWorksCited());
  console.log('wrote docs/works-cited.md');
}
