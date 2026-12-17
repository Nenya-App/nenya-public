import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Check } from 'lucide-react';
import { Button } from './ui/button';
import NenyaLogo from './NenyaLogo';
import { ScrollIndicator } from './ScrollIndicator';
import { LegalDocumentBody } from './LegalDocumentBody';
import { DownloadLegalPdfButton } from './DownloadLegalPdfButton';
import { LEGAL_EFFECTIVE_DATE } from '../../lib/legalDocument';
import { rememberTerms, setRemembering, useTextSize } from '../../lib/deviceMemory';
import { agreeToTerms } from '../../lib/visitConsent';
import { PRESETS, firstScreenPaces, sameTechnique, type BreathingPreset, type BreathingTechnique } from '../../lib/breathingPresets';
import { PlainEnglish } from './PlainEnglish';
import { PanelExit } from './EmergencyExit';
import { VEHICLE_WARNING } from '../../lib/safetyWarnings';
import { termsFirstOn } from '../../lib/shadowSession';
import { TextSizeControl } from './TextSizeControl';
import { LARGE_TEXT_ABOVE } from '../../lib/textSize';

export type OnboardingStep = 'rhythm' | 'terms';
const STEPS: OnboardingStep[] = ['rhythm', 'terms'];

// The first four paces are the ones most people want (three hold-free, and Box); the rest sit behind "More options". Names and sentences live with the presets.
const { main: MAIN_PACES, more: MORE_PACES } = firstScreenPaces(PRESETS);

interface OnboardingFlowProps {
  technique: BreathingTechnique;
  onTechniqueChange: (t: BreathingTechnique) => void;
  onStepChange?: (step: OnboardingStep) => void;
  /** Called once the Terms are agreed, with the agreement in progress (so a page change can wait for it to be signed). */
  onFinish: (agreement?: Promise<void>) => void;
  /**
   * False while the loading screen is still over the page. The panel is mounted under the loading screen, completely solid, so that
   * when the loading screen fades there is no half-drawn page or panel fading in; it is hidden from assistive technology and
   * skipped by the keyboard until then. Once the loading screen has gone, the backdrop eases to see-through so the logo can be
   * seen breathing behind. Defaults to true (no loading screen).
   */
  veilGone?: boolean;
  /**
   * True when the visitor arrived on a page other than the welcome page (a link straight to one of the About pages). The rhythm choice is
   * about the breathing counter on the welcome page, so it is left out there and the panel opens on the terms, which still wrap everything.
   * The rhythm stays the default (Steady) and can be changed later from the breathing counter.
   */
  skipRhythm?: boolean;
  /** Told when the person leaves from the panel: by Decline, or by its own Emergency Exit (shown on phones on the agreement step). */
  onEmergencyExit?: () => void;
}

function RhythmOrb({ t }: { t: BreathingTechnique }) {
  const total = t.ih + (t.hi || 0) + t.ex + (t.ho || 0);
  const p1 = (t.ih / total) * 100;
  const p2 = ((t.ih + (t.hi || 0)) / total) * 100;
  const p3 = ((t.ih + (t.hi || 0) + t.ex) / total) * 100;
  const name = `onb-orb-${t.ih}-${t.hi || 0}-${t.ex}-${t.ho || 0}`;
  return (
    <>
      <style>{`@keyframes ${name}{0%{transform:scale(.55);opacity:.55}${p1}%{transform:scale(1);opacity:1}${p2}%{transform:scale(1);opacity:1}${p3}%{transform:scale(.55);opacity:.55}100%{transform:scale(.55);opacity:.55}}@media (prefers-reduced-motion:reduce){.onb-orb{animation:none!important}}`}</style>
      <div
        className="onb-orb size-16 rounded-full"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(circle at 35% 35%, #F3DCC4, #DDB88C 55%, rgba(221,184,140,.25))',
          boxShadow: '0 0 24px rgba(221,184,140,.45)',
          animation: `${name} ${total}ms ease-in-out infinite`,
        }}
      />
    </>
  );
}

