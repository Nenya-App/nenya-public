// "Read this page" on the information pages (docs/read-this-page.md): the device's own voice, a paragraph at a time. Nothing is sent or saved.
// Plain DOM, so the app (PageVoice.tsx) and the static Why Nenya page (pageReaderStatic.ts) use the same code.
import { chunks, pickVoice, type VoiceLike } from './readAloud.ts';
import { forSpeech } from './forSpeech.ts';

export interface Block { text: string; el: any }
export const SPEEDS = [0.75, 1, 1.25, 1.5];

const SKIP = /^(NAV|FOOTER|SVG|SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SELECT|INPUT|TEXTAREA|CANVAS|IFRAME|AUDIO|VIDEO|BUTTON)$/;
const INLINE = /^(A|ABBR|B|BDI|CITE|CODE|DFN|EM|I|KBD|MARK|Q|S|SMALL|SPAN|STRONG|SUB|SUP|TIME|U|VAR)$/;
const HEADING = /^H[1-6]$/;

const tagOf = (el: any): string => String(el.tagName).toUpperCase();
const kids = (el: any): any[] => Array.from(el.childNodes ?? []);
const holdsText = (el: any): boolean => kids(el).some((k) => k.nodeType === 1 && (HEADING.test(tagOf(k)) || tagOf(k) === 'P' || holdsText(k)));

/** What is read, in page order. `hidden` says what the page is not showing. */
export function collectBlocks(root: any, hidden: (el: any) => boolean = () => false): Block[] {
  const out: Block[] = [];
  let run = '';
  let owner: any = root;
  const flush = (prefix = '') => {
    const text = run.replace(/\s+/g, ' ').trim();
    run = '';
    if (/[\p{L}\p{N}]/u.test(text)) out.push({ text: prefix + text, el: owner });
  };
  const textOf = (el: any): string => (el.nodeType === 3 ? el.textContent : kids(el).map(textOf).join(''));
  const walk = (el: any, parent: any) => {
    for (const node of kids(el)) {
      if (node.nodeType === 3) { run += node.textContent; continue; }
      if (node.nodeType !== 1) continue;
      const tag = tagOf(node);
      if (node.getAttribute('aria-hidden') === 'true' || node.getAttribute('data-read-skip') !== null || hidden(node)) continue;
      // A button is a control, unless it is a section's title or a whole card of text.
      if (SKIP.test(tag) && !(tag === 'BUTTON' && (HEADING.test(tagOf(el)) || holdsText(node)))) continue;
      if (tag === 'BR') run += ' ';
      else if (INLINE.test(tag) || (tag === 'BUTTON' && HEADING.test(tagOf(el)))) walk(node, parent);
      else if (tag === 'TR') {
        flush();
        owner = node;
        run = kids(node).filter((c) => c.nodeType === 1).map(textOf).join(', ');
        flush();
        owner = parent;
      } else {
        flush();
        owner = node;
        walk(node, node);
        flush(HEADING.test(tag) ? 'Heading: ' : '');
        owner = parent;
      }
    }
  };
  walk(root, root);
  flush();
  return out;
}

interface Utterance { voice: any; lang: string; rate: number; onend: any; onerror: any }
interface Synth { speak: (u: any) => void; cancel: () => void }
export type ReaderState = 'idle' | 'reading' | 'paused';

export function createPageReader(synth: Synth, make: (text: string) => Utterance, onChange: (state: ReaderState, index: number) => void) {
  let state: ReaderState = 'idle';
  let blocks: Block[] = [];
  let voice: VoiceLike;
  let alive: (block: Block) => boolean = () => true;
  let index = 0;
  let rate = 1;
  let round = 0; // events from anything already cancelled are ignored
  const set = (next: ReaderState) => { state = next; onChange(state, index); };
  const cancel = () => { round++; synth.cancel(); };
  const stop = () => { if (state === 'idle') return; cancel(); set('idle'); };
  const speak = () => {
    const block = blocks[index];
    if (!block || !alive(block)) { stop(); return; }
    const parts = chunks(forSpeech(block.text));
    const mine = ++round;
    let left = parts.length;
    set('reading');
    for (const part of parts) {
      const u = make(part);
      u.voice = voice;
      u.lang = voice.lang.replace('_', '-');
      u.rate = rate;
      u.onend = () => {
        if (mine !== round || --left > 0) return;
        index++;
        if (index >= blocks.length) set('idle');
        else speak();
      };
      u.onerror = () => { if (mine === round) stop(); }; // cancelled by something else
      synth.speak(u);
    }
  };
  return {
    get state() { return state; },
    get rate() { return rate; },
    start(list: Block[], with_: VoiceLike, stillThere: (block: Block) => boolean = () => true) {
      cancel();
      blocks = list;
      voice = with_;
      alive = stillThere;
      index = 0;
      speak();
    },
    pause() { if (state !== 'reading') return; cancel(); set('paused'); },
    resume() { if (state === 'paused') speak(); },
    setRate(next: number) {
      rate = next;
      if (state === 'reading') { cancel(); speak(); }
    },
    stop,
  };
}

const NO_VOICE = 'This browser has no voice that runs on this device, so this page cannot be read aloud here.';
const NOTE = 'Uses a voice on this device; nothing is sent. If you use a screen reader, use one or the other.';

