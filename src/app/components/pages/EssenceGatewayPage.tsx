import { useState, useEffect, useRef } from 'react';
import { StageSlot, StageIntro, StageNav, type PairStage } from '../GatewayStages';
import { GatewayProgress } from '../GatewayProgress';
import { Button } from '../ui/button';
import { unsetSlider, sliderValue } from '../../../lib/optionalSlider';
import { ArrowLeft, ChevronRight, ArrowRight as ArrowRightIcon, User } from 'lucide-react';
import PanelLogo from '../PanelLogo';
import { SnappingSlider } from '../ui/snapping-slider';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { AppFooter } from '../AppFooter';
import { BodyMapAvatar, BodyMapData } from '../BodyMapAvatar';
import { WordPicker } from '../WordPicker';
import { PutThisDown, FewerNote, MoreDescriptions, FewerWarning, AddToReport } from '../LensCardParts';
import { lensTrayOn, needsFewerWarning, warnFewerOnce } from '../../../lib/lensState';
import { EssenceFlavour } from '../EssenceFlavour';
import { cleanV2 } from '../../../lib/flavour';

import { L } from '../../../lib/vocabulary';
interface EssenceGatewayPageProps {
  onComplete: (data: any) => void;
  onBack: () => void;
  currentIndex: number;
  totalGateways: number;
  userColors?: { color1?: string; color2?: string };
  bodyMapData: BodyMapData;
  onUpdateBodyMap: (data: BodyMapData) => void;
  /** Tray mode: what was added before, so Edit opens with it. */
  initialData?: any;
}

const INSTRUCTION_CARDS = [
  {
    title: L('Welcome to the Essence Gateway'),
    description: L('Scent and taste evoke memory and emotion in strong ways. In this gateway, you\'ll explore the aromatic qualities of your inner atmosphere.'),
    detail: 'Consider the flavors and aromas that capture how you feel. What essences resonate with your current state?'
  },
  {
    title: 'Exploring Your Essence',
    description: 'You\'ll describe two aromatic states: where you are now (Present) and where you\'re moving toward (Potential).',
    detail: 'Trust what arises. The scents and tastes that come to mind carry meaningful information about your experience.'
  },
  {
    title: 'Everything is Optional',
    description: 'You can select from our suggestions or describe your own. Skip anything that doesn\'t resonate.',
    detail: 'This ritual adapts to whatever level of sensory awareness feels accessible right now.'
  }
];

