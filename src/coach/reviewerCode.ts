// An invited reviewer's code on this device (docs/coach-review-panel-scope.md). Only in a build with VITE_COACH_REVIEW=on (set together with the server's COACH_REVIEW=on).
// It is kept after the server says it is valid, until the reviewer removes it (Forget me and Emergency Exit erase it too), and it goes to the coach and the report
// function as a header, never in an address. The server answers only "valid" or "not valid".
import { useEffect, useState } from 'react';
import { REVIEWER_CODE_KEY } from '../lib/deviceMemory';

export const reviewOn = (): boolean => import.meta.env?.VITE_COACH_REVIEW === 'on';

const CHANGED = 'nenya:reviewer-code';
const changed = (): void => {
  try {
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    /* nothing listens */
  }
};

export function readReviewerCode(): string {
  if (!reviewOn()) return '';
  try {
    return localStorage.getItem(REVIEWER_CODE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveReviewerCode(code: string): void {
  const c = code.trim();
  if (!reviewOn() || !c) return;
  try {
    localStorage.setItem(REVIEWER_CODE_KEY, c);
  } catch {
    /* storage blocked: the code is not kept */
  }
  changed();
}

export function removeReviewerCode(): void {
  try {
    localStorage.removeItem(REVIEWER_CODE_KEY);
  } catch {
    /* nothing to remove */
  }
  changed();
}

/** The header that carries the code, or nothing (switch off, or no code kept). */
export const reviewerHeader = (): Record<string, string> => {
  const c = readReviewerCode();
  return c ? { 'x-nenya-reviewer': c } : {};
};

export type CheckResult = 'valid' | 'invalid' | 'limited' | 'error';

/** Asks the server whether a code is valid. Nothing else comes back. */
export async function checkReviewerCode(code: string): Promise<CheckResult> {
  try {
    const res = await fetch('/api/coach?reviewer', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-nenya-reviewer': code.trim() }, body: '{}', cache: 'no-store' });
    if (res.status === 429) return 'limited';
    if (!res.ok) return 'error';
    const j = (await res.json()) as { valid?: unknown };
    return j.valid === true ? 'valid' : j.valid === false ? 'invalid' : 'error';
  } catch {
    return 'error';
  }
}

/** Whether a code is kept on this device, kept up to date when it is saved or removed (here or in another tab). */
export function useReviewerCode(): boolean {
  const [has, setHas] = useState(() => !!readReviewerCode());
  useEffect(() => {
    const update = () => setHas(!!readReviewerCode());
    window.addEventListener(CHANGED, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(CHANGED, update);
      window.removeEventListener('storage', update);
    };
  }, []);
  return has;
}
