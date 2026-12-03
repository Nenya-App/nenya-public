// docs/works-cited.md is made from the site's source and must be regenerated when a citation changes.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
import { buildWorksCited } from '../scripts/build-works-cited.mts';

const committed = readFileSync(new URL('../docs/works-cited.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
ok('docs/works-cited.md is up to date (run: node scripts/build-works-cited.mts)', committed === buildWorksCited());
