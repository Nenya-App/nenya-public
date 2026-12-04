// "Stay the Night" is a second tagline on the Name page (owner, 2026-12-02). The main one does not change.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const read = (f: string) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const page = read('src/app/components/about/NamePhilosophy.tsx');
ok('the Name page gives "Stay the Night" and says it is not the main line', /Stay the Night/.test(page) && /main one is still/.test(page));
ok('it is grounded in Rivendell, with the book and chapter', /Last Homely House/.test(page) && /cure for weariness, fear, and sadness/.test(page) && /Book 2, chapter 1/.test(page));
ok('rest is a welcome, not a reward, and no benefit of the site is claimed', /welcome, not a reward/.test(page) && /not a promise about what this site can do/.test(page));
ok('the main tagline is unchanged', /Take a Moment to Breathe/.test(read('index.html')) && /Take a Moment to Breathe/.test(read('src/app/components/pages/WelcomePage.tsx')) && !/Stay the Night/.test(read('index.html')));
ok('it gives both senses of "stay": remain through the night, and hold it back', /remain through it/.test(page) && /hold it back/.test(page) && /stays a blow/.test(page));
ok('its signifiers are a light in the dark: a candle and the gem, drawn with a text alternative', /light in the dark/.test(page) && /role="img"/.test(page) && /aria-label="A lit candle in a window, beside an eight-sided gem"/.test(page));
ok('it names the lit candle in the window openly', /a lit candle in the window/.test(page) && /left burning for someone still out in the dark/.test(page));
