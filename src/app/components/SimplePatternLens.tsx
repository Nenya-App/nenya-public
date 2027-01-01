import { useState } from 'react';
import { ThreeCardLens } from './ThreeCardLens';
import { DrawingChoices } from './DrawingChoices';
import { MoreDescriptions, FewerWarning } from './LensCardParts';
import { WordPicker } from './WordPicker';
import { LensPreview } from './LensPreview';
import { DrawingCanvas } from './DrawingCanvas';
import { TapestryActivity } from './LensActivities';
import { useAutoDescription } from './useAutoDescription';
import { SnappingSlider } from './ui/snapping-slider';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { buildPatternData, ownDescription, PATTERN_MAIN, type PatternState, type SimpleChoice } from '../../lib/lensSimple';
import { shapeById, shapesFor } from '../../lib/gatewayShapes';
import { sliderFrom, sliderValue } from '../../lib/optionalSlider';
import { needsFewerWarning, warnFewerOnce } from '../../lib/lensState';
import { lensTapestryOn, cleanLayers, tapestryWords } from '../../lib/lensActivities';
import { CLARITY_WORDS, DEPTH_WORDS } from '../../lib/lensPreview';
import { composeDescription } from '../../lib/describeChoices';

// The Pattern lens in three cards (VITE_LENS_SIMPLE; docs/superpowers/specs/2027-01-01-lens-simplify-design.md): Now, Wish, Add. It holds every choice and the free drawings here,
// because the cards are rebuilt on each change. It keeps nothing itself: Add hands the answers to the page in the same shape as the old page (buildPatternData).

interface Props {
  /** What was added before, so Edit opens with it. */
  initial?: any;
  added: boolean;
  colors?: { color1?: string; color2?: string };
  onAdd: (data: Record<string, unknown>) => void;
  onPutDown: () => void;
}

const ALL_DRAWINGS: SimpleChoice[] = shapesFor('pattern').map((s) => ({ id: s.id, label: s.label, example: s.alt }));

/** The answers for one state (Now or Wish). */
function useSide(prefix: 'current' | 'potential', initial: any) {
  const [shapes, setShapes] = useState<string[]>(initial?.[`${prefix}PatternShapes`] ?? []);
  const [clarity, setClarity] = useState(() => sliderFrom(initial?.[`${prefix}Clarity`]));
  const [depth, setDepth] = useState(() => sliderFrom(initial?.[`${prefix}Depth`]));
  const [perspectives, setPerspectives] = useState<string[]>(initial?.[`${prefix}Perspectives`] ?? []);
  const [drawing, setDrawing] = useState<string | null>(initial?.[`${prefix}PatternDrawing`] ?? null);
  const shapeLabels = shapes.map((id) => shapeById(id)?.label ?? '');
  // The box follows the chosen drawings and perspective words until the person writes in it.
  const desc = useAutoDescription(ownDescription(initial, prefix), [...shapeLabels, ...perspectives]);
  // True once the box holds more than the choices themselves: typed, or a word added with Add.
  const ownWords = desc.edited || desc.value !== composeDescription([...shapeLabels, ...perspectives]);
  const state: PatternState = { shapes, clarity: sliderValue(clarity), depth: sliderValue(depth), perspectives, description: desc.value, drawing };
  return { prefix, shapes, setShapes, clarity, setClarity, depth, setDepth, perspectives, setPerspectives, drawing, setDrawing, shapeLabels, desc, ownWords, state };
}
type Side = ReturnType<typeof useSide>;
type Place = 'main' | 'all' | 'words';

