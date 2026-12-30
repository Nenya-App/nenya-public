// How a buyer uses their voice code. Shown on the code page and printed in the PDF. The quoted names are the coach's own labels
// (src/coach/ReadAloud.tsx); tests/voice-sales.test.mts checks that they still match.
export const USE_STEPS = [
  'Open the coach at nenya.biz/coach, or go back to the tab with your conversation.',
  'Under “Read replies aloud”, choose “AI voice (paid)”.',
  'Paste your code into the “Voice code” box and press “Use code”.',
  'New replies are read as they arrive. To hear one again, press “Read this aloud” under it.',
];

export const USE_NOTES = [
  // With the two tiers on it also names a new conversation, which drops the code too.
  import.meta.env?.VITE_VOICE_TIERS === 'on'
    ? 'The page does not keep your code. Paste it again after you start a new conversation, or open or reload the coach.'
    : 'The page does not keep your code. Paste it again each time you open or reload the coach.',
  'The AI voice does not work in the sealed chat.',
];

/** A saved PDF keeps the words it was made with. With the two tiers (VITE_VOICE_TIERS=on) there are voices to pick from. */
export const VOICE_CHOICE = import.meta.env?.VITE_VOICE_TIERS === 'on'
  ? 'In the coach, choose “AI voice (paid)”, then pick a voice under “Voice for the AI reading”. Each one has a sample to play first. A Basic code (NVA-) can use the Basic voices; a Premium code (NVP-) can use the Premium and Basic voices. You can change the voice during a conversation.'
  : 'There is no choice of AI voice yet. If more voices are added, you will find them in the coach, under “AI voice”.';