/** Puts the controls under the page heading inside `root`. Returns the way to take them out again. */
export function mountPageReader(root: HTMLElement): () => void {
  const synth = window.speechSynthesis;
  const doc = root.ownerDocument;
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string, text = ''): HTMLElementTagNameMap[K] => {
    const el = doc.createElement(tag);
    el.style.cssText = css;
    el.textContent = text;
    return el;
  };
  const control = 'font:inherit;color:inherit;background:var(--background,var(--bg,Canvas));border:1px solid currentColor;border-radius:6px;padding:8px 14px;min-height:44px;min-width:44px;cursor:pointer';
  const host = make('div', '');
  host.setAttribute('data-read-skip', '');
  const bar = make('div', '');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Read this page aloud');
  const main = make('button', control, 'Read this page');
  const stop = make('button', control, 'Stop');
  const speedLabel = make('label', 'display:inline-flex;gap:6px;align-items:center', 'Speed');
  const speed = make('select', control);
  for (const s of SPEEDS) {
    const option = make('option', '', `${s}×`);
    option.value = String(s);
    option.selected = s === 1;
    speed.append(option);
  }
  speedLabel.append(speed);
  main.type = stop.type = 'button';
  bar.append(main, stop, speedLabel);
  const note = make('p', 'margin:6px 0 0;font-size:0.875rem', NOTE);
  host.append(bar, note);

  let outlined: HTMLElement | null = null;
  const outline = (el: HTMLElement | null) => {
    if (outlined) outlined.style.outline = outlined.style.outlineOffset = '';
    outlined = el;
    if (!el) return;
    el.style.outline = '3px solid currentColor';
    el.style.outlineOffset = '3px';
    const box = el.getBoundingClientRect();
    if (box.top < 80 || box.bottom > window.innerHeight - 140) el.scrollIntoView({ block: 'center', behavior: 'instant' });
  };

  const layout = (state: ReaderState) => {
    const active = state !== 'idle';
    main.textContent = state === 'reading' ? 'Pause' : state === 'paused' ? 'Resume' : 'Read this page';
    stop.hidden = speedLabel.hidden = !active;
    speedLabel.style.display = active ? 'inline-flex' : 'none';
    note.hidden = active;
    host.style.cssText = 'padding:12px 16px';
    // While reading, the controls stay at the bottom of the screen, so that Stop is always in reach.
    bar.style.cssText = `display:flex;flex-wrap:wrap;gap:8px;align-items:center;${active ? 'position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:250;max-width:calc(100vw - 96px);padding:8px;border:1px solid currentColor;border-radius:8px;background:var(--background,var(--bg,Canvas));color:var(--foreground,var(--fg,CanvasText))' : ''}`;
    root.style.paddingBottom = active ? '80px' : '';
  };

  const reader = synth
    ? createPageReader(synth, (text) => new SpeechSynthesisUtterance(text), (state, index) => {
        layout(state);
        outline(state === 'idle' ? null : (blocks[index]?.el ?? null));
      })
    : null;

  let blocks: Block[] = [];
  let voice: VoiceLike | null = null;
  const hidden = (el: Element) => { const style = window.getComputedStyle(el); return style.display === 'none' || style.visibility === 'hidden'; };
  const halt = () => reader?.stop();

  main.addEventListener('click', () => {
    if (!reader || !voice) return;
    if (reader.state === 'reading') reader.pause();
    else if (reader.state === 'paused') reader.resume();
    else {
      blocks = collectBlocks(root, hidden);
      reader.start(blocks, voice, (b) => b.el.isConnected);
    }
  });
  stop.addEventListener('click', () => { halt(); main.focus(); });
  speed.addEventListener('change', () => reader?.setRate(Number(speed.value)));

  // Under the header that holds the page heading; at the top of a page with no heading.
  let heading: Element | null = null;
  const place = () => {
    const found = root.querySelector('h1') ?? root.querySelector('h2');
    if (host.isConnected && found === heading) return;
    if (heading && found !== heading) halt(); // another page
    heading = found;
    const after = found?.closest('.sticky, .border-b') ?? found;
    if (after && after !== root && root.contains(after)) after.after(host);
    else root.prepend(host);
  };

  let waited = 0;
  const load = () => {
    voice = synth ? (pickVoice(synth.getVoices()) as VoiceLike | null) : null;
    if (voice) { window.clearTimeout(waited); bar.hidden = false; bar.style.display = 'flex'; if (reader?.state === 'idle') note.textContent = NOTE; }
  };
  const noVoice = () => { if (!voice) { bar.hidden = true; bar.style.display = 'none'; note.textContent = NO_VOICE; } };

  layout('idle');
  bar.hidden = true;
  bar.style.display = 'none';
  note.textContent = '';
  place();
  load();
  if (!voice) {
    if (synth) waited = window.setTimeout(noVoice, 2000); // voices arrive late in some browsers
    else noVoice();
  }

  const watcher = new MutationObserver(() => {
    if (reader && reader.state !== 'idle' && blocks.some((b) => !b.el.isConnected)) halt();
    place();
  });
  watcher.observe(root, { childList: true, subtree: true });
  const onHidden = () => { if (doc.visibilityState === 'hidden') halt(); };
  synth?.addEventListener?.('voiceschanged', load);
  doc.addEventListener('visibilitychange', onHidden);
  window.addEventListener('pagehide', halt);
  window.addEventListener('popstate', halt);
  window.addEventListener('nenya:leaving', halt);

  return () => {
    halt();
    watcher.disconnect();
    window.clearTimeout(waited);
    synth?.removeEventListener?.('voiceschanged', load);
    doc.removeEventListener('visibilitychange', onHidden);
    window.removeEventListener('pagehide', halt);
    window.removeEventListener('popstate', halt);
    window.removeEventListener('nenya:leaving', halt);
    host.remove();
  };
}
