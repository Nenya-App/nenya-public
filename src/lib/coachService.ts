// Which service runs the coach's model, as the PAGES say it (the server's own setting is COACH_PROVIDER, src/lib/coachProvider.ts). Build-time, like the other
// switches: VITE_COACH_PROVIDER=workers-ai on the same site and build as COACH_PROVIDER=workers-ai. Venice unless set. Only the wording that names the service
// and what it does with the words changes; the Terms and the site's pre-written answers follow the same switch (docs/drafts/terms-workers-ai-draft.md).

export const onWorkersAi = (): boolean => import.meta.env?.VITE_COACH_PROVIDER === 'workers-ai';

/** The provider picker is on in this build (VITE_COACH_PICKER=on, with the server's COACH_PICKER=on): the visitor chooses the service, and the pages name both. */
export const onPicker = (): boolean => import.meta.env?.VITE_COACH_PICKER === 'on';

export type ServiceId = 'venice' | 'workers-ai' | 'greenpt';

/** GreenPT is offered as a third service in this build (VITE_COACH_GREENPT=on, with the picker). */
export const onGreenpt = (): boolean => onPicker() && import.meta.env?.VITE_COACH_GREENPT === 'on';

export interface ServiceInfo {
  name: string;
  /** "…to <service>, which writes the replies" */
  runs: string;
  termsUrl: string;
  privacyUrl: string;
}

export const SERVICES: Record<ServiceId, ServiceInfo> = {
  venice: {
    name: 'Venice AI',
    runs: 'Venice AI, which writes the replies',
    termsUrl: 'https://venice.ai/legal/tos',
    privacyUrl: 'https://venice.ai/legal/privacy-policy',
  },
  'workers-ai': {
    name: 'Cloudflare',
    runs: 'Cloudflare’s Workers AI service, which runs the model that writes the replies',
    termsUrl: 'https://www.cloudflare.com/service-specific-terms-developer-platform/',
    privacyUrl: 'https://www.cloudflare.com/privacypolicy/',
  },
  greenpt: {
    name: 'GreenPT',
    runs: 'GreenPT, which runs the model that writes the replies',
    termsUrl: 'https://greenpt.com/terms-of-service',
    privacyUrl: 'https://greenpt.com/privacy-policy',
  },
};

/**
 * What a page that is not inside a conversation says. With the picker off it is the site's one service. With it on there is no one service, so the pages
 * say so: the links are Venice's, because a page has room for one, and the Terms (Section 15) give both.
 */
export const COACH_SERVICE: ServiceInfo = onPicker()
  ? {
      name: onGreenpt() ? 'Venice AI, Cloudflare’s Workers AI or GreenPT, whichever you choose' : 'Venice AI or Cloudflare’s Workers AI, whichever you choose',
      runs: onGreenpt() ? 'the service you choose at the start, Venice AI, Cloudflare’s Workers AI or GreenPT, which writes the replies' : 'the service you choose at the start, Venice AI or Cloudflare’s Workers AI, which writes the replies',
      termsUrl: SERVICES.venice.termsUrl,
      privacyUrl: SERVICES.venice.privacyUrl,
    }
  : onWorkersAi()
    ? SERVICES['workers-ai']
    : SERVICES.venice;

// The service the visitor chose for the conversation on screen (picker builds only). Set once, before the conversation's pages mount, and cleared when a
// new conversation begins; it is not React state because it never changes while a conversation is open.
let chosen: ServiceId | null = null;
export const setChosenService = (p: ServiceId | null): void => { chosen = p; };
export const chosenService = (): ServiceId | null => (onPicker() ? chosen : null);
/** The service a conversation page should name: the visitor's choice in a picker build, otherwise the site's one service. */
export const currentService = (): ServiceInfo => (chosen && onPicker() ? SERVICES[chosen] : COACH_SERVICE);

/** Which service a description is of, or undefined when it names no single one (the picker before a choice). */
export const serviceIdOf = (service: ServiceInfo): ServiceId | undefined => (Object.keys(SERVICES) as ServiceId[]).find((id) => SERVICES[id] === service);

/** Why the coach is US-only, in a clause that follows "…people located in the United States" style sentences. */
export const REGION_REASON = onPicker()
  ? 'For now the coach is open only in the United States. Venice AI says its service is intended for people located there, and our own terms promise to respect theirs. We keep the same limit on both services while we work out what offering the coach elsewhere would require.'
  : onWorkersAi()
  ? 'For now the coach is open only in the United States, while we work out what offering it elsewhere would require.'
  : 'Venice AI, which runs the model, says its service is intended for people located in the United States. Our own terms promise to respect theirs, so until we have a way to offer the coach elsewhere, it is closed outside the US.';
