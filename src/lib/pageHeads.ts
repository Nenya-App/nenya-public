// Gives each address its own title and canonical link in the page's HTML, so a search engine that reads the HTML without running the app still
// sees which page it is. The app sets the same values after it loads (setCanonical and the title code in src/lib/aboutRoutes.ts); these are the
// same strings, written ahead of time. Used by scripts/write-page-heads.mts after the build.
import { ABOUT_IDS, aboutSectionFromLocation, aboutTitle, canonicalUrl, smithySlugFromPath } from './aboutRoutes.ts';
import { SMITHY_GUIDES } from './smithyData.ts';

/** The title and official address for a path of the app, or null when the path is not an About page or Smithy guide. */
export function headFor(pathname: string): { title: string; canonical: string } | null {
  const slug = smithySlugFromPath(pathname);
  if (slug) {
    const guide = SMITHY_GUIDES.find((g) => g.slug === slug);
    return guide ? { title: `${guide.title} — Nenya`, canonical: canonicalUrl(pathname) } : null;
  }
  const section = aboutSectionFromLocation(pathname);
  if (section === null || (section !== '' && !ABOUT_IDS.includes(section))) return null;
  return { title: aboutTitle(section), canonical: canonicalUrl(pathname) };
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The built home page with this page's own title, canonical link and share-card title and address. Throws if the home page is not shaped as expected. */
export function withHead(html: string, head: { title: string; canonical: string }): string {
  const t = esc(head.title);
  const swap = (re: RegExp, to: string): void => {
    if (!re.test(html)) throw new Error(`page heads: expected to find ${re}`);
    html = html.replace(re, () => to);
  };
  swap(/<title>[^<]*<\/title>/, `<title>${t}</title>`);
  swap(/<meta name="robots" content="index, follow" \/>/, `<meta name="robots" content="index, follow" />\n    <link rel="canonical" href="${esc(head.canonical)}" />`);
  swap(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${esc(head.canonical)}" />`);
  swap(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`);
  swap(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${t}" />`);
  return html;
}
