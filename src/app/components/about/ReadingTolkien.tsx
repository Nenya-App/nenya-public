import React from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { useIsMobile } from '../useIsMobile';
import { ReturnToTop } from '../ReturnToTop';
import { AppFooter } from '../AppFooter';
import { Cite, ReferenceList, type AboutReference } from './AboutReferences';
import { NON_AFFILIATION } from '../../../lib/tolkienNotice';

// Where to learn more about Tolkien, his world and his works (owner request, 2027-01-01). It mirrors the NVC resources on the Our Approach page:
// books and people first, libraries and shops before anything else, and a plain preference for work made by people over AI-made summaries.
// The pre-written answer that points here is `n-tolkien-resources` in src/lib/aboutNenya.ts. Web sources are cited as web.archive.org copies;
// books are cited by edition and have no link. Nothing here says a site, book or show is endorsed by or connected to Nenya.
const PAGE_ID = 'tolkien';

const REFS: AboutReference[] = [
  { n: 1, text: 'Tolkien Studies: An Annual Scholarly Review. West Virginia University Press; journal page at Project MUSE.', href: 'https://web.archive.org/web/20261116033908/https://muse.jhu.edu/journal/299', linkLabel: 'Journal page' },
  { n: 2, text: 'The Tolkien Society (United Kingdom). Home page.', href: 'https://web.archive.org/web/20261117132230/https://www.tolkiensociety.org/', linkLabel: 'Society page' },
  { n: 3, text: 'The Tolkien Society. Publications (the journal Mallorn and the bulletin Amon Hen).', href: 'https://web.archive.org/web/20261115214116/https://www.tolkiensociety.org/society/publications/', linkLabel: 'Publications page' },
  { n: 4, text: 'The Mythopoeic Society. Home page (it publishes the journal Mythlore).', href: 'https://web.archive.org/web/20261208054330/https://www.mythsoc.org/', linkLabel: 'Society page' },
  { n: 5, text: 'Journal of Tolkien Research. Valparaiso University.', href: 'https://web.archive.org/web/20261221124815/https://scholar.valpo.edu/journaloftolkienresearch/', linkLabel: 'Journal page' },
  { n: 6, text: 'Tolkien Gateway. About. A collaborative wiki run by volunteers.', href: 'https://web.archive.org/web/20261115231426/https://tolkiengateway.net/wiki/Tolkien_Gateway:About', linkLabel: 'About page' },
  { n: 7, text: 'Eldamo: An Elvish Lexicon, kept by Paul Strack. A reference to Tolkien\'s invented languages.', href: 'https://web.archive.org/web/20261116092042/https://www.eldamo.org/', linkLabel: 'Site' },
  { n: 8, text: 'TheOneRing.net. Home page; its forums are run by volunteer moderators.', href: 'https://web.archive.org/web/20261223083039/http://www.theonering.net/', linkLabel: 'Site' },
  { n: 9, text: 'Council of Elrond. Home page; it has a Books forum.', href: 'https://web.archive.org/web/20261108020049/https://councilofelrond.com/', linkLabel: 'Site' },
  { n: 10, text: 'The Prancing Pony Podcast (Alan Sisto and Shawn E. Marchese). Listing at Apple Podcasts.', href: 'https://web.archive.org/web/20261204101020/https://podcasts.apple.com/us/podcast/the-prancing-pony-podcast/id1082170831', linkLabel: 'Listing' },
  { n: 11, text: 'Libby, by OverDrive. How libraries lend audiobooks and e-books.', href: 'https://web.archive.org/web/20261227154258/https://www.overdrive.com/apps/libby', linkLabel: 'Libby page' },
  { n: 12, text: 'hoopla. How libraries lend audiobooks and e-books.', href: 'https://web.archive.org/web/20261228233054/https://www.hoopladigital.com/', linkLabel: 'hoopla page' },
  { n: 13, text: 'Carpenter H, with Tolkien C, editors (1981). The Letters of J. R. R. Tolkien. George Allen & Unwin (United Kingdom); Houghton Mifflin (United States). A revised and expanded edition was published in 2023.' },
  { n: 14, text: 'Shippey T (1982). The Road to Middle-earth. George Allen & Unwin. Third edition, HarperCollins, 2005.' },
  { n: 15, text: 'Flieger V (1983). Splintered Light: Logos and Language in Tolkien\'s World. Wm. B. Eerdmans. Revised edition, Kent State University Press, 2002.' },
  { n: 16, text: 'Scull C, Hammond W (2006). The J. R. R. Tolkien Companion and Guide. HarperCollins.' },
  { n: 17, text: 'Drout M, editor (2005). J. R. R. Tolkien Encyclopedia: Scholarship and Critical Assessment. Routledge.' },
  { n: 18, text: 'University of Oxford Podcasts. "Tolkien in Oxford", BBC 1968: a discussion of the 1968 BBC documentary.', href: 'https://web.archive.org/web/20261116060911/https://podcasts.ox.ac.uk/tolkien-oxford-bbc-1968', linkLabel: 'Podcast page' },
  { n: 19, text: 'The Tolkien Society. Videos, including recordings from its annual seminars.', href: 'https://web.archive.org/web/20260313021909/https://www.tolkiensociety.org/category/videos/', linkLabel: 'Videos page' },
  { n: 20, text: 'Mythgard Institute (Signum University). Home page; it offers free lectures on Tolkien and other fantasy.', href: 'https://web.archive.org/web/20261117033840/https://mythgard.org/', linkLabel: 'Institute page' },
];

