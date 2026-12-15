// The separate consent for health information (docs/coach-health-consent-design.md). Switched by VITE_HEALTH_CONSENT=on, read by the page and the functions, so the two can never disagree.
// What the visitor agreed to is held in the open page only: nothing is saved on the device and the site keeps no record. The server refuses a request without it, before the message is looked at.

/** The date of the wording agreed to. Change it when the wording changes. */
export const HEALTH_CONSENT_VERSION = '2026-12-17';

export const healthConsentOn = (value: string | undefined = import.meta.env?.VITE_HEALTH_CONSENT): boolean => value === 'on';

export interface HealthConsentGiven {
  version: string;
  /** The service the visitor was told their words go to. */
  service: string;
}

let given: HealthConsentGiven | null = null;
export const giveConsent = (service: string): void => { given = { version: HEALTH_CONSENT_VERSION, service }; };
/** What a request to the coach function carries: the consent, when one was given. */
export const consentField = (): { consent?: HealthConsentGiven } => (given ? { consent: given } : {});

export function consentOk(body: unknown, service: string): boolean {
  const c = (body as { consent?: Partial<HealthConsentGiven> } | null)?.consent;
  return c?.version === HEALTH_CONSENT_VERSION && c.service === service;
}
