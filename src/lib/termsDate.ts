// The Terms date as a server function knows it: from the site's own settings, because the page's build switches do not exist there.
import { termsDateFor } from './legalDocument.ts';

export const serverTermsDate = (env: Record<string, string | undefined>): string =>
  termsDateFor({ picker: env.COACH_PICKER === 'on', workersAi: env.COACH_PROVIDER === 'workers-ai', cells: env.CELL_ENABLED === 'true', greenpt: env.VITE_COACH_GREENPT === 'on', healthConsent: env.VITE_HEALTH_CONSENT === 'on', ageCheck: env.VITE_AGE_CHECK === 'on', voiceSales: env.VITE_VOICE_SALES === 'on', voiceTiers: env.VITE_VOICE_TIERS === 'on', rephrase: env.VITE_REPHRASE === 'on', select: env.VITE_COACH_SELECT === 'shadow', harmCheck: env.VITE_COACH_HARM_CHECK === 'on', writingAid: env.VITE_WRITING_AID === 'b', stretchCards: env.VITE_COACH_STRETCH_CARDS === 'on' });