export function SimplePatternLens({ initial, added, colors, onAdd, onPutDown }: Props) {
  // What the lens opened with. Removing the lens from the report empties `initial`, and the words only the old page asks for must still be there to add again.
  const [saved] = useState(initial);
  const now = useSide('current', initial);
  const wish = useSide('potential', initial);
  // Saved layers are held even with the tapestry switch off, so editing here does not drop them.
  const [layers, setLayers] = useState<string[]>(() => cleanLayers(initial?.tapestryLayers));
  // The soft limit of three in one list: the fourth waits for a yes.
  const [pending, setPending] = useState<{ value: string; list: string[]; setter: (v: string[]) => void; at: Place } | null>(null);

  const toggle = (value: string, list: string[], setter: (v: string[]) => void, at: Place) => {
    if (list.includes(value)) { setter(list.filter((x) => x !== value)); return; }
    if (needsFewerWarning(list.length) && warnFewerOnce('insight')) { setPending({ value, list, setter, at }); return; }
    setter([...list, value]);
  };
  const warning = (list: string[], at: Place) =>
    pending && pending.list === list && pending.at === at && (
      <FewerWarning onAdd={() => { pending.setter([...pending.list, pending.value]); setPending(null); }} onKeep={() => setPending(null)} />
    );

  const body = (side: Side, pad: React.ReactNode) => (
    <>
      <DrawingChoices legend="Choose a drawing that is close (optional)" idPrefix={`${side.prefix}PatternMain`} choices={PATTERN_MAIN} selected={side.shapes} onToggle={(id) => toggle(id, side.shapes, side.setShapes, 'main')} />
      {warning(side.shapes, 'main')}
      {/* The summary is the target that opens More: at least 44px. */}
      <div className="[&_summary]:flex [&_summary]:min-h-11 [&_summary]:items-center">
        <MoreDescriptions label="More">
          <DrawingChoices legend="All drawings" idPrefix={`${side.prefix}PatternAll`} choices={ALL_DRAWINGS} selected={side.shapes} onToggle={(id) => toggle(id, side.shapes, side.setShapes, 'all')} />
          {warning(side.shapes, 'all')}
          <SnappingSlider value={side.clarity} onValueChange={side.setClarity} label="Clarity" leftLabel="Foggy: a misted window" rightLabel="Crystal clear: clean glass" max={100} className="[&>div:last-child]:gap-4 [&>div:last-child>span:last-child]:text-right" />
          <SnappingSlider value={side.depth} onValueChange={side.setDepth} label="Depth" leftLabel="Surface: the first thing that comes to mind" rightLabel="Profound: turned over many times" max={100} className="[&>div:last-child]:gap-4 [&>div:last-child>span:last-child]:text-right" />
          <LensPreview kind="pattern" clarity={sliderValue(side.clarity)} depth={sliderValue(side.depth)} word={null} shapeId={side.shapes[0] ?? null} />
          <div className="space-y-2">
            <Label className="text-sm">Perspective (optional)</Label>
            <WordPicker category="perspective" idPrefix={`${side.prefix}SimplePerspectives`} showDescriptions selected={side.perspectives} onToggle={(t) => toggle(t, side.perspectives, side.setPerspectives, 'words')} onAddText={side.desc.add} />
            {warning(side.perspectives, 'words')}
          </div>
          <div className="space-y-2">
            <Label className="text-sm">Draw the shape of this pattern (optional)</Label>
            <p className="text-sm text-muted-foreground">A blank space for a shape of your own. If you add this lens, the picture is saved with it.</p>
            {pad}
          </div>
          {side.prefix === 'current' && lensTapestryOn() && <TapestryActivity layers={layers} onChange={setLayers} />}
          <div className="space-y-2">
            <Label htmlFor={`${side.prefix}SimpleDescription`} className="text-sm">In your own words</Label>
            <p className="text-sm text-muted-foreground">This box fills with what you choose until you write in it.</p>
            <Textarea id={`${side.prefix}SimpleDescription`} value={side.desc.value} onChange={(e) => side.desc.setValue(e.target.value)} className="min-h-20 resize-none text-sm" />
            {side.desc.edited && <button type="button" onClick={side.desc.reset} className="min-h-11 text-xs underline underline-offset-4 text-muted-foreground">Fill it from my choices again</button>}
          </div>
        </MoreDescriptions>
      </div>
    </>
  );

  // What was chosen, in words. The pattern words the old page asked for are listed too, since they stay in the report.
  const chosen = (side: Side): string[] => {
    const earlier = [...(saved?.[`${side.prefix}Patterns`] ?? []), saved?.[`${side.prefix}PatternOther`], saved?.[`${side.prefix}PerspectiveOther`]].filter(Boolean);
    const { clarity, depth, drawing, description } = side.state;
    const level = (v: number) => Math.max(0, Math.min(4, Math.round(v / 25)));
    return [
      side.shapeLabels.length ? `Drawings: ${side.shapeLabels.join(', ')}` : '',
      side.perspectives.length ? `Perspective: ${side.perspectives.join(', ')}` : '',
      earlier.length ? `Chosen earlier: ${earlier.join(', ')}` : '',
      clarity !== null ? `Clarity: ${CLARITY_WORDS[level(clarity)]}` : '',
      depth !== null ? `Depth: ${DEPTH_WORDS[level(depth)]}` : '',
      drawing ? 'A drawing of your own' : '',
      description && side.ownWords ? `In your own words: ${description}` : '',
      side.prefix === 'current' && layers.length ? `Tapestry: ${tapestryWords(layers)}` : '',
    ].filter(Boolean);
  };
  const summary = ([['Now', now], ['Wish', wish]] as const).map(([name, side]) => {
    const lines = chosen(side);
    return (
      <div key={name} className="space-y-1">
        <h3 className="text-sm font-medium">{name}</h3>
        {lines.length ? lines.map((l) => <p key={l} className="text-sm">{l}</p>) : <p className="text-sm">Nothing chosen</p>}
      </div>
    );
  });

  return (
    <ThreeCardLens
      name="Pattern"
      opening="Pick any that are close, or none. Imagining works."
      now={{ question: 'What shape does your thinking have?', body: body(now, <DrawingCanvas strokeColor={colors?.color1} initialDataUrl={now.drawing} onChange={now.setDrawing} placeholder="Spiraling, fragmented, web-like, layered — trace it." />) }}
      wish={{ question: 'What shape would you like it to have?', body: body(wish, <DrawingCanvas strokeColor={colors?.color2} initialDataUrl={wish.drawing} onChange={wish.setDrawing} placeholder="What shape would you rather your thinking take?" />) }}
      summary={summary}
      added={added}
      onAdd={() => onAdd(buildPatternData(now.state, wish.state, layers, saved))}
      onPutDown={onPutDown}
    />
  );
}
