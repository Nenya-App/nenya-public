// The one sentence added wherever the site says Nenya is free, in a build that sells the AI voice (VITE_VOICE_SALES=on in pages,
// VOICE_SALES in the functions, which give the pre-written answers). With sales off it is empty. Matches the Terms, Section 3.
// With the two voice tiers (VITE_VOICE_TIERS in pages, VOICE_TIERS in the functions) there is more than one price, so it says "from".
export const paidVoiceNote = (tiers: boolean): string => `One extra is paid: an AI voice that reads the coach’s replies aloud, ${tiers ? 'from ' : ''}$5 for 100,000 characters, for adults in the United States.`;
export const PAID_VOICE_NOTE = paidVoiceNote(false);

export const voiceIsSold = (build: string | undefined, server: string | undefined): boolean => build === 'on' || server === 'test' || server === 'live';

const TIERS = import.meta.env?.VITE_VOICE_TIERS === 'on' || (typeof process !== 'undefined' && process.env?.VOICE_TIERS === 'on');

/** Empty, or the sentence with a space before it, ready to follow a paragraph. */
export const VOICE_NOTE = voiceIsSold(import.meta.env?.VITE_VOICE_SALES, typeof process === 'undefined' ? undefined : process.env?.VOICE_SALES) ? ` ${paidVoiceNote(TIERS)}` : '';
