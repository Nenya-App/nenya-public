// The entry for /read-page.js, the "Read this page" controls on the static Why Nenya page. Built only with VITE_PAGE_VOICE=on (scripts/apply-page-voice.mts).
import { mountPageReader } from './pageReader.ts';

const main = document.querySelector('main');
if (main) mountPageReader(main);