export default function EssenceGatewayPage({ onComplete, onBack, currentIndex, totalGateways, userColors, bodyMapData, onUpdateBodyMap, initialData }: EssenceGatewayPageProps) {
  const tray = lensTrayOn();
  const init = tray && initialData && ('currentTastes' in initialData || 'potentialTastes' in initialData || 'currentIntensity' in initialData) ? initialData : null;
  // The soft limit of three words in one list (tray mode): the fourth waits for a yes.
  const [pendingWord, setPendingWord] = useState<{ value: string; list: string[]; setter: (v: string[]) => void } | null>(null);
  // Step state
  const [step, setStep] = useState<'instructions' | 'selection'>('instructions');
  const [instructionCardIndex, setInstructionCardIndex] = useState(0);
  const [showBodyMap, setShowBodyMap] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<PairStage>('present');
  useEffect(() => { scrollContainerRef.current?.scrollTo({ top: 0 }); }, [stage]);

  // Advancing between steps swaps content inside this same persistently-
  // mounted scroll container -- it never unmounts, so nothing else resets
  // its scroll position when the step changes.
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [step]);

  // Current state
  const [currentTastes, setCurrentTastes] = useState<string[]>(init?.currentTastes ?? []);
  const [currentTasteOther, setCurrentTasteOther] = useState(init?.currentTasteOther ?? '');
  const [currentScents, setCurrentScents] = useState<string[]>(init?.currentScents ?? []);
  const [currentScentOther, setCurrentScentOther] = useState(init?.currentScentOther ?? '');
  const [currentIntensity, setCurrentIntensity] = useState(() => (typeof init?.currentIntensity === 'number' ? [init.currentIntensity] : unsetSlider()));
  const [currentDescription, setCurrentDescription] = useState(init?.currentDescription ?? '');

  // Potential state
  const [potentialTastes, setPotentialTastes] = useState<string[]>(init?.potentialTastes ?? []);
  const [potentialTasteOther, setPotentialTasteOther] = useState(init?.potentialTasteOther ?? '');
  const [potentialScents, setPotentialScents] = useState<string[]>(init?.potentialScents ?? []);
  const [potentialScentOther, setPotentialScentOther] = useState(init?.potentialScentOther ?? '');
  const [potentialIntensity, setPotentialIntensity] = useState(() => (typeof init?.potentialIntensity === 'number' ? [init.potentialIntensity] : unsetSlider()));
  const [potentialDescription, setPotentialDescription] = useState(init?.potentialDescription ?? '');

  const handleCheckboxChange = (
    value: string,
    checked: boolean,
    currentValues: string[],
    setter: (values: string[]) => void
  ) => {
    if (checked && tray && needsFewerWarning(currentValues.length) && warnFewerOnce('essence')) { setPendingWord({ value, list: currentValues, setter }); return; }
    if (checked) {
      setter([...currentValues, value]);
    } else {
      setter(currentValues.filter(v => v !== value));
    }
  };

  const handleNextInstructionCard = () => {
    if (instructionCardIndex < INSTRUCTION_CARDS.length - 1) {
      setInstructionCardIndex(instructionCardIndex + 1);
    } else {
      setStep('selection');
    }
  };

  const handleNext = () => {
    onComplete({
      currentTastes: currentTastes.length > 0 ? currentTastes : null,
      currentTasteOther: currentTasteOther || null,
      currentScents: currentScents.length > 0 ? currentScents : null,
      currentScentOther: currentScentOther || null,
      currentIntensity: sliderValue(currentIntensity),
      currentDescription: currentDescription || null,
      potentialTastes: potentialTastes.length > 0 ? potentialTastes : null,
      potentialTasteOther: potentialTasteOther || null,
      potentialScents: potentialScents.length > 0 ? potentialScents : null,
      potentialScentOther: potentialScentOther || null,
      potentialIntensity: sliderValue(potentialIntensity),
      potentialDescription: potentialDescription || null
    });
  };

  const canContinue = true; // All fields are optional

  const color1 = userColors?.color1;
  const color2 = userColors?.color2;

  return (
    <div className="size-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="gap-2"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
          
          <div className="flex items-center gap-3">
            <PanelLogo size={32} />
            <div className="text-center">
              <h1 className="text-lg">Essence - Atmosphere</h1>
              {!tray && <GatewayProgress index={currentIndex} total={totalGateways} />}
            </div>
          </div>
          
          {tray ? <PutThisDown onClick={onBack} name={'Essence'} /> : <div className="w-20" />}
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollContainerRef} className="flex-1 overflow-auto scroll-container">
        {tray ? (
          // The tray's Essence is the flavor of your life, in five short cards (src/app/components/EssenceFlavour.tsx), not the old taste and scent page.
          <EssenceFlavour initial={initialData} added={cleanV2(initialData) !== null} onPutDown={onBack} onAdd={(data) => onComplete(data)} />
        ) : step === 'instructions' ? (
          /* Instruction Cards */
          <div className="h-full flex items-center justify-center px-4 sm:px-6 py-8">
            <div className="max-w-2xl w-full">
              <Card
                className="cursor-pointer transition-all hover:shadow-lg border-2"
                onClick={handleNextInstructionCard}
              >
                <CardHeader>
                  <CardTitle className="text-2xl md:text-3xl">
                    {INSTRUCTION_CARDS[instructionCardIndex].title}
                  </CardTitle>
                  <CardDescription className="text-base md:text-lg">
                    {INSTRUCTION_CARDS[instructionCardIndex].description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    {INSTRUCTION_CARDS[instructionCardIndex].detail}
                  </p>
                  {tray && instructionCardIndex === 0 && <FewerNote />}
                  <div className="flex items-center justify-between pt-4">
                    <div className="flex items-center gap-3">
                      <Button variant="ghost" size="sm" className="gap-1" onClick={(e) => { e.stopPropagation(); if (instructionCardIndex > 0) setInstructionCardIndex(instructionCardIndex - 1); else onBack(); }}>
                        <ArrowLeft className="size-4" /> Back
                      </Button>
                      <p className="text-sm text-muted-foreground">{instructionCardIndex + 1} of {INSTRUCTION_CARDS.length}</p>
                    </div>
                    <Button variant="ghost" className="gap-2">
                      {instructionCardIndex < INSTRUCTION_CARDS.length - 1 ? (
                        <>
                          Next <ChevronRight className="size-4" />
                        </>
                      ) : (
                        <>
                          Begin Selection <ArrowRightIcon className="size-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          /* Selection Cards */
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
            <div className="flex justify-center">
              <Button variant="outline" size="sm" onClick={() => setShowBodyMap(true)} className="gap-2">
                <User className="size-4" />
                Open Body Map
              </Button>
            </div>
            <div className="mx-auto w-full max-w-2xl">
              <StageIntro stage={stage} />
              <StageSlot stage="present" current={stage}>
              {/* Present State Card */}
              <Card
                className="transition-all"
                style={
                  color1
                    ? {
                        boxShadow: `0 0 20px ${color1}40, 0 0 40px ${color1}20`,
                        borderColor: `${color1}60`,
                        borderWidth: '2px'
                      }
                    : undefined
                }
              >
                <CardHeader>
                  <CardTitle>Present State</CardTitle>
                  <CardDescription>The aromatic qualities of where you are now</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-sm">Taste (optional)</Label>
                    <WordPicker category="taste" idPrefix="currentTastes" selected={currentTastes} onToggle={(t) => handleCheckboxChange(t, !currentTastes.includes(t), currentTastes, setCurrentTastes)} other={{ value: currentTasteOther, onChange: setCurrentTasteOther, placeholder: "Other taste..." }} />
                    {pendingWord && pendingWord.list === currentTastes && <FewerWarning onAdd={() => { pendingWord.setter([...pendingWord.list, pendingWord.value]); setPendingWord(null); }} onKeep={() => setPendingWord(null)} />}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm">Scent (optional)</Label>
                    <WordPicker category="scent" idPrefix="currentScents" selected={currentScents} onToggle={(t) => handleCheckboxChange(t, !currentScents.includes(t), currentScents, setCurrentScents)} other={{ value: currentScentOther, onChange: setCurrentScentOther, placeholder: "Other scent..." }} />
                    {pendingWord && pendingWord.list === currentScents && <FewerWarning onAdd={() => { pendingWord.setter([...pendingWord.list, pendingWord.value]); setPendingWord(null); }} onKeep={() => setPendingWord(null)} />}
                  </div>

                  <SnappingSlider
                    value={currentIntensity}
                    onValueChange={setCurrentIntensity}
                    label="Intensity"
                    leftLabel="Faint"
                    rightLabel="Overwhelming"
                    max={100}
                  />

                  {tray ? <MoreDescriptions>
                  <div className="space-y-2">
                    <Label className="text-sm">Describe the essence (optional)</Label>
                    <Textarea
                      placeholder="What aromas or flavors come to mind?"
                      value={currentDescription}
                      onChange={(e) => setCurrentDescription(e.target.value)}
                      className="min-h-20 resize-none text-sm"
                    />
                  </div>
                  </MoreDescriptions> : (
                  <div className="space-y-2">
                    <Label className="text-sm">Describe the essence (optional)</Label>
                    <Textarea
                      placeholder="What aromas or flavors come to mind?"
                      value={currentDescription}
                      onChange={(e) => setCurrentDescription(e.target.value)}
                      className="min-h-20 resize-none text-sm"
                    />
                  </div>
                  )}
                </CardContent>
              </Card>

              </StageSlot>
              <StageSlot stage="wish" current={stage}>
              {/* Potential State Card */}
              <Card
                className="transition-all"
                style={
                  color2
                    ? {
                        boxShadow: `0 0 20px ${color2}40, 0 0 40px ${color2}20`,
                        borderColor: `${color2}60`,
                        borderWidth: '2px'
                      }
                    : undefined
                }
              >
                <CardHeader>
                  <CardTitle>Wish State</CardTitle>
                  <CardDescription>The aromatic qualities of where you're moving toward</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-sm">Taste (optional)</Label>
                    <WordPicker category="taste" idPrefix="potentialTastes" selected={potentialTastes} onToggle={(t) => handleCheckboxChange(t, !potentialTastes.includes(t), potentialTastes, setPotentialTastes)} other={{ value: potentialTasteOther, onChange: setPotentialTasteOther, placeholder: "Other taste..." }} />
                    {pendingWord && pendingWord.list === potentialTastes && <FewerWarning onAdd={() => { pendingWord.setter([...pendingWord.list, pendingWord.value]); setPendingWord(null); }} onKeep={() => setPendingWord(null)} />}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm">Scent (optional)</Label>
                    <WordPicker category="scent" idPrefix="potentialScents" selected={potentialScents} onToggle={(t) => handleCheckboxChange(t, !potentialScents.includes(t), potentialScents, setPotentialScents)} other={{ value: potentialScentOther, onChange: setPotentialScentOther, placeholder: "Other scent..." }} />
                    {pendingWord && pendingWord.list === potentialScents && <FewerWarning onAdd={() => { pendingWord.setter([...pendingWord.list, pendingWord.value]); setPendingWord(null); }} onKeep={() => setPendingWord(null)} />}
                  </div>

                  <SnappingSlider
                    value={potentialIntensity}
                    onValueChange={setPotentialIntensity}
                    label="Intensity"
                    leftLabel="Faint"
                    rightLabel="Overwhelming"
                    max={100}
                  />

                  {tray ? <MoreDescriptions>
                  <div className="space-y-2">
                    <Label className="text-sm">Describe the essence (optional)</Label>
                    <Textarea
                      placeholder="What aromas or flavors would you like to move toward?"
                      value={potentialDescription}
                      onChange={(e) => setPotentialDescription(e.target.value)}
                      className="min-h-20 resize-none text-sm"
                    />
                  </div>
                  </MoreDescriptions> : (
                  <div className="space-y-2">
                    <Label className="text-sm">Describe the essence (optional)</Label>
                    <Textarea
                      placeholder="What aromas or flavors would you like to move toward?"
                      value={potentialDescription}
                      onChange={(e) => setPotentialDescription(e.target.value)}
                      className="min-h-20 resize-none text-sm"
                    />
                  </div>
                  )}
                </CardContent>
              </Card>
            </StageSlot>
              <StageNav stage={stage} onChange={setStage} />
            </div>

            {/* Next Button */}
            {stage === 'wish' && tray && <AddToReport name="Essence" added={!!init} onAdd={handleNext} onPutDown={onBack} />}
            {stage === 'wish' && !tray && (
            <div className="flex justify-center pt-4">
              <Button
                size="lg"
                onClick={handleNext}
                disabled={!canContinue}
                className="px-12"
              >
                {currentIndex + 1 < totalGateways ? L('Next Gateway') : 'Continue'}
              </Button>
            </div>
            )}
          </div>
        )}

        <AppFooter />
      </div>

      {showBodyMap && (
        <BodyMapAvatar
          userColors={color1 && color2 ? { color1, color2 } : undefined}
          onClose={() => setShowBodyMap(false)}
          onSave={(data) => onUpdateBodyMap(data)}
          initialPlacements={bodyMapData.placements}
          initialNotes={bodyMapData.notes}
          initialPins={bodyMapData.pins}
        />
      )}
    </div>
  );
}
