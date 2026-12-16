import { useEffect, useRef, useState } from 'react';
import { setSessionMarkId } from '../lib/sessionMarkStore';
import { sessionIdFrom } from '../lib/savedReflection';
import SkipLink from '../app/components/SkipLink';
import { GlobalNavigation } from '../app/components/GlobalNavigation';
import { BreathingPopout } from '../app/components/BreathingPopout';
import { EmergencyExitDock } from '../app/components/EmergencyExit';
import SessionKeyPicker from './SessionKeyPicker';
import CoachDemo from './CoachDemo';
import ModeChooser from './ModeChooser';
import SealedChat from './SealedChat';
import OwnerPanel from './OwnerPanel';
import { ReviewerCodeBox } from './ReviewerCodeBox';
import { RegionGate } from './RegionGate';
import { BreathFirst } from './BreathFirst';
import OnboardingFlow from '../app/components/OnboardingFlow';
import { termsAcceptedFor, usePref, useBreathingStrength, useTextSize } from '../lib/deviceMemory';
import { LEGAL_EFFECTIVE_DATE } from '../lib/legalDocument';
import { enableUsageCounts } from '../lib/usageCounts';
import { setBreathingPanel, toggleBreathingPanel, useBreathingPanel } from '../lib/breathingPanel';
import { PortableBreath, useBreathRhythm } from '../app/components/PortableBreath';
import { TonesAnnouncer } from '../app/components/BreathTonesSwitch';
import { MinimalFooter } from '../app/components/MinimalFooter';

const STEADY = { ih: 6000, hi: 0, ex: 6000, ho: 0 };
const noop = () => undefined;

