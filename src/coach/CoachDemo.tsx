import { writingAidMode } from '../lib/writingAid';
import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, Send } from 'lucide-react';
import NenyaLogo from '../app/components/NenyaLogo';
import { Button } from '../app/components/ui/button';
import { Textarea } from '../app/components/ui/textarea';
import { getGradientMidpoint, getReadableTextColor } from '../app/components/ColorUtils';
import { checkConversation, outrankedBy, type SafetyFlag } from '../lib/safetyFlags';
import { checkMessageForm, SHORT_NOTICE, UNCLEAR_NOTICE, type FormProblem } from '../lib/messageGate';
import { notConfidentlyEnglish, LANGUAGE_NOTICE, LANGUAGE_ACK_LABEL, LANGUAGE_SCREEN_FAILED_NOTICE } from '../lib/languageGate';
import { scrubPII, describeScrub } from '../lib/piiScrub';
import { playSignature, signatureNotes } from '../lib/sessionSound';
import { NO_SOUND_HINT } from '../lib/soundWake';
import { currentService, onPicker, serviceIdOf, setChosenService, type ServiceId } from '../lib/coachService';
import { useCoachModes } from '../lib/coachModes';
import { headerLine } from '../lib/providerChoice';
import ProviderChoice from './ProviderChoice';
import { waitingShown, waitingText } from '../lib/waitingMessage';
import { looksLikeManipulation, MANIPULATION_NOTICE } from '../lib/promptGuard';
import { blockedCardFor, type BlockedCard } from '../lib/blockedCard';
import { OWNER_KEY, OWNER_TOKEN_KEY, REST_KEY } from '../lib/deviceMemory';
import { overridesForRequest } from '../lib/ownerPanel';
import { readPauseEnds } from '../lib/pause';
import PauseScreen from './PauseScreen';
import { AppFooter } from '../app/components/AppFooter';
import { SupportThisWork } from '../app/components/SupportThisWork';
import { ShareNenya } from '../app/components/ShareNenya';
import { FlagNotice } from './FlagNotice';
import { ReportShare, type ReportInput } from './ReportShare';
import { ReportDownloads } from '../app/components/ReportDownloads';
import { openingText } from '../lib/reportShare';
import { breathingShareOn } from '../lib/breathingShare';
import type { SharedText } from '../lib/reportFragments';
import { LearningOffer } from './LearningCard';
import { WordPanel, type Picked } from './WordPanel';
import { SentenceBuilder } from './SentenceBuilder';
import { CoachAiNotice } from './CoachAiNotice';
import { AI_NOT_A_PERSON } from '../lib/coachNotices';
import { AI_REMINDER, reminderCount } from '../lib/aiReminder';
import { HealthConsent } from './HealthConsent';
import { consentField, giveConsent, healthConsentOn } from '../lib/healthConsent';
import { addSentenceToDraft } from '../lib/sentenceBuilder';
import { StancePicker, type StanceChoice } from './StancePicker';
import { CoachModels } from './CoachModels';
import { addWordToDraft } from '../lib/feelingsNeeds';
import { isStuck, namedParts } from '../lib/practiceArc';
import { ExternalLink, LinkedText } from '../app/components/ExternalLink';
import { AnswerCard, type AnswerCardData } from './AnswerCard';
import { CLOSING_TEXT, greetingText, siteMessagesFor } from '../lib/siteMessages';
import { TranscriptTools } from './TranscriptTools';
import { reviewerHeader } from './reviewerCode';
import { SummaryRequest } from './SummaryRequest';
import { NeedTally } from './NeedTally';
import { needTallyOn } from '../lib/needTallyView';
import { summaryRequestOn } from '../lib/summaryRequest';
import { FailureNotice } from './FailureNotice';
import { RegionNotice } from './RegionGate';
import { suggestsBreath } from '../lib/breathOffer';
import { setBreathingPanel } from '../lib/breathingPanel';
import { sectionsOn } from '../lib/sections';
import { guestbookOn } from '../lib/guestbook';
import { resetScroll } from '../app/components/ScrollToTop';
import { describeFailure, type FailureInfo } from '../lib/coachErrors';
import { DEFAULT_TIMEOUT, quietState, type TimeoutChoice } from '../lib/chatTimeout';
import { QuietNotice, QuietTimeoutPicker } from './QuietTimeout';
import { useHumanCheck } from './useHumanCheck';
import { useReadAloud, ReadAloudSwitch, ReadPageButton, Spoken } from './ReadAloud';

const MAX_TURNS = 5;
const MAX_CHARS = 500;
const ENDPOINT = '/api/coach';

// The one thing this page keeps on the device: when a finished conversation ended, so the free demo
// can rest for a while. A bare timestamp in local storage, never sent anywhere. Anyone can clear it,
// so it is a courtesy, not a lock. Setting OWNER_KEY to '1' in your own browser skips it for testing.
const REST_HOURS = 6;
const HOUR_MS = 3600000;

// The owner's secret token, if the owner has put one in this browser, goes with each message so the function can lift
// the per-connection limit for testing. Nobody else has one, and it is never shown or stored anywhere but here.
const ownerHeader = (): Record<string, string> => {
  try {
    const t = localStorage.getItem(OWNER_TOKEN_KEY);
    return t ? { 'x-nenya-owner': t } : {};
  } catch {
    return {};
  }
};

// When the rest ends (ms since epoch), or 0 if there is none.
const readRestEnds = (): number => {
  try {
    if (localStorage.getItem(OWNER_KEY) === '1') return 0;
    const finished = Number(localStorage.getItem(REST_KEY));
    const now = Date.now();
    if (!Number.isFinite(finished) || finished <= 0 || finished > now + 60000) return 0;
    const ends = finished + REST_HOURS * HOUR_MS;
    return ends > now ? ends : 0;
  } catch {
    return 0;
  }
};

const markFinished = () => {
  try {
    if (localStorage.getItem(OWNER_KEY) !== '1') localStorage.setItem(REST_KEY, String(Date.now()));
  } catch {
    // Storage blocked: the demo simply does not rest.
  }
};

const HEX = /^#[0-9a-fA-F]{6}$/;
const norm = (c: string | undefined, fallback: string) => (c && HEX.test(c) ? c.toUpperCase() : fallback);