export default function OnboardingFlow({ technique, onTechniqueChange, onStepChange, onFinish, veilGone = true, skipRhythm = false, onEmergencyExit }: OnboardingFlowProps) {
  // Terms first (VITE_TERMS_FIRST): the Terms are the only step. The rhythm leaves the panel (it is chosen at the breathing counter, Steady by default). Decline leaves
  // the page in both builds (owner, 2026-11-27; the popup that used to follow it is gone), and nothing is counted, sent or stored for it. (The start chooser, three
  // rings to pick where to begin, was removed on 2026-11-18 at the owner's direction; the quick nav does that job.)
  const termsFirst = termsFirstOn();
  const [showPlain, setShowPlain] = useState(false);
  const [step, setStep] = useState<OnboardingStep>(skipRhythm || termsFirst ? 'terms' : 'rhythm');
  const [showMore, setShowMore] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const steps: OnboardingStep[] = skipRhythm || termsFirst ? STEPS.filter((x) => x !== 'rhythm') : STEPS;
  const stepIndex = steps.indexOf(step);
  const goTo = (s: OnboardingStep) => setStep(s);

  useEffect(() => {
    onStepChange?.(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Focus goes to the heading once the panel can be seen (not while the loading screen is over it).
  useEffect(() => {
    if (!veilGone) return;
    const t = setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 350);
    return () => clearTimeout(t);
  }, [step, veilGone]);

  // Off unless the visitor ticks it. Saves their settings and this agreement on this device only.
  const [rememberHere, setRememberHere] = useState(false);

  const handleAgree = () => {
    if (isExiting) return;
    if (rememberHere) {
      setRemembering(true);
      rememberTerms(LEGAL_EFFECTIVE_DATE);
    }
    // Held for the visit (cleared when the tab closes, on Emergency Exit or Forget me) and signed by the site; carried into anything the person later signs.
    const agreement = agreeToTerms();
    setIsExiting(true);
    setTimeout(() => onFinish(agreement), 700);
  };

  const handleDecline = () => {
    onEmergencyExit?.();
    try {
      window.close();
    } catch { /* only a window a script opened can be closed */ }
    window.location.replace('about:blank');
  };

  // The plain-English summary and back, from the top of the panel or the bottom; either way it opens at its beginning.
  const togglePlain = () => {
    setShowPlain((v) => !v);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const isTerms = step === 'terms';

  // The agreement step normally fits the screen's height and scrolls the Terms inside it. At large text, or on a very short screen
  // (zoomed far in), its fixed parts would leave the Terms no room and be cut off, so there it takes its full height and the page scrolls.
  const [textSize, setTextSize] = useTextSize();
  const flows = textSize > LARGE_TEXT_ABOVE;

  const renderRhythmRow = (preset: BreathingPreset) => {
    const selected = sameTechnique(technique, preset);
    return (
      <button
        key={`${preset.lb} ${preset.name}`}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={() => onTechniqueChange({ ih: preset.ih, hi: preset.hi, ex: preset.ex, ho: preset.ho })}
        className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nenya-accent-warm ${
          selected
            ? 'border-nenya-accent-warm bg-nenya-accent-warm/10'
            : 'border-border hover:border-nenya-accent-warm/50'
        }`}
      >
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-full border text-sm ${
            selected ? 'border-nenya-accent-warm text-nenya-gold-text dark:text-nenya-accent-warm' : 'border-border text-muted-foreground'
          }`}
        >
          {preset.lb}
        </span>
        <span className="flex-1">
          <span className="block text-sm">{preset.name}</span>
          <span className="block text-xs leading-snug text-muted-foreground">{preset.blurb}</span>
        </span>
        {selected && <Check className="size-4 shrink-0 text-nenya-gold-text dark:text-nenya-accent-warm" />}
      </button>
    );
  };

  // Nothing to choose is also a choice: the rhythm already selected (Steady unless changed) is what is used.
  const nav = (
    <div className="flex justify-end pt-1">
      <Button
        size="sm"
        onClick={() => goTo('terms')}
        className="gap-1 bg-nenya-accent-warm text-primary-foreground hover:bg-nenya-gold-light"
      >
        Read the terms
        <ArrowRight className="size-3.5" />
      </Button>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[100]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      {...(!veilGone ? ({ inert: '', 'aria-hidden': 'true' } as Record<string, string>) : {})}
    >
      {/* Backdrop: fully solid while the loading screen is up, then light enough to see the logo breathing behind */}
      <div
        className="absolute inset-0 bg-background backdrop-blur-[2px]"
        style={{
          opacity: isExiting ? 0 : veilGone ? 0.75 : 1,
          transition: isExiting ? 'opacity 0.5s linear' : 'opacity 0.9s ease-out',
        }}
      />

      <div className="absolute inset-0 flex items-center justify-center overflow-y-auto p-[min(1rem,3vw)]">
        <div
          className={`relative my-auto flex w-full flex-col ${flows ? 'overflow-clip' : 'overflow-hidden [@media(max-height:500px)]:overflow-clip'} rounded-2xl border border-nenya-accent-warm/30 bg-background/90 shadow-2xl backdrop-blur-xl ${
            !isTerms ? 'max-w-lg' : flows ? 'max-w-2xl' : 'max-w-2xl max-h-[calc(100dvh-2rem)] [@media(max-height:500px)]:max-h-none'
          }`}
          style={{
            opacity: isExiting ? 0 : 1,
            transform: isExiting ? 'translateY(20px) scale(0.97)' : 'none',
            transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
          }}
        >
          {/* A new key restarts the entrance, so each step fades in as it appears. */}
          <div key={step} className={`onb-step-in ${isTerms ? 'flex min-h-0 flex-1 flex-col' : 'space-y-4 p-5 sm:p-7'}`}>
              {step === 'rhythm' && (
                <>
                  <div className="flex items-center gap-4">
                    <RhythmOrb t={technique} />
                    <div className="space-y-1">
                      <h2 id="onboarding-title" ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl outline-none">
                        Welcome to Nenya
                      </h2>
                        <p className="text-sm text-muted-foreground">
                          A free place to listen to yourself. Let’s begin with your breath.
                        </p>
                        <p className="text-sm font-medium">{VEHICLE_WARNING}</p>
                    </div>
                  </div>
                  <p className="text-sm">
                    Choose a rhythm. The glow follows it, and you can change it any time. Not choosing is fine: Steady is already selected.
                  </p>
                  <div role="radiogroup" aria-label="Breathing rhythm" className="space-y-2">
                    {MAIN_PACES.map(renderRhythmRow)}
                    {showMore && MORE_PACES.map(renderRhythmRow)}
                  </div>
                  <button
                    type="button"
                    aria-expanded={showMore}
                    onClick={() => setShowMore((v) => !v)}
                    className="mx-auto flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                  >
                    {showMore ? 'Fewer options' : 'More options'}
                    {showMore ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                  </button>
                  {nav}
                </>
              )}

              {step === 'terms' && (
                <>
                  <div className="flex shrink-0 items-start gap-3 border-b border-border px-[min(1rem,4vw)] py-3 sm:px-6">
                    <NenyaLogo size={28} />
                    <div className="min-w-0 space-y-0.5 break-words">
                      <h2 id="onboarding-title" ref={headingRef} tabIndex={-1} className="text-base sm:text-lg outline-none">
                        Terms of Use & Privacy Policy
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Effective {LEGAL_EFFECTIVE_DATE}. Choosing “Agree, Enter” means you accept them.
                      </p>
                      <p className="text-xs font-medium">{VEHICLE_WARNING}</p>
                      <DownloadLegalPdfButton />
                      <TextSizeControl size={textSize} onChange={setTextSize} className="pt-1" />
                      {termsFirst && (
                        <button type="button" onClick={togglePlain} aria-expanded={showPlain} className="flex min-h-11 items-center text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground [@media(max-height:700px)]:hidden">
                          {showPlain ? 'Back to the Terms' : 'In plain English'}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className={`relative flex flex-col ${flows ? '' : 'min-h-0 flex-1 [@media(max-height:500px)]:flex-none'}`}>
                    <div
                      ref={scrollRef}
                      className={`scroll-container relative px-[min(1rem,4vw)] py-4 sm:px-6 ${flows ? '' : 'min-h-0 flex-1 overflow-y-auto [@media(max-height:500px)]:flex-none [@media(max-height:500px)]:overflow-visible'}`}
                    >
                      {termsFirst && showPlain ? <PlainEnglish /> : <LegalDocumentBody compact />}
                    </div>
                    {!flows && <ScrollIndicator containerRef={scrollRef} hideThreshold={50} className="absolute! bottom-1!" />}
                  </div>
                  <label className="flex shrink-0 items-start gap-2 border-t border-border bg-background/50 px-4 pt-3 text-xs text-muted-foreground sm:px-6">
                    <input
                      type="checkbox"
                      checked={rememberHere}
                      onChange={(e) => setRememberHere(e.target.checked)}
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>
                      Remember my settings and this agreement on this device, so I am not asked each visit. Saved in this
                      browser only and never sent to Nenya. I can turn it off any time in the settings menu.
                    </span>
                  </label>
                  <div
                    className={`grid shrink-0 gap-2 bg-background/50 px-[min(1rem,4vw)] pt-3 pb-2 sm:gap-3 sm:px-6 sm:pb-[max(0.75rem,env(safe-area-inset-bottom))] ${flows ? 'grid-cols-1' : 'grid-cols-2'}`}
                  >
                    <Button size="lg" onClick={handleAgree} className="h-auto min-h-[44px] whitespace-normal py-2 text-xs sm:text-sm">
                      Agree, Enter
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={handleDecline}
                      className="h-auto min-h-[44px] whitespace-normal py-2 text-xs sm:text-sm"
                    >
                      {termsFirst ? 'Decline' : 'Disagree, Exit'}
                    </Button>
                  </div>
                  {/* Where the panel takes its full height, this row (with the phone's Emergency Exit) stays at the foot of the screen. */}
                  <div className={`flex shrink-0 flex-wrap items-center justify-center gap-x-4 px-[min(1rem,4vw)] pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:px-6 ${flows ? 'sticky bottom-0 z-10 bg-background' : 'bg-background/50 [@media(max-height:500px)]:sticky [@media(max-height:500px)]:bottom-0 [@media(max-height:500px)]:z-10 [@media(max-height:500px)]:bg-background'}`}>
                    {termsFirst && (
                      <button type="button" onClick={togglePlain} aria-expanded={showPlain} className="flex min-h-11 items-center text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground">
                        {showPlain ? 'Back to the Terms' : 'In plain English'}
                      </button>
                    )}
                    <PanelExit onEmergencyExit={onEmergencyExit} />
                  </div>
                </>
              )}
          </div>

          {/* Progress dots */}
          <div className="flex shrink-0 items-center justify-center gap-1.5 pb-3" aria-hidden="true">
            {steps.length > 1 && steps.map((s, i) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all ${
                  i === stepIndex ? 'w-5 bg-nenya-accent-warm' : 'w-1.5 bg-muted-foreground/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
