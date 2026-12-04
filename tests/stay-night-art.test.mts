// The "Stay the Night" drawing on the Name page: a candle in a window that goes out and returns taller. It must stay still on request.
import { existsSync, readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const at = (f: string) => new URL('../' + f, import.meta.url);
const file = 'src/app/components/StayTheNightArt.tsx';
const art = existsSync(at(file)) ? readFileSync(at(file), 'utf8') : '';
ok('the Name page shows the drawing', /<StayTheNightArt \/>/.test(readFileSync(at('src/app/components/about/NamePhilosophy.tsx'), 'utf8')));
ok('the drawing has a text description', /role="img"/.test(art) && /aria-label="[^"]*candle[^"]*eight-pointed star/i.test(art));
ok('it only moves when reduced motion is not asked for', /prefers-reduced-motion: ?no-preference/.test(art));
ok('there is a pause control, since the loop runs longer than five seconds', /animation-play-state: ?paused/.test(art) && /Pause animation/.test(art) && /Play animation/.test(art));
ok('the control is a button at least 44px high and is hidden when nothing moves', /<button[\s\S]*?min-h-11[\s\S]*?motion-reduce:hidden/.test(art));
ok('no gem in this drawing', !/gem/i.test(art));