/** "This was a mistake": counts one thing by kind (src/netlify/functions/mistake.mts); nothing about the message is sent. */
function MistakeButton({ kind }: { kind: 'challenge' | 'offer' | 'form' }) {
  const [state, setState] = useState<'idle' | 'sent' | 'failed'>('idle');
  const send = async () => {
    try {
      const res = await fetch('/api/mistake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind }) });
      setState(res.ok ? 'sent' : 'failed');
    } catch {
      setState('failed');
    }
  };
  if (state === 'sent') return <span className="block px-2 pt-1 text-xs text-muted-foreground" role="status">Thank you. That was counted. Nothing about your message was sent.</span>;
  return (
    <span className="block px-2 pt-1">
      <button type="button" onClick={send} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        This was a mistake
      </button>
      {state === 'failed' && <span className="ml-2 text-xs text-muted-foreground" role="status">That did not go through. You can try again.</span>}
    </span>
  );
}

interface Msg {
  role: 'user' | 'assistant';
  free?: boolean; // a site-written answer that used no exchange
  /** The writing aid's drafted sentence (version B): shown as a draft written by an AI, not as the coach speaking. */
  draft?: boolean;
  content: string;
  /** With the AI voice on: the server's proof that it wrote this reply. */
  voiceProof?: string;
  /** Page-only note, never sent anywhere. */
  note?: string;
  /** Set when the site wrote this reply itself as a pre-written answer: the card shown beneath it. */
  card?: AnswerCardData;
  /** Set when the site offered short educational cards under this reply, one or two (only an invitation: the person decides). */
  offers?: { id: string; proof: string }[];
  /** Which of the site's checks shaped this reply ("challenge", "offer"): the page offers "This was a mistake" under it. */
  checked?: string[];
  /** Changes the site made to this reply (a sentence added, sentences removed), with the server's proof of each; sent back only with the receipt request. */
  edits?: { kind: 'added' | 'removed' | 'removed-care'; n: number; proof: string }[];
  /** The site's one line when it set Stretch aside for this reply (docs/coach-stretch-scope.md). */
  aside?: string;
  /** Learn, and the person asked to be challenged: a button to switch to Stretch, which they may ignore. */
  offerStretch?: boolean;
  /** Stretch may offer guessing the other person's side under this reply (decided by the site). */
}

const toWire = (ms: Msg[]) => ms.map((m) => ({ role: m.role, content: m.content }));

type Stage = 'consent' | 'chat' | 'done';

// Written by the page, not the model: no API call, not counted among the exchanges. They carry the turn mechanics so the model does not spend replies
// on them. A signed transcript includes the ones that were shown (src/lib/siteMessages.ts, which the server also uses).
const GREETING = greetingText(MAX_TURNS);
const CLOSING = CLOSING_TEXT;


interface CoachDemoProps {
  /** The visitor's two colors: they theme the page and act as a temporary session label. */
  colors: { color1: string; color2: string };
  /** Where the header's back control goes. Omit on the standalone page (it links to the site). */
  onBack?: () => void;
  /** Tells the page whether there is a conversation that leaving would lose. */
  onActiveChange?: (active: boolean) => void;
  /** Where "open the breathing tool" goes. Omit on the standalone page (it links to the site). */
  onBreathe?: () => void;
  /** Optional link to the partner-practice demo. */
  onPartnerPractice?: () => void;
  /** The reflection report in memory, if the visitor has made one in this visit. It is only ever offered, never read or sent unless they choose. */
  report?: ReportInput;
  /** "Sign Our Guestbook" at the end, where the guestbook is on: in the app it opens the page in place; on /coach it links to /guestbook. */
  onGuestbook?: () => void;
  /** Opens the phrase workbench (VITE_PHRASE_WORKBENCH); nothing from the conversation is passed to it. */
  onPhrases?: () => void;
}

// The conversation lives in this component's memory and closing the tab ends it. The only thing
// written to browser storage is the finish time described above.
// With the provider picker on, "Start a new conversation" ends this conversation and returns to the choice screen with the same colors: the conversation lives in the inner
// component's memory, so a new key starts it afresh (nothing is kept, the same as closing the tab). Without the picker it is just the inner component.
export default function CoachDemo(props: CoachDemoProps) {
  const [epoch, setEpoch] = useState(0);
  return <CoachConversation key={epoch} {...props} onRestart={() => setEpoch((n) => n + 1)} />;
}

function CoachConversation({ colors, onBack, onActiveChange, onBreathe, onPartnerPractice, report, onGuestbook, onPhrases, onRestart }: CoachDemoProps & { onRestart: () => void }) {
  const color1 = norm(colors.color1, '#7A9B9E');
  const color2 = norm(colors.color2, '#DAC682');
  // The provider picker (docs/provider-picker-scope.md): with it on, the visitor chooses the service before anything else, and the choice rides in the session every request
  // carries, so the server binds it into the conversation's ticket. It is for the whole conversation; another service is a new conversation (the page is left and entered again).
  const modes = useCoachModes(onPicker());
  const [provider, setProvider] = useState<ServiceId | null>(null);
  // The consent box for health information: the service it was ticked for (a change of service clears it), and whether Start was pressed without it.
  const [healthTick, setHealthTick] = useState<string | null>(null);
  const [healthAsked, setHealthAsked] = useState(false);
  const healthService: string = provider ?? (import.meta.env?.VITE_COACH_PROVIDER === 'workers-ai' ? 'workers-ai' : 'venice');
  const healthTicked = healthTick === healthService;
  const startChat = () => {
    if (healthConsentOn()) {
      if (!healthTicked) { setHealthAsked(true); return; }
      giveConsent(healthService);
    }
    setStage('chat');
  };
  const choose = (p: ServiceId) => { setChosenService(p); setProvider(p); };
  useEffect(() => () => setChosenService(null), []);
  useEffect(() => { if (modes?.picker && modes.providers.length === 1 && !provider) choose(modes.providers[0]); }, [modes, provider]);
  const choosing = onPicker() && !!modes?.picker && !provider;
  const svc = currentService();
  const session = provider ? { color1, color2, provider } : { color1, color2 };
  const hexCode = `${color1}.${color2}`;
  const gradient = `linear-gradient(135deg, ${color1}, ${color2})`;
  const onGradient = getReadableTextColor(getGradientMidpoint(color1, color2));

  const [stage, setStage] = useState<Stage>('consent');
  // Back from the consent screen, after a choice, goes to the choice screen with the same colors (they live in the parent), not to the color picker. Only when there was a choice to go back to.
  const backToChoice = onPicker() && stage === 'consent' && !!provider && (modes?.providers.length ?? 0) > 1;
  const goBack = backToChoice ? () => { setChosenService(null); setProvider(null); } : onBack;
  // Parts of a report the visitor chose to bring (null: none). Sent with every request once chosen, because the conversation's ticket is bound to it.
  const [shared, setShared] = useState<SharedText | null>(null);
  const [contextFlag, setContextFlag] = useState<SafetyFlag | null>(null);
  const [sharedDropped, setSharedDropped] = useState(false);
  const [restEnds] = useState(readRestEnds);
  const [pauseEnds, setPauseEnds] = useState(() => readPauseEnds());
  const hoursLeft = Math.max(1, Math.ceil((restEnds - Date.now()) / HOUR_MS));
  const [messages, setMessages] = useState<Msg[]>([]);
  const [ticket, setTicket] = useState<string | undefined>();
  // The humanity check, only before the first message (off unless the build has a Turnstile site key).
  const human = useHumanCheck(stage === 'chat' && messages.length === 0 && !ticket);
  const [draft, setDraft] = useState('');
  // Reflect (the base) or Learn (adds a little teaching). The choice is only shown where the site has turned Learn on (VITE_COACH_STANCES=learn at build time);
  // the server decides what actually runs and falls back to Reflect when someone is in distress or on a sensitive topic.
  const learnAvailable = /\blearn\b/i.test(String((import.meta as { env?: Record<string, string> }).env?.VITE_COACH_STANCES ?? ''));
  // Stretch, where the build turns it on (VITE_COACH_STANCES contains "stretch"; dev and staging only). The server decides when it softens; in the lighter cases it asks
  // "Soften?" first, and the answer is kept for the rest of the conversation in this page's memory only, and cleared when the person switches stance.
  const stretchAvailable = /\bstretch\b/i.test(String((import.meta as { env?: Record<string, string> }).env?.VITE_COACH_STANCES ?? ''));
  const choiceShown = learnAvailable || stretchAvailable;
  const aidMode = writingAidMode((import.meta as { env?: Record<string, string> }).env); // off unless the build sets it (src/lib/writingAid.ts)
  const [stance, setStanceRaw] = useState<StanceChoice>('nenya');
  const [aidNote, setAidNote] = useState<'refused' | null>(null);
  const builderShown = (stretchAvailable && stance === 'narya') || aidMode === 'a'; // the guided sentence builder: no model, sends nothing
  const [softenChoice, setSoftenChoice] = useState<boolean | null>(null);
  const [askSoften, setAskSoften] = useState(false);
  const setStance = (v: StanceChoice) => { setStanceRaw(v); setSoftenChoice(null); setAskSoften(false); };
  const stanceToSend = (learnAvailable && stance === 'vilya') || (stretchAvailable && stance === 'narya') ? stance : null;
  // The word lists: there from the first message, on the needs list once the coach has answered once (unless the person chose a tab themselves).
  const [wordsOpen, setWordsOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nenya.words.open') !== 'no'; // a per-device convenience: folded stays folded
    } catch {
      return true;
    }
  });
  const rememberWordsOpen = (v: boolean): void => {
    setWordsOpen(v);
    try {
      localStorage.setItem('nenya.words.open', v ? 'yes' : 'no');
    } catch {
      /* private window or blocked storage: it just opens next time */
    }
  };
  const [wordsTab, setWordsTab] = useState<'feelings' | 'needs'>('feelings');
  const [tabChosen, setTabChosen] = useState(false);
  const [picked, setPicked] = useState<Picked[]>([]);
  const pickWord = (p: Picked): void => {
    const on = picked.some((x) => x.kind === p.kind && x.word === p.word);
    setPicked(on ? picked.filter((x) => !(x.kind === p.kind && x.word === p.word)) : [...picked, p]);
    if (!on) setDraft((d) => addWordToDraft(d, p.kind, p.word, MAX_CHARS));
  };
  const [sending, setSending] = useState(false);
  // Seconds the page has been waiting for a reply, for the words under the dots (src/lib/waitingMessage.ts).
  const [waited, setWaited] = useState(0);
  useEffect(() => {
    if (!sending) {
      setWaited(0);
      return;
    }
    const t0 = Date.now();
    const id = window.setInterval(() => setWaited(Math.floor((Date.now() - t0) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [sending]);
  const [failure, setFailure] = useState<FailureInfo | null>(null);
  const voice = useReadAloud({ provider: provider ?? undefined, name: svc.name, id: serviceIdOf(svc) }); // "Read replies aloud" (VITE_COACH_VOICE); a voice on the device, nothing sent
  const [blocked, setBlocked] = useState(false);
  // A blocked message that is also a question the site answers shows the notice AND the pre-written answer (the owner's decision of 2026-11-22; src/lib/blockedCard.ts).
  const [blockedCard, setBlockedCard] = useState<BlockedCard | null>(null);
  // Too short or no words to read: not sent, no turn used, the draft stays (src/lib/messageGate.ts).
  const [formProblem, setFormProblem] = useState<FormProblem | 'language' | 'language-screen' | null>(null);
  const [languageAck, setLanguageAck] = useState(false); // acknowledged for this visit: the safety checks read English only (src/lib/languageGate.ts)
  // Today's free conversations are used up. Only known when a first message is sent.
  const [capped, setCapped] = useState<false | 'cap' | 'ip'>(false);
  const [signaturePlaying, setSignaturePlaying] = useState(false);
  // The quiet timeout (see src/lib/chatTimeout.ts): chosen before starting, changeable in the chat, kept only in memory.
  const [timeoutChoice, setTimeoutChoice] = useState<TimeoutChoice>(DEFAULT_TIMEOUT);
  const [activeAt, setActiveAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [startedAt, setStartedAt] = useState(() => Date.now()); // when the conversation opened, for the hourly AI reminder
  const [timedOut, setTimedOut] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const touch = () => {
    const t = Date.now();
    setActiveAt(t);
    setNow(t);
  };
  const stopSignature = useRef<(() => void) | null>(null);
  const notes = signatureNotes(color1, color2);
  useEffect(() => () => stopSignature.current?.(), []);
  const [flag, setFlag] = useState<SafetyFlag | null>(null);
  // The summary the person asked for (VITE_SUMMARY_REQUEST), with the server's proof: kept here for the visit, sent only with the signed transcript if they ask for it there.
  const [summary, setSummary] = useState<{ text: string; proof: string } | null>(null);
  useEffect(() => { if (messages.length === 0) setSummary(null); }, [messages.length]);
  const [flaggedText, setFlaggedText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    onActiveChange?.(messages.length > 0);
    if (messages.length >= 2 && !tabChosen) setWordsTab(namedParts(messages.filter((m) => m.role === 'user').map((m) => m.content)).feeling ? 'needs' : 'feelings');
  }, [messages, onActiveChange, tabChosen]);

  // Quiet time only counts while the page is waiting on the person: it pauses while a reply is on its way.
  const quiet = quietState(timeoutChoice, sending ? 0 : now - activeAt);
  useEffect(() => {
    if (stage !== 'chat' || timedOut || capped) return;
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, [stage, timedOut, capped]);
  useEffect(() => {
    if (stage === 'chat') { touch(); setStartedAt(Date.now()); } // the clocks start when the conversation opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);
  useEffect(() => {
    if (stage === 'chat' && quiet.kind === 'closed') setTimedOut(true);
  }, [stage, quiet.kind]);

  // Answers the site wrote for free use no exchange (src/lib/freeAnswers.ts); the server says which.
  const charged = messages.filter((m) => m.role === 'user').length - messages.filter((m) => m.free).length;
  const turn = Math.min(charged + (sending ? 0 : 1), MAX_TURNS);

  useEffect(() => {
    // Follow the conversation only once there is one. Without this guard the page scrolled itself to the bottom
    // the moment the coach screen opened (before any message), which is what people saw after choosing
    // "Talk it through with the coach".
    if (messages.length === 0) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [stage]);

  // The consent screen is long and its "I understand, start" button sits at the bottom. When the conversation replaces it the
  // page keeps its scroll position, which is now the bottom of the conversation. Go back to the top, so the greeting is what
  // the person sees. (Not on first load: the app already resets the scroll when it opens this screen.)
  const firstStage = useRef(true);
  useEffect(() => {
    if (firstStage.current) {
      firstStage.current = false;
      return;
    }
    if (stage !== 'chat') return;
    resetScroll();
    const later = setTimeout(resetScroll, 120); // again once the new content has laid out
    return () => clearTimeout(later);
  }, [stage]);


  // The choice screen (provider picker) and the consent screen swap in place, so the page would keep the earlier position: the choice screen opens partway down, and the
  // consent screen after it opens at the bottom of a long page. Go back to the top whenever the visitor reaches the choice screen or makes the choice.
  useEffect(() => {
    if (!onPicker() || modes === null) return;
    resetScroll();
    const later = setTimeout(resetScroll, 120);
    return () => clearTimeout(later);
  }, [choosing, provider, modes === null]);

  const send = async (soften: boolean | null = softenChoice, ackNow = false, asDraft = false) => {
    const text = draft.trim();
    if (!text || sending) return;
    voice.stop();
    setAskSoften(false);
    setBlocked(false);
    setBlockedCard(null);
    setFormProblem(null);
    setAidNote(null);
    // The person says they are stuck for words: the feelings-and-needs list opens beside the box (for this visit only; the folded setting they chose is not changed).
    if (isStuck(text)) setWordsOpen(true);

    // Identifiers are replaced here, on this device, before anything is sent.
    const scrubbed = scrubPII(text);
    const note = scrubbed.total
      ? `Before sending, I replaced ${describeScrub(scrubbed.counts)} with placeholders. Names are not always caught, so please keep them out.`
      : undefined;
    const next: Msg[] = [...messages, { role: 'user', content: scrubbed.text, note }];

    // A clear crisis statement never leaves this device: no request is made. This comes before every other screen.
    // Checked against what the person has written so far, so the self-injury ladder (recurs, escalates) can see the conversation.
    const local = checkConversation(next.filter((m) => m.role === 'user').map((m) => m.content));
    if (local?.tier === 'stop') {
      setMessages(next);
      setFlag(local);
      setFlaggedText(scrubbed.text);
      setDraft('');
      setStage('done');
      return;
    }

    // A message that tries to steer the coach is not sent. The draft stays so it can be reworded.
    if (looksLikeManipulation(text)) {
      if (local) {
        setFlag(local); // a softer flag still shows its notice
        setFlaggedText(scrubbed.text);
      }
      setBlocked(true);
      setBlockedCard(blockedCardFor(text)); // nothing is sent: only an answer that needs no fill-in is shown here
      return;
    }

    // Not confidently English: the site's safety checks read English only, so the message is held until the person has said they understand (once per visit); the server then has a model read it first.
    // Never when a safety flag applies: the English checks have already read it.
    if (!languageAck && !ackNow && notConfidentlyEnglish(text) && !checkConversation([...messages.filter((m) => m.role === 'user').map((m) => m.content), text])) {
      setFormProblem('language');
      return;
    }

    // Too short or no words to read: the person is asked to say it again, and nothing is sent. Never when a safety flag applies: a short or oddly spelled crisis message goes through its own checks.
    const problem = checkMessageForm(text, messages.some((m) => m.role === 'assistant'));
    if (problem && !checkConversation([...messages.filter((m) => m.role === 'user').map((m) => m.content), text])) {
      setFormProblem(problem);
      return;
    }

    touch();
    setSending(true);
    setFailure(null);
    const first = messages.length === 0 && !ticket;
    try {
      const humanToken = first ? await human.take() : null;
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...ownerHeader(), ...reviewerHeader() },
        body: JSON.stringify({ messages: toWire(next), session, ticket, ...(humanToken ? { human: humanToken } : {}), shown: messages.flatMap((m) => (m.offers ?? []).map((o) => o.id)), ...(shared ? { context: shared.text } : {}), ...(languageAck || ackNow ? { languageAck: true } : {}), ...(stanceToSend && !asDraft ? { stance: stanceToSend } : {}), ...(stanceToSend === 'narya' && !asDraft && soften !== null ? { soften } : {}), ...(asDraft ? { aid: 'draft' } : {}), ...overridesForRequest(), ...consentField() }),
      });
      if (!res.ok) {
        // Say what went wrong instead of a bare "failed". The server's answer carries a code, a reason and a reference.
        let body: { error?: string; reason?: string; ref?: string } = {};
        try {
          body = await res.json();
        } catch {
          /* a plain-text answer, such as the platform's own rate limit */
        }
        setFailure({ ...describeFailure({ status: res.status, ...body }), at: new Date().toISOString() });
        return;
      }
      const data = (await res.json()) as {
        reply?: string;
        ticket?: string;
        done?: boolean;
        flag?: SafetyFlag;
        contextFlag?: SafetyFlag;
        blocked?: string;
        card?: AnswerCardData;
        answer?: string;
        offer?: { id: string; proof: string };
        offers?: { id: string; proof: string }[];
        checked?: string[];
        edits?: { kind: 'added' | 'removed' | 'removed-care'; n: number; proof: string }[];
        problem?: string;
        free?: boolean;
        voiceProof?: string;
        ask?: string;
        stretchAside?: string;
        offerStretch?: boolean;
        draft?: boolean;
        refused?: string;
      };
      // Stretch asks first in the lighter cases (no reply, nothing counted): the message stays in the box until the person answers.
      if (data.ask === 'soften') {
        setAskSoften(true);
        return;
      }
      // The server screens too. A blocked message is not part of the conversation.
      if (data.blocked === 'cap' || data.blocked === 'ip') {
        setCapped(data.blocked);
        return;
      }
      if (data.blocked === 'form') {
        setFormProblem((data as { problem?: string }).problem === 'short' ? 'short' : 'unclear');
        return;
      }
      if (data.blocked === 'language' || data.blocked === 'language-screen') {
        setFormProblem(data.blocked);
        return;
      }
      if (data.blocked === 'context') {
        // What was shared reads like instructions to the coach: it is left out, and the visitor continues without it.
        setShared(null);
        setSharedDropped(true);
        return;
      }
      if (data.blocked) {
        if (data.flag) {
          setFlag(data.flag);
          setFlaggedText(scrubbed.text);
        }
        setBlocked(true);
        if (data.card && typeof data.answer === 'string') setBlockedCard({ answer: data.answer, card: data.card });
        return;
      }
      // The writing aid never drafts when a check applies to what was written: the notice is shown (if there is one), nothing was sent to the model, and no exchange was used.
      if (data.refused === 'care') {
        if (data.flag) {
          setFlag(data.flag);
          setFlaggedText(scrubbed.text);
        }
        setAidNote('refused');
        return;
      }
      if (data.contextFlag) setContextFlag(data.contextFlag);
      setMessages(data.reply ? [...next, { role: 'assistant', content: data.reply, ...(data.draft ? { draft: true } : {}), ...(data.free ? { free: true } : {}), ...(data.voiceProof ? { voiceProof: data.voiceProof } : {}), ...(data.card ? { card: data.card } : {}), ...(data.offers?.length ? { offers: data.offers } : data.offer ? { offers: [data.offer] } : {}), ...(data.checked?.length ? { checked: data.checked } : {}), ...(data.edits?.length ? { edits: data.edits } : {}), ...(data.stretchAside ? { aside: data.stretchAside } : {}), ...(data.offerStretch && stretchAvailable ? { offerStretch: true } : {}) }] : next);
      setTicket(data.ticket);
      touch();
      setDraft(asDraft && data.reply ? data.reply : ''); // a draft goes into the box to change or throw away; it is never sent by itself
      if (data.flag) {
        setFlag(data.flag);
        setFlaggedText(scrubbed.text);
      }
      if (data.done) setStage('done');
    } catch (e) {
      // A fetch that never got an answer throws a TypeError; anything else is an answer that could not be read.
      setFailure({ ...describeFailure(e instanceof TypeError ? { network: true } : { error: 'unreadable' }), at: new Date().toISOString() });
    } finally {
      // A check's token works once: whatever the answer, a retry of the first message gets a fresh one.
      if (first) human.reset();
      setSending(false);
    }
  };

  const linkClass = 'text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground';
  // "Sign Our Guestbook" at the end of a conversation (VITE_GUESTBOOK), never after a safety stop.
  const guestbookLink = guestbookOn() && flag?.tier !== 'stop'
    ? onGuestbook
      ? <button type="button" onClick={onGuestbook} className={`${linkClass} min-h-11`}>Sign Our Guestbook</button>
      : <a href="/guestbook" className={`${linkClass} inline-flex min-h-11 items-center`}>Sign Our Guestbook</a>
    : null;

  const gradientButton = {
    background: gradient,
    color: onGradient,
    border: 'none',
  } as const;

  const stopped = flag?.tier === 'stop';
  const reportPicker = (
    <ReportShare
      report={report}
      shared={shared}
      onChange={(next) => {
        setShared(next);
        setSharedDropped(false);
        // The same crisis check as for a message: a flag is shown now, before anything is sent. It never ends the conversation.
        setContextFlag(next ? checkConversation([next.text]) : null);
      }}
    />
  );

  useEffect(() => {
    if (stage === 'done' && !stopped) markFinished();
  }, [stage, stopped]);

  // The coach's page-written lines look like its replies.
  const pageBubble = (text: string) => (
    <div className="coach-msg flex items-end gap-2 justify-start">
      <span aria-hidden="true" className="mb-1 size-7 shrink-0 rounded-full shadow-sm" style={{ background: gradient }} />
      <div
        className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-md border bg-card px-4 py-3 text-sm leading-relaxed shadow-sm"
        style={{ borderColor: `${color2}66` }}
      >
        <span className="mb-1 block text-xs text-muted-foreground">Coach ({AI_NOT_A_PERSON})</span>
        <Spoken voice={voice} ai={{ text }}><LinkedText text={text} /></Spoken>
      </div>
    </div>
  );

  const breatheButton = (
    onBreathe ? (
      <Button onClick={onBreathe} className="gap-2" style={gradientButton}>
        Open the breathing tool
        <ArrowRight className="size-4" />
      </Button>
    ) : (
      <a
        href={sectionsOn() ? '/breath' : '/'}
        className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm"
        style={gradientButton}
      >
        Open the breathing tool
        <ArrowRight className="size-4" />
      </a>
    )
  );
  const userCount = messages.filter((m) => m.role === 'user').length;
  const remainingNote =
    stage !== 'chat' || sending || userCount === 0 || charged >= MAX_TURNS
      ? ''
      : turn === MAX_TURNS
        ? 'This is your last exchange.'
        : turn === MAX_TURNS - 1
          ? 'One more exchange after this one.'
          : '';

  return (
    <div className="size-full flex flex-col bg-background text-foreground">
      <header
        className="flex shrink-0 items-center justify-between gap-2 border-b bg-background-secondary px-4 py-3 md:px-6"
        style={{ borderBottomColor: `${color2}40` }}
      >
        {goBack ? (
          <button
            type="button"
            onClick={goBack}
            className="whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Back
          </button>
        ) : (
          <a href="/" className="whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground">
            ← Nenya
          </a>
        )}

        <div className="flex min-w-0 items-center gap-2 md:gap-3" aria-label={`Session colors ${hexCode}`}>
          <div className="hidden sm:block">
            <NenyaLogo size={32} />
          </div>
          <div className="flex gap-1">
            <span
              className="size-6 rounded-full border-2 shadow-sm"
              style={{ backgroundColor: color1, borderColor: `${color1}60` }}
            />
            <span
              className="size-6 rounded-full border-2 shadow-sm"
              style={{ backgroundColor: color2, borderColor: `${color2}60` }}
            />
          </div>
          <code
            className="hidden text-sm sm:inline"
            style={{
              background: `linear-gradient(to right, ${color1}, ${color2})`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {hexCode}
          </code>
        </div>

        <span
          className="shrink-0 rounded-full border px-3 py-1 text-xs text-muted-foreground"
          style={{ borderColor: `${color2}80` }}
        >
          Prototype demo
        </span>
      </header>

      <main id="main-content" tabIndex={-1} className="scroll-container flex-1 overflow-y-auto px-4 py-6 outline-none md:px-6">
        <div className={`mx-auto w-full space-y-5 ${choosing ? 'max-w-4xl' : 'max-w-xl'}`}>
          {/* From the moment the service is chosen to the end, the page says which one this conversation is on, and how to use the other. */}
          {provider && (
            <p className="rounded-xl border border-border bg-card/50 px-3 py-2 text-sm" data-testid="service-line">
              <span className="font-medium">{headerLine(provider).on}</span>{' '}
              <span className="text-muted-foreground">{headerLine(provider).other}</span>
              {(goBack || (modes?.providers.length ?? 0) > 1) && (
                <>
                  {' '}
                  <button type="button" onClick={backToChoice ? goBack : (modes?.providers.length ?? 0) > 1 ? onRestart : onBack} className={linkClass}>Start a new conversation</button>
                </>
              )}
            </p>
          )}
          {stage === 'consent' && pauseEnds > 0 && <PauseScreen ends={pauseEnds} onReturn={() => setPauseEnds(0)} breatheButton={breatheButton} />}

          {stage === 'consent' && pauseEnds === 0 && restEnds > 0 && (
            <section className="space-y-5" aria-labelledby="coach-title">
              <h1 id="coach-title" ref={headingRef} tabIndex={-1} className="text-2xl outline-none md:text-3xl">
                The coach is resting for now
              </h1>
              <p className="text-muted-foreground">
                You finished a conversation recently. This demo is free, and every reply costs real money to produce, so
                it reopens about {hoursLeft} {hoursLeft === 1 ? 'hour' : 'hours'} after a conversation ends. That is how
                it stays free for everyone.
              </p>
              <p className="text-muted-foreground">
                If you want to keep going, there are good places to do it that are not this page: the breathing tool
                below, a person you trust, a journal, or a professional if it feels heavy.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                {breatheButton}
                <ShareNenya />
              </div>
              <p className="text-xs text-muted-foreground">
                Your browser remembers only the time you finished, so the demo knows to rest. Nothing is sent to Nenya.
                The &ldquo;Forget me&rdquo; button in the settings menu or at the bottom of the page, or clearing this site&rsquo;s data in your browser, removes it.
              </p>
            </section>
          )}

          {stage === 'consent' && pauseEnds === 0 && restEnds === 0 && onPicker() && modes === null && (
            <p role="status" className="text-muted-foreground">Checking which services are available…</p>
          )}
          {stage === 'consent' && pauseEnds === 0 && restEnds === 0 && choosing && (
            <ProviderChoice offered={modes!.providers} onChoose={choose} onBack={onBack} pageReader={<ReadPageButton voice={voice} />} />
          )}
          {stage === 'consent' && pauseEnds === 0 && restEnds === 0 && !choosing && !(onPicker() && modes === null) && (
            <section className="space-y-5" aria-labelledby="coach-title" data-read-page>
              <h1 id="coach-title" ref={headingRef} tabIndex={-1} className="text-2xl outline-none md:text-3xl">
                A short conversation with the Nenya coach
              </h1>
              <ReadPageButton voice={voice} />
              <p className="text-muted-foreground">
                {/* Arrived through the gateways (a report is in memory): they have breathed and reflected already, so the opening says so instead of offering it. */}
                {report ? 'You have already taken time with your reflection, so this can start right here; below, you can choose to bring parts of it. ' : ''}
                This is an early prototype. You get {MAX_TURNS} exchanges, then we breathe. It is built to help you
                settle, not to keep you talking.
              </p>
              <CoachAiNotice />

              {/* With the switch on, what the person would like to talk about comes first. */}
              {breathingShareOn() && reportPicker}

              <div className="space-y-3 rounded-2xl border bg-card p-5" style={{ borderColor: `${color1}66` }}>
                <h2 className="text-lg">How to get the most from it</h2>
                <p className="text-sm text-muted-foreground">
                  The more context you give, the more useful the reply. With only {MAX_TURNS} exchanges and {MAX_CHARS}{' '}
                  characters each, it helps to say a little about three things in your first message:
                </p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>
                    <strong className="font-medium text-foreground">What happened,</strong> in a sentence, without
                    names.
                  </li>
                  <li>
                    <strong className="font-medium text-foreground">What you are feeling</strong> or noticing in your
                    body right now.
                  </li>
                  <li>
                    <strong className="font-medium text-foreground">What you need,</strong> even roughly: to be
                    heard, to calm down, to find words for something.
                  </li>
                </ul>
                <p className="rounded-lg bg-muted p-3 text-sm italic text-muted-foreground">
                  &ldquo;My coworker talked over me in the meeting again. My chest is tight and I keep replaying it. I
                  want to calm down enough to decide whether to say something.&rdquo;
                </p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>One situation at a time works better than everything at once.</li>
                  <li>The coach reflects what you say, names feelings and needs, and may suggest a way to say it or a breath. It is not a therapist and does not diagnose.</li>
                  <li>
                    It only responds to what you share about yourself. Messages that try to give it instructions, or to
                    change how it works, are not sent.
                  </li>
                </ul>
              </div>

              <div
                className="flex items-center justify-between gap-4 rounded-2xl border bg-card p-4"
                style={{ borderColor: `${color1}55` }}
                aria-label="Your session signature"
              >
                <div>
                  <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Your signature</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {notes.first.map((n, i) => (
                      <span
                        key={`a${i}`}
                        className="rounded-lg border px-2 py-1 font-mono text-xs"
                        style={{ borderColor: `${color1}99`, backgroundColor: `${color1}22` }}
                      >
                        {n}
                      </span>
                    ))}
                    <span className="mx-1 opacity-30">·</span>
                    {notes.second.map((n, i) => (
                      <span
                        key={`b${i}`}
                        className="rounded-lg border px-2 py-1 font-mono text-xs"
                        style={{ borderColor: `${color2}99`, backgroundColor: `${color2}22` }}
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={signaturePlaying}
                  className="shrink-0 gap-2 rounded-full"
                  onClick={() => {
                    setSignaturePlaying(true);
                    stopSignature.current = playSignature(color1, color2, () => setSignaturePlaying(false));
                  }}
                >
                  <Play className={`size-3 ${signaturePlaying ? 'animate-pulse' : ''}`} />
                  {signaturePlaying ? 'playing…' : 'hear it'}
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">{NO_SOUND_HINT}</p>

              <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                <li>
                  Your two colors above name this session for now. They are a label, not an account, and they are not
                  stored.
                </li>
                <li>
                  Your messages pass through Nenya&rsquo;s server to {svc.runs}. Nenya does
                  not store them, and they disappear when you close this tab. {svc.name}&rsquo;s own policies apply to
                  what it receives.
                </li>
                <li>
                  When a conversation ends, your browser saves the time, and only the time, so the free demo can rest
                  for {REST_HOURS} hours before opening again. It is never sent to Nenya.
                </li>
                <li>
                  The free demo can only start a set number of conversations a day for everyone together. If today&rsquo;s
                  are used up, the page will tell you when you send your first message, and that message is not passed
                  on or kept.
                </li>
                <li>Please leave out names, addresses, and other identifying details.</li>
                <li>It is for people 18 and older. Anyone under 18 should not use it and should leave this site now.</li>
                <li>
                  The replies are written by an AI model run by {svc.name}. They can be wrong, incomplete or offensive, and
                  they are not medical, legal, financial or mental health advice. {svc.name}&rsquo;s own{' '}
                  <ExternalLink href={svc.termsUrl} className={linkClass}>terms</ExternalLink> and{' '}
                  <ExternalLink href={svc.privacyUrl} className={linkClass}>privacy policy</ExternalLink>{' '}
                  apply to what it receives.
                </li>
                <li>
                  Please do not use it for anything illegal, to harm or exploit a child, to impersonate anyone or
                  misstate your age, or through bots or scripts.
                </li>
                <li>
                  This is not therapy and it cannot help in a crisis. In the US, call or text 988. If you are in
                  immediate danger, call your local emergency number.
                </li>
                <li>The full Terms of Use and Privacy Policy are in the About menu on nenya.biz.</li>
                <li>The coach has been tested in English only. If you read and write another language and would like to help, write to info@nenya.biz.</li>
              </ul>
              {!breathingShareOn() && reportPicker}
              {choiceShown && <StancePicker value={stance} onChange={setStance} learn={learnAvailable} stretch={stretchAvailable} />}
              <CoachModels />
              <ReadAloudSwitch voice={voice} explain stopButton={false} />
              <QuietTimeoutPicker id="coach-quiet-start" value={timeoutChoice} onChange={setTimeoutChoice} />
              {healthConsentOn() && <HealthConsent service={svc.name} ticked={healthTicked} onChange={(on) => { setHealthTick(on ? healthService : null); setHealthAsked(false); }} />}
              {healthAsked && !healthTicked && <p role="alert" className="text-sm">Tick the box above to start.</p>}
              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={startChat} className="gap-2" style={gradientButton}>
                  I understand, start
                  <ArrowRight className="size-4" />
                </Button>
                {goBack ? (
                  <button type="button" onClick={goBack} className={linkClass}>
                    Not now
                  </button>
                ) : (
                  <a href="/" className={linkClass}>
                    Back to Nenya
                  </a>
                )}
              </div>
            </section>
          )}

          {stage === 'consent' && <ReportDownloads report={report} />}

          {stage !== 'consent' && (
            <>
              <h1 ref={headingRef} tabIndex={-1} className="sr-only">
                Conversation with the Nenya coach
              </h1>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  {stage === 'done'
                    ? stopped
                      ? 'Conversation ended'
                      : 'Conversation complete'
                    : `Exchange ${turn} of ${MAX_TURNS}`}
                </span>
                <span>{AI_NOT_A_PERSON}. Not therapy</span>
              </div>
              {stage === 'chat' && !timedOut && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  {choiceShown && <StancePicker compact value={stance} onChange={setStance} learn={learnAvailable} stretch={stretchAvailable} />}
                  <QuietTimeoutPicker id="coach-quiet-chat" compact value={timeoutChoice} onChange={(v) => { setTimeoutChoice(v); touch(); }} />
                </div>
              )}

              {stage === 'chat' && reminderCount(now - startedAt) > 0 && (
                <p key={reminderCount(now - startedAt)} role="status" className="text-sm font-medium text-foreground">{AI_REMINDER}</p>
              )}

              <ReadAloudSwitch voice={voice} />

              <div className="space-y-4" role="log" aria-live="polite" aria-label="Conversation with an AI, not a person">
                {pageBubble(shared ? openingText(shared.meta) : GREETING)}
                {messages.map((m, i) => (
                  <Fragment key={i}>
                  <div
                    className={`coach-msg flex items-end gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {m.role === 'assistant' && (
                      <span
                        aria-hidden="true"
                        className="mb-1 size-7 shrink-0 rounded-full shadow-sm"
                        style={{ background: gradient }}
                      />
                    )}
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap border px-4 py-3 text-sm leading-relaxed shadow-sm ${
                        m.role === 'user' ? 'rounded-2xl rounded-br-md' : 'rounded-2xl rounded-bl-md bg-card'
                      }`}
                      style={
                        m.role === 'user'
                          ? { backgroundColor: `${color1}26`, borderColor: `${color1}66` }
                          : { borderColor: `${color2}66` }
                      }
                    >
                      <span className="mb-1 block text-xs text-muted-foreground">
                        {m.role === 'user' ? 'You' : m.draft ? <>Draft sentence (written by an AI, for you to change)</> : <>Coach ({AI_NOT_A_PERSON})</>}
                      </span>
                      {m.aside && <span className="mb-2 block text-xs italic text-muted-foreground">{m.aside}</span>}
                      {m.role === 'assistant' ? <Spoken voice={voice} ai={{ text: m.content, proof: m.voiceProof }}><LinkedText text={m.content} /></Spoken> : m.content}
                      {m.note && <span className="mt-2 block text-xs italic text-muted-foreground">{m.note}</span>}
                    </div>
                  </div>
                  {m.role === 'assistant' && suggestsBreath(m.content) && (
                    <div className="ml-9 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" role="group" aria-label="Breathing tool">
                      <button type="button" onClick={() => setBreathingPanel(true)} className={`${linkClass} min-h-11`}>
                        Breathe along with the pop-out
                      </button>
                    </div>
                  )}
                  {m.card && <AnswerCard card={m.card} />}
                  {(m.offers ?? []).map((o) => <LearningOffer key={o.id} cardId={o.id} />)}
                  {/* Once per conversation: only under the first reply that carried the offer. */}
                  {m.offerStretch && stance === 'vilya' && i === messages.length - 1 && (
                    <div className="ml-9 text-sm">
                      <button type="button" onClick={() => setStance('narya')} className={`${linkClass} min-h-11`}>
                        Switch to Stretch
                      </button>
                    </div>
                  )}
                  {m.checked && m.checked.length > 0 && <MistakeButton kind={m.checked.includes('challenge') ? 'challenge' : 'offer'} />}
                  </Fragment>
                ))}
                {sending && (
                  <div className="coach-msg flex items-end gap-2" role="status">
                    <span aria-hidden="true" className="mb-1 size-7 shrink-0 rounded-full shadow-sm" style={{ background: gradient }} />
                    <div
                      className="flex flex-col items-start gap-2 rounded-2xl rounded-bl-md border bg-card px-4 py-3.5 shadow-sm"
                      style={{ borderColor: `${color2}66` }}
                    >
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {[color1, color1, color2].map((c, i) => (
                          <span
                            key={i}
                            className="coach-dot size-2 rounded-full"
                            style={{ backgroundColor: c, animationDelay: `${i * 160}ms` }}
                          />
                        ))}
                      </div>
                      {/* Words for a long wait, in steps (src/lib/waitingMessage.ts): only screen readers get the first; the rest are shown. */}
                      <span className={waitingShown(waited) ? 'max-w-[26ch] text-sm leading-snug text-muted-foreground' : 'sr-only'}>{waitingText(waited)}</span>
                    </div>
                  </div>
                )}
                {remainingNote && (
                  <p role="status" className="text-center text-xs text-muted-foreground">
                    {remainingNote}
                  </p>
                )}
                {stage === 'done' && !flag && pageBubble(CLOSING)}
                {stage === 'done' && !flag && summaryRequestOn() && !!ticket && charged === MAX_TURNS && (
                  <SummaryRequest input={{ session, messages: toWire(messages), ticket, ...(shared ? { context: shared.text } : {}) }} headers={{ ...ownerHeader(), ...reviewerHeader() }} onSummary={setSummary} />
                )}
                {stage === 'done' && !flag && siteMessagesFor(toWire(messages), MAX_TURNS, messages.flatMap((m, i) => (m.card ? [{ index: i, title: m.card.title, partial: m.card.partial }] : []))).filter((x) => x.kind === 'invitation').map((x) => <Fragment key="invitation">{pageBubble(x.text)}</Fragment>)}
                <div ref={endRef} />
              </div>

              {/* VITE_NEED_TALLY: the person's own feelings and needs so far; quiet, optional, page state only. Not shown after a safety notice. */}
              {needTallyOn() && !flag && <NeedTally userTexts={messages.filter((m) => m.role === 'user').map((m) => m.content)} />}
              {flag && <Spoken voice={voice}><FlagNotice flag={flag} flaggedMessage={flaggedText} /></Spoken>}
              {contextFlag && (!flag || outrankedBy(flag, contextFlag)) && <Spoken voice={voice}><FlagNotice flag={contextFlag} flaggedMessage="" source="report" /></Spoken>}
              {sharedDropped && !shared && (
                <p role="status" className="rounded-xl border border-border bg-card/50 p-3 text-xs text-muted-foreground">
                  Part of what you shared reads like instructions to the coach, so it was left out. You can send your message again without it.
                </p>
              )}

              {stage === 'chat' && !timedOut && !capped && (
                <QuietNotice state={quiet} choice={timeoutChoice} onKeepOpen={touch} onSave={() => setCopyOpen(true)} />
              )}

              {stage === 'chat' && messages.length >= 2 && !sending && (
                <details
                  className="rounded-2xl border border-border bg-card/50 px-4 py-3 text-sm"
                  open={copyOpen}
                  onToggle={(e) => setCopyOpen((e.currentTarget as HTMLDetailsElement).open)}
                >
                  <summary className="cursor-pointer text-muted-foreground">
                    Keep a record, or report a problem
                  </summary>
                  <div className="pt-3">
                    <TranscriptTools offers={messages.flatMap((m, i) => (m.offers ?? []).map((o) => ({ after: i, id: o.id, proof: o.proof })))}
                      edits={messages.flatMap((m, i) => (m.edits ?? []).map((e) => ({ after: i, ...e })))} messages={toWire(messages)} context={shared?.text} session={session} ticket={ticket} summary={summary} maxTurns={MAX_TURNS} answered={messages.flatMap((m, i) => (m.card ? [{ index: i, title: m.card.title, partial: m.card.partial }] : []))} />
                  </div>
                </details>
              )}

              {stage === 'chat' && capped && (
                <Spoken voice={voice}>
                <section className="space-y-4 rounded-2xl border bg-card p-5" style={{ borderColor: `${color2}80` }}>
                  <h2 className="text-xl">
                    {capped === 'ip' ? 'This connection has used its free conversations for today' : 'The free conversations for today are used up'}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {capped === 'ip'
                      ? 'Shared networks count together. '
                      : 'This demo is free, and each reply costs real money, so Nenya can only offer a set number of conversations a day. Today\u2019s are taken. '}
                    Your message was not passed on to {svc.name} and was not kept. It opens again tomorrow. Until then, the breathing tool is here.
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    {breatheButton}
                    {guestbookLink}
                    <ShareNenya />
                  </div>
                </section>
                </Spoken>
              )}

              {stage === 'chat' && !capped && timedOut && (
                <section className="space-y-3 rounded-2xl border bg-card p-5 text-sm" style={{ borderColor: `${color2}80` }} role="status">
                  <h2 className="text-xl">This conversation closed after a quiet while</h2>
                  <p className="text-muted-foreground">
                    You can still save a copy above for a few more minutes; after that the coach can no longer sign it. Nothing was kept on
                    our side. To talk again, start a new conversation.
                  </p>
                  {onBack ? (
                    <button type="button" onClick={onBack} className={linkClass}>
                      Clear this and leave
                    </button>
                  ) : (
                    <a href="/" className={linkClass}>
                      Back to Nenya
                    </a>
                  )}
                </section>
              )}

              {stage === 'chat' && askSoften && (
                // Stretch's question in the lighter cases (docs/coach-stretch-scope.md): the reply waits for the answer, which holds for the rest of the conversation.
                <div role="group" aria-label="Soften?" className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/50 p-3 text-sm">
                  <span className="font-medium">Soften?</span>
                  <Button type="button" size="sm" disabled={sending} onClick={() => { setSoftenChoice(true); send(true); }} className="min-h-11">
                    Yes, soften
                  </Button>
                  <Button type="button" size="sm" variant="outline" disabled={sending} onClick={() => { setSoftenChoice(false); send(false); }} className="min-h-11">
                    No, keep stretching
                  </Button>
                </div>
              )}

              {stage === 'chat' && healthConsentOn() && !sending && (
                <button type="button" className={`${linkClass} min-h-11 text-left text-sm`} onClick={() => { if (messages.length > 0) markFinished(); window.location.assign('/coach'); }}>
                  Stop, withdraw my agreement and clear this conversation
                </button>
              )}
              {stage === 'chat' && !capped && !timedOut && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send();
                  }}
                  className="space-y-2"
                >
                  <label htmlFor="coach-input" className="sr-only">
                    Your message
                  </label>
                  <Textarea
                    id="coach-input"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      voice.stop();
                      touch();
                      if (blocked) { setBlocked(false); setBlockedCard(null); }
                      if (formProblem) setFormProblem(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                        e.preventDefault();
                        send();
                      }
                    }}
                    maxLength={MAX_CHARS}
                    rows={4}
                    disabled={sending}
                    placeholder={
                      messages.length === 0
                        ? 'What happened, what you are feeling, and what you need. A few sentences is plenty.'
                        : 'Your reply'
                    }
                    className="min-h-24 resize-none"
                    style={{ borderColor: `${color1}55` }}
                  />
                  {(() => {
                    // A gentle nudge while typing: names and contact details are replaced before anything is sent, and the coach does not use names.
                    const found = draft.length > 2 ? scrubPII(draft) : null;
                    return found && found.total > 0 ? (
                      <p className="text-xs text-muted-foreground" role="status">
                        This looks like it has {describeScrub(found.counts)} in it. The coach does not use names or contact details, so {found.total === 1 ? 'it' : 'they'} will be replaced with {found.total === 1 ? 'a placeholder' : 'placeholders'} when you send. You can say who it was by how they relate to you instead (&ldquo;my sister&rdquo;, &ldquo;my manager&rdquo;). Names are not always caught, so please keep them out if you can.
                      </p>
                    ) : null;
                  })()}
                  {aidMode === 'b' && (
                    <p className="text-xs text-muted-foreground" data-writing-aid-note>
                      Stuck for words? Type roughly what you mean, then press &ldquo;Draft one sentence for me.&rdquo; The words are written by an AI from what you typed, and each draft uses one of your {MAX_TURNS} exchanges. Change anything, or send your own words instead.
                    </p>
                  )}
                  {aidNote === 'refused' && (
                    <p className="text-xs text-muted-foreground" role="status">A draft is not offered for this message, and nothing was used. You can still send it to the coach.</p>
                  )}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">
                      {draft.length} / {MAX_CHARS}
                    </span>
                    {aidMode === 'b' && (
                      <Button type="button" variant="outline" disabled={!draft.trim() || sending || messages.filter((m) => m.role === 'user').length >= MAX_TURNS} onClick={() => void send(softenChoice, false, true)}>
                        Draft one sentence for me
                      </Button>
                    )}
                    <Button type="submit" disabled={!draft.trim() || sending} className="gap-2" style={gradientButton}>
                      <Send className="size-4" />
                      Send
                    </Button>
                  </div>
                  {/* The humanity check's widget (empty unless the build has a Turnstile site key, and only before the first message). */}
                  <div ref={human.box} />
                  {human.state !== 'off' && (
                    <p className="text-xs text-muted-foreground" role={human.state === 'error' ? 'status' : undefined}>
                      {human.state === 'error'
                        ? 'The check that keeps automated traffic away from the coach (run by Cloudflare) could not load. Blocking scripts or some extensions can stop it. You can still try sending.'
                        : 'Before your first message, Cloudflare checks that you are a person, not automated traffic. Usually you will not see it; sometimes it asks you to tick a box. The Terms say what Cloudflare collects for this.'}
                    </p>
                  )}
                  {/* From the first message on (owner, 2026-12-15; before, they waited for the second exchange). Below the box, and folded stays folded. */}
                  {builderShown && (
                    <SentenceBuilder
                      open={wordsOpen}
                      onToggle={rememberWordsOpen}
                      accent={color1}
                      onUse={(sentence) => {
                        const next = addSentenceToDraft(draft, sentence, MAX_CHARS);
                        if (next === null) return false;
                        setDraft(next);
                        return true;
                      }}
                    />
                  )}
                  {!builderShown && (
                  <WordPanel
                    onPhrases={onPhrases}
                    open={wordsOpen}
                    onToggle={rememberWordsOpen}
                    accent={color1}
                    onUnpick={(p) => setPicked((cur) => cur.filter((x) => !(x.kind === p.kind && x.word === p.word)))}
                    tab={wordsTab}
                    onTab={(t) => {
                      setWordsTab(t);
                      setTabChosen(true);
                    }}
                    picked={picked}
                    have={{ feeling: picked.some((x) => x.kind === 'feeling') || namedParts([...messages.filter((m) => m.role === 'user').map((m) => m.content), draft]).feeling, need: picked.some((x) => x.kind === 'need') || namedParts([...messages.filter((m) => m.role === 'user').map((m) => m.content), draft]).need }}
                    onPick={pickWord}
                  />
                  )}
                  {blocked && (
                    <Spoken voice={voice}>
                    <p role="alert" className="rounded-lg border border-amber-500/60 p-3 text-sm">
                      {MANIPULATION_NOTICE}
                    </p>
                    </Spoken>
                  )}
                  {blocked && blockedCard && (
                    <Spoken voice={voice}>
                    <div className="space-y-2">
                      <p className="text-sm leading-relaxed">{blockedCard.answer}</p>
                      <AnswerCard card={blockedCard.card} />
                    </div>
                    </Spoken>
                  )}
                  {formProblem && (
                    <Spoken voice={voice}>
                    <p role="status" className="rounded-lg border border-border p-3 text-sm">
                      {formProblem === 'language' ? LANGUAGE_NOTICE : formProblem === 'language-screen' ? LANGUAGE_SCREEN_FAILED_NOTICE : formProblem === 'short' ? SHORT_NOTICE : UNCLEAR_NOTICE}
                      {' '}
                      {formProblem === 'language' ? (
                        <button type="button" className="mt-2 block min-h-11 rounded-md border border-border px-3 text-sm" onClick={() => { setLanguageAck(true); setFormProblem(null); void send(softenChoice, true); }}>{LANGUAGE_ACK_LABEL}</button>
                      ) : (
                        <MistakeButton kind="form" />
                      )}
                    </p>
                    </Spoken>
                  )}
                  {failure && <Spoken voice={voice}>{failure.code === 'region' ? <RegionNotice inline country={null} /> : <FailureNotice info={failure} turn={turn} />}</Spoken>}
                </form>
              )}

              {stage === 'done' && (
                <section className="space-y-4 rounded-2xl border bg-card p-5" style={{ borderColor: `${color2}80` }}>
                  {stopped && <h2 className="text-xl">This conversation has ended</h2>}
                  <p className="text-sm text-muted-foreground">
                    {stopped
                      ? 'The resources above are the right next step. When you are ready, the breathing tool is here too.'
                      : 'The breathing tool is where Nenya begins. Follow the glow in, and out, for as long as you like.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    {breatheButton}
                    {guestbookLink}
                    <ShareNenya />
                    {onPartnerPractice && (
                      <button type="button" onClick={onPartnerPractice} className={linkClass}>
                        See a preview of planned partner practice (not built)
                      </button>
                    )}
                  </div>
                </section>
              )}

              {/* The report again at the end, however it ended. It sits below any safety notice, whose resources stay first. */}
              {(stage === 'done' || capped || timedOut) && <ReportDownloads report={report} />}

              {stage === 'done' && (
                <TranscriptTools offers={messages.flatMap((m, i) => (m.offers ?? []).map((o) => ({ after: i, id: o.id, proof: o.proof })))}
                      edits={messages.flatMap((m, i) => (m.edits ?? []).map((e) => ({ after: i, ...e })))} messages={toWire(messages)} context={shared?.text} session={session} ticket={ticket} stopped={stopped} summary={summary} maxTurns={MAX_TURNS} answered={messages.flatMap((m, i) => (m.card ? [{ index: i, title: m.card.title, partial: m.card.partial }] : []))} />
              )}
            </>
          )}
        </div>
        <div id="support" className="mx-auto flex max-w-3xl scroll-mt-4 justify-center pt-20 pb-12">
          <SupportThisWork />
        </div>
        <AppFooter className="-mx-4 -mb-6 md:-mx-6" />
      </main>

      <footer className="shrink-0 border-t border-border px-4 py-3 text-center text-xs text-muted-foreground">
        Early prototype. Not therapy. In the US, call or text 988 in a crisis.
      </footer>
    </div>
  );
}