// The standalone /coach address: the same header as the rest of the site, then
// the session key (two colors and the melody they make), then the conversation.
// Header links that belong to the main app open it; "Support Us" jumps to the
// support section on this page.
export default function CoachPage() {
  // The coach is reached only after the Terms of Use & Privacy Policy are accepted, as on the main site: the same panel, opened on the terms (there is
  // no breathing counter here, so no rhythm choice). A visitor who chose "Remember on this device" and whose agreement is for these terms is not asked again.
  // Nothing behind the panel is mounted until then, and counting of use begins only after agreement.
  const [agreed, setAgreed] = useState(() => termsAcceptedFor(LEGAL_EFFECTIVE_DATE));
  useEffect(() => {
    if (agreed) enableUsageCounts();
  }, [agreed]);
  const [colors, setColors] = useState<{ color1: string; color2: string } | null>(null);
  // The mark in the footer is a visual form of the session ID: the pair picked here, or a random shadow pair until one is (src/lib/nameMark.ts).
  useEffect(() => { setSessionMarkId(colors ? sessionIdFrom(colors.color1, colors.color2) : null); }, [colors]);
  // Opened directly, not through the gateways: a breath (and a reflection) is offered first, never required (src/coach/BreathFirst.tsx).
  const [pastBreath, setPastBreath] = useState(false);
  // Witnessed is the coach as it has always been. Sealed is offered only when the server has it switched on (COACH_SEALED).
  const [sealedOffered, setSealedOffered] = useState(false);
  const [mode, setMode] = useState<'witnessed' | 'sealed' | null>(null);
  useEffect(() => {
    if (!agreed) return;
    let on = true;
    fetch('/api/coach?modes', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => on && setSealedOffered(j?.sealed === true))
      .catch(() => undefined);
    return () => {
      on = false;
    };
  }, [agreed]);
  const leave = () => {
    setColors(null);
    setMode(null);
  };
  // Display choices are kept only if the visitor turned on "Remember on this device".
  const [textSize, setTextSize] = useTextSize();
  // The logo opens the same breathing animation panel as the rest of the site.
  // The shared panel state (src/lib/breathingPanel.ts), so a reply's "breathing tool" offer in the conversation can open it too.
  const popoutOpen = useBreathingPanel();
  const [breathingEnabled, setBreathingEnabled] = usePref('breathingEnabled', true);
  const [orbitEnabled, setOrbitEnabled] = usePref('orbitEnabled', true);
  const [logoVisible, setLogoVisible] = usePref('logoVisible', true);
  const [opacity, setOpacity] = useBreathingStrength();
  // The same pace, counter and tones as the main site (portable, owner 2026-11-15).
  const [showCounter, setShowCounter] = usePref('showBreathingCounter', true);
  const { technique, setTechnique, cycleStart } = useBreathRhythm();

  // Leaving mid-conversation loses it (nothing is saved), so the browser asks first.
  // The emergency exit skips the question, as on the main site.
  const exiting = useRef(false);
  useEffect(() => {
    if (!colors) return;
    const warn = (e: BeforeUnloadEvent) => {
      if (exiting.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [colors]);

  const goToApp = (about?: string) => {
    window.location.href = about === undefined ? '/' : about === '' ? '/about' : `/about/${encodeURIComponent(about)}`;
  };

  return (
    <>
      <SkipLink />
      <TonesAnnouncer />
      {/* First in the page, above the panel: the header's Exit is covered while the terms panel or the breathing panel is open. */}
      <EmergencyExitDock show={popoutOpen || !agreed} phoneHidden={!agreed} onEmergencyExit={() => { exiting.current = true; }} />
      {!agreed && <OnboardingFlow skipRhythm technique={STEADY} onTechniqueChange={noop} onFinish={() => setAgreed(true)} onEmergencyExit={() => { exiting.current = true; }} />}
    <div className="size-full flex flex-col bg-background" {...(!agreed ? ({ inert: '' } as Record<string, string>) : {})}>
      <GlobalNavigation
        onNavigate={(screen) => goToApp(screen === 'about' ? '' : undefined)}
        onNavigateToAbout={(section) => {
          const support = document.getElementById('support');
          if (section === 'support-us' && support) {
            support.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            goToApp(section ?? '');
          }
        }}
        compactSettings
        onBreathingPopoutToggle={toggleBreathingPanel}
        onEmergencyExit={() => {
          exiting.current = true;
        }}
        textSize={textSize}
        onTextSizeChange={setTextSize}
        breathingEnabled={breathingEnabled}
        orbitEnabled={orbitEnabled}
        logoVisible={logoVisible}
        breathingStrength={opacity}
        onBreathingToggle={setBreathingEnabled}
        onOrbitToggle={setOrbitEnabled}
        onLogoVisibleToggle={setLogoVisible}
        onStrengthChange={setOpacity}
        technique={technique}
      />
      <PortableBreath
        ready={agreed}
        breathingEnabled={breathingEnabled}
        showCounter={showCounter}
        technique={technique}
        onTechniqueChange={setTechnique}
        cycleStart={cycleStart}
      />
      <div className="flex-1 min-h-0">
        {!agreed ? null : (
          <RegionGate onBack={() => goToApp()}>
          {!pastBreath ? (
          <BreathFirst onContinue={() => setPastBreath(true)} />
        ) : !colors ? (
          <SessionKeyPicker onComplete={setColors} onBack={() => goToApp()} />
        ) : (
          sealedOffered && mode === null ? (
            <ModeChooser onChoose={setMode} onBack={leave} />
          ) : mode === 'sealed' ? (
            <SealedChat colors={colors} onBack={leave} />
          ) : (
            <CoachDemo colors={colors} onBack={leave} />
          )
        )}
          </RegionGate>
        )}
      </div>
      {/* Invited reviewers only, in a build with VITE_COACH_REVIEW=on (docs/coach-review-panel-scope.md); renders nothing otherwise. */}
      {agreed && <ReviewerCodeBox />}
      {/* Every step before the witnessed conversation (the breath offer, the colors, the choice of mode, the sealed chat, the region notice) has no footer of its own; the conversation carries AppFooter. */}
      {!(agreed && pastBreath && colors && mode !== 'sealed' && !(sealedOffered && mode === null)) && <MinimalFooter />}
      <OwnerPanel />
      <BreathingPopout
        isOpen={popoutOpen}
        onClose={() => setBreathingPanel(false)}
        breathingEnabled={breathingEnabled}
        orbitEnabled={orbitEnabled}
        logoVisible={logoVisible}
        breathingStrength={opacity}
        textSize={textSize}
        onBreathingToggle={setBreathingEnabled}
        onOrbitToggle={setOrbitEnabled}
        onLogoVisibleToggle={setLogoVisible}
        onStrengthChange={setOpacity}
        onTextSizeChange={setTextSize}
        showBreathingCounter={showCounter}
        onCounterToggle={setShowCounter}
        technique={technique}
        onTechniqueChange={setTechnique}
        cycleStart={cycleStart}
      />
    </div>
    </>
  );
}
