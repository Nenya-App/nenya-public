// The VITE_LENS_SIMPLE switch for the simpler lenses (src/lib/lensState.ts, lensSimpleOn): off by default, and it does nothing without the tray. Keeps nothing.
import { lensSimpleOn } from '../src/lib/lensState.ts';
import { ok } from './helpers.mts';

ok('simple lenses are off by default', !lensSimpleOn({}));
ok('they need the tray as well as the switch', !lensSimpleOn({ VITE_LENS_SIMPLE: 'on' }) && lensSimpleOn({ VITE_LENS_SIMPLE: 'on', VITE_LENS_TRAY: 'on' }));
