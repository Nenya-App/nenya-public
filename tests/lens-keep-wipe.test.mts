// Putting a lens down keeps what was chosen in it; only "Wipe clean" (one lens) or "Reset all" drops it; and the "fewer can be more helpful" warning shows once per lens (owner, 2026-12-21).
import { readFileSync } from 'node:fs';
import { addLens, emptyLensState, forgetFewerWarning, lensStatus, needsFewerWarning, openLens, warnFewerOnce, wipeAllLenses, wipeLens } from '../src/lib/lensState.ts';
import { ok } from './helpers.mts';

// wiping
let s = openLens(addLens(addLens(emptyLensState(), 'nature', { a: 1 }), 'sight', { b: 2 }), 'story');
ok('wiping an added lens takes it out of the report and forgets it was opened', lensStatus(wipeLens(s, 'nature'), 'nature') === 'not-opened' && wipeLens(s, 'nature').added.map((a) => a.gateway).join() === 'sight');
ok('wiping a lens that was only examined makes it not opened', lensStatus(wipeLens(s, 'story'), 'story') === 'not-opened' && wipeLens(s, 'story').examined.length === 0);
ok('wiping one lens leaves the others as they were', lensStatus(wipeLens(s, 'nature'), 'sight') === 'included' && lensStatus(wipeLens(s, 'nature'), 'story') === 'examined');
ok('wiping a lens that was never opened changes nothing', wipeLens(s, 'sound') === s);
const all = wipeAllLenses();
ok('reset all leaves every lens not opened and nothing added', all.added.length === 0 && all.examined.length === 0 && (['sight', 'nature', 'story'] as const).every((l) => lensStatus(all, l) === 'not-opened'));

// once per lens
forgetFewerWarning();
ok('the warning is due the first time a lens needs it', needsFewerWarning(3) && warnFewerOnce('nature') === true);
ok('and not again in that lens, on any later card', warnFewerOnce('nature') === false && warnFewerOnce('nature') === false);
ok('another lens has its own first time', warnFewerOnce('story') === true && warnFewerOnce('sound') === true);
forgetFewerWarning('nature');
ok('wiping a lens lets its warning show again, and only that lens', warnFewerOnce('nature') === true && warnFewerOnce('story') === false);
forgetFewerWarning();
ok('resetting all lets every warning show again', warnFewerOnce('story') === true && warnFewerOnce('sound') === true);

// wiring (source checks, as the other tray tests do)
const read = (f: string) => readFileSync(f, 'utf8');
const app = read('src/app/App.tsx'), tray = read('src/app/components/pages/LensTrayPage.tsx'), keeper = read('src/app/components/LensKeeper.tsx');
ok('every lens page in the tray is kept mounted when put down, behind LensKeeper, and a wiped lens gets a new key', ['sight', 'sound', 'touch', 'essence', 'movement', 'insight', 'nature', 'story'].every((l) => new RegExp(`showLens\\('${l}'\\)[\\s\\S]{0,200}<LensKeeper key=\\{\`${l}-\\$\\{lensEpoch\\['${l}'\\] \\?\\? 0\\}\`\\} lens="${l}" active=\\{currentScreen === '${l}'\\}>`).test(app)));
ok('outside the tray nothing is kept: the page is drawn only when it is the screen', /showLens = \(lens: LensId\) => currentScreen === lens \|\| \(lensTrayOn\(\) && keptLenses\.includes\(lens\)\)/.test(app));
ok('a hidden lens is not drawn, cannot be reached and is not read', /hidden=\{!active\}/.test(keeper) && /inert: ''/.test(keeper) && /'aria-hidden': 'true'/.test(keeper));
ok('putting a lens down does not clear it: App wipes only in the wipe handlers', (app.match(/forgetFewerWarning\(/g) ?? []).length === 3 && /const handleWipeLens/.test(app) && /const handleWipeAllLenses/.test(app) && !/handleOpenLens[\s\S]{0,300}setLensEpoch/.test(app));
ok('the tray offers Wipe clean on a lens that was opened, and Reset all, each after a plain question', /Wipe clean/.test(tray) && /Yes, wipe it clean/.test(tray) && /Keep it/.test(tray) && /Reset all \{L\('gateways'\)\}/.test(tray) && !/\{L\('lens'\)\}s/.test(tray) && /Yes, reset them all/.test(tray) && /body map is not changed/.test(tray));
ok('the tray announces a wipe', /role="status" aria-live="polite"[^>]*>\{wipedNote\}/.test(tray));
ok('opening a saved draft starts every page fresh', /Opening a saved draft replaces everything[\s\S]{0,300}setLensEpoch/.test(app));
ok('Sound stops a melody when put down, and Sight hands its palettes back', /LENS_HIDDEN_EVENT/.test(read('src/app/components/pages/SoundGatewayPage.tsx')) && /LENS_SHOWN_EVENT/.test(read('src/app/components/pages/SightGatewayPage.tsx')));
ok('the warning is once per lens at every place the soft limit is checked', ['src/app/components/WordCardLens.tsx', 'src/app/components/EssenceFlavour.tsx', ...['Sight', 'Sound', 'Essence', 'Movement', 'Insight'].map((p) => `src/app/components/pages/${p}GatewayPage.tsx`)].every((f) => /needsFewerWarning\([^)]*\)\s*&&\s*warnFewerOnce\(/.test(read(f))));