function Item({ title, href, note, cite }: { title: string; href?: string; note: React.ReactNode; cite?: number[] }) {
  return (
    <Card className="p-4 bg-background/60 border-border">
      <div className="flex items-start gap-3">
        {href && <ExternalLink className="size-4 text-nenya-gold-text mt-1 flex-shrink-0" aria-hidden="true" />}
        <div className="space-y-1">
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-nenya-gold-text transition-colors">
              <h4 className="text-sm">{title}<span className="sr-only"> (opens in a new tab)</span></h4>
            </a>
          ) : (
            <h4 className="text-sm">{title}</h4>
          )}
          <p className="text-xs text-muted-foreground">
            {note}
            {cite && <> <Cite pageId={PAGE_ID} n={cite} /></>}
          </p>
        </div>
      </div>
    </Card>
  );
}

function Group({ id, heading, intro, children }: { id: string; heading: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card className="p-6 bg-muted/30 border-nenya-gold/20">
      <section aria-labelledby={id} className="space-y-4">
        <h2 id={id} className="text-xl text-foreground">{heading}</h2>
        {intro && <p className="text-sm text-muted-foreground">{intro}</p>}
        <div className="space-y-3">{children}</div>
      </section>
    </Card>
  );
}

export default function ReadingTolkien({ onBack }: { onBack: () => void }) {
  const isMobile = useIsMobile();
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const scrollToTop = () => scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div ref={scrollContainerRef} className="size-full overflow-auto scroll-container bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-foreground relative">
      <div className="border-b border-border bg-background/95 backdrop-blur-sm px-4 md:px-6 py-3 md:py-4 sticky top-0 z-10">
        <Button variant="ghost" onClick={onBack} className="gap-2" size={isMobile ? 'sm' : 'default'}>
          <ArrowLeft className="size-4" />
          <span className="hidden sm:inline">Back to About</span>
          <span className="sm:inline md:hidden">Back</span>
        </Button>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 md:py-12 space-y-8">
        <header className="space-y-3">
          <h1 className="text-2xl md:text-4xl">Reading Tolkien</h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            If you want to know more about Tolkien, his world or his books, start with the books themselves and with the people who have studied, edited and read them aloud for a lifetime. This page points to work made by people: books, articles, forums and podcasts.
          </p>
          <p className="text-base text-muted-foreground leading-relaxed">
            We would rather send you there than to an AI summary, an AI narrator or a chat with an AI about Middle-earth. Human-written and human-read work is what the authors and scholars below made, and it is where the details are argued over by people who know the texts.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Nenya&rsquo;s coach is an AI and is not a source on Tolkien. If you ask it where to learn more, it sends you here. A listing on this page is a place to start, not a review, and it does not mean the author or site has anything to do with Nenya.
          </p>
        </header>

        <Group id="tolkien-getting-h" heading="Getting the books" intro="You do not need to buy anything new to read these.">
          <Item title="Your library" note="Ask at the desk. A library can often borrow a book it does not own from another library, and most lend audiobooks too." />
          <Item title="A local bookstore" note="Independent shops can usually order a title they do not have on the shelf, and many carry used copies." />
          <Item title="A friend" note="Someone you know may have a copy they would lend you. It is worth asking." />
          <Item
            title="Audiobooks from your library"
            note="Many libraries lend audiobooks for free with a library card, through Libby or hoopla. Not every library offers both, so check yours."
            cite={[11, 12]}
          />
          <Item
            title="Libby, by OverDrive"
            href="https://www.overdrive.com/apps/libby"
            note="An app that libraries use to lend e-books and audiobooks."
          />
          <Item
            title="hoopla"
            href="https://www.hoopladigital.com/"
            note="Another service libraries use for audiobooks and e-books."
          />
          <Item
            title="Human narrators"
            note="Rob Inglis read The Lord of the Rings unabridged for Recorded Books. Andy Serkis has recorded The Hobbit and The Silmarillion. Both are people reading, not synthetic voices. Look for the narrator&rsquo;s name in your library&rsquo;s catalogue."
          />
        </Group>

        <Group id="tolkien-works-h" heading="Tolkien's own books" intro="Read these first. Every other listing on this page is about them.">
          <Item title="The Hobbit" note="The story that came first in print." />
          <Item title="The Lord of the Rings" note="Usually printed as one volume or as three." />
          <Item title="The Silmarillion" note="Edited and completed by Christopher Tolkien from his father&rsquo;s papers. It is where the history behind the ring called Nenya begins." />
          <Item title="The Letters of J. R. R. Tolkien" note="Selected and edited by Humphrey Carpenter with Christopher Tolkien (first edition 1981; a revised and expanded edition came out in 2023). Tolkien explaining his own work, in his own words." cite={[13]} />
        </Group>

        <Group id="tolkien-scholars-h" heading="Books about Tolkien" intro="Scholarship and biography by people who have spent their careers on the texts. A library or a used bookstore is the place to look.">
          <Item title="The Road to Middle-earth, Tom Shippey" note="A scholar&rsquo;s account of how Tolkien built his mythology (first published 1982; third edition 2005)." cite={[14]} />
          <Item title="Splintered Light: Logos and Language in Tolkien's World, Verlyn Flieger" note="A close study of light, language and meaning, mostly in The Silmarillion (1983; revised 2002)." cite={[15]} />
          <Item title="The J. R. R. Tolkien Companion and Guide, Christina Scull and Wayne G. Hammond" note="A reference on Tolkien&rsquo;s life and writings (2006)." cite={[16]} />
          <Item title="J. R. R. Tolkien Encyclopedia, edited by Michael D. C. Drout" note="A reference work of scholarship and critical assessment (2005)." cite={[17]} />
          <Item title="J. R. R. Tolkien: A Biography, Humphrey Carpenter" note="A life of Tolkien written with access to his papers. Ask your library for the edition it holds." />
        </Group>

        <Group id="tolkien-articles-h" heading="Articles and journals" intro="Peer-reviewed or editor-reviewed, and written by people. Most university libraries hold them, and many public libraries can get an article for you.">
          <Item title="Tolkien Studies" href="https://muse.jhu.edu/journal/299" note="An annual scholarly review from West Virginia University Press." cite={[1]} />
          <Item title="Mythlore" href="https://www.mythsoc.org/" note="A scholarly journal from the Mythopoeic Society." cite={[4]} />
          <Item title="Journal of Tolkien Research" href="https://scholar.valpo.edu/journaloftolkienresearch/" note="A journal from Valparaiso University." cite={[5]} />
          <Item title="Mallorn and Amon Hen" href="https://www.tolkiensociety.org/society/publications/" note="The Tolkien Society&rsquo;s annual journal and its bulletin." cite={[3]} />
        </Group>

        <Group id="tolkien-community-h" heading="Societies, forums and references" intro="Places where people who have read the books talk about them. Forums vary, so read a community&rsquo;s rules before you join.">
          <Item title="The Tolkien Society" href="https://www.tolkiensociety.org/" note="A society of readers in the United Kingdom with members in other countries." cite={[2]} />
          <Item title="The Mythopoeic Society" href="https://www.mythsoc.org/" note="A society that publishes the journal Mythlore." cite={[4]} />
          <Item title="TheOneRing.net forums" href="https://www.theonering.net/" note="Forums run by volunteer moderators." cite={[8]} />
          <Item title="Council of Elrond, Books forum" href="https://www.councilofelrond.com/" note="A forum for talking about Tolkien&rsquo;s writings." cite={[9]} />
          <Item title="Tolkien Gateway" href="https://tolkiengateway.net/" note="A wiki written by volunteers, open to anyone to edit. Check what it says against the books." cite={[6]} />
          <Item title="Eldamo" href="https://eldamo.org/" note="A reference to Tolkien&rsquo;s invented languages, kept by one person and still marked as a draft." cite={[7]} />
        </Group>

        <Group id="tolkien-lectures-h" heading="Lectures and talks" intro="Recordings of people teaching and talking about Tolkien. Many are free.">
          <Item title="The Tolkien Society videos" href="https://www.tolkiensociety.org/category/videos/" note="Recordings from the Society&rsquo;s annual seminars, where researchers and readers give short papers on a theme." cite={[19]} />
          <Item title="Mythgard Institute free lectures" href="https://mythgard.org/" note="Weekly public lectures on The Lord of the Rings and other works, given by a teacher of Tolkien and medieval literature." cite={[20]} />
          <Item title="Tolkien in Oxford (BBC, 1968): a discussion" href="https://podcasts.ox.ac.uk/tolkien-oxford-bbc-1968" note="A University of Oxford podcast about the 1968 BBC documentary in which Tolkien is interviewed in Oxford. The full documentary is held by the BBC Archive." cite={[18]} />
        </Group>

        <Group id="tolkien-podcasts-h" heading="Podcasts" intro="Talk by people who know the books. You can also search for these names in your podcast app.">
          <Item title="The Prancing Pony Podcast" href="https://podcasts.apple.com/us/podcast/the-prancing-pony-podcast/id1082170831" note="Alan Sisto and Shawn E. Marchese, talking through Tolkien&rsquo;s world. Its listings disagree about whether it is still making new episodes, so check." cite={[10]} />
          <Item title="The Tolkien Professor" note="Corey Olsen&rsquo;s lectures and discussions, from an academic point of view. He also teaches Exploring The Lord of the Rings through Mythgard." />
          <Item title="The Legendarium Podcast, Talkin' Tolkien and Today's Tolkien Times" note="Three more, each with its own style. Today&rsquo;s Tolkien Times is short." />
        </Group>

        <ReferenceList pageId={PAGE_ID} items={REFS} intro="Web pages are linked as copies kept by the Internet Archive. Books are listed by edition; ask a library or bookstore for the one you want." />

        <p className="text-xs text-muted-foreground leading-relaxed">{NON_AFFILIATION}</p>

        <ReturnToTop onClick={scrollToTop} />
      </div>

      <AppFooter />
    </div>
  );
}
