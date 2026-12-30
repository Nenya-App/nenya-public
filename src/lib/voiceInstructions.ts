// How a buyer uses their voice code. Shown on the code page and printed in the PDF. The quoted names are the coach's own labels
// (src/coach/ReadAloud.tsx); tests/voice-sales.test.mts checks that they still match.
export const USE_STEPS = [
  'Open the coach at nenya.biz/coach, or go back to the tab with your conversation.',
  'Under “Read replies aloud”, choose “AI voice (paid)”.',
  'Paste your code into the “Voice code” box and press “Use code”.',
  'New replies are read as they arrive. To hear one again, press “Read this aloud” under it.',
];

export const USE_NOTES = [
  'The page does not keep your code. Paste it again each time you open or reload the coach.',
  'The AI voice does not work in the sealed chat.',
];

/** Update this when there are voices to pick from. A saved PDF keeps the words it was made with. */
export const VOICE_CHOICE = 'There is no choice of AI voice yet. If more voices are added, you will find them in the coach, under “AI voice”.';
