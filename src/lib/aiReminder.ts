// A reminder, shown again each hour the chat stays open, that the coach is an AI and not a person.
// Pure and on the device: it only reads the clock; nothing is sent or stored.

/** One hour: the shortest interval any published rule uses, so a single setting serves every visitor. */
export const AI_REMINDER_INTERVAL_MS = 60 * 60 * 1000;

export const AI_REMINDER = 'Reminder: you are talking with an AI, not a person.';

/** How many reminders are due after the conversation has been open this long (0 until the first full interval). */
export function reminderCount(openMs: number): number {
  if (!Number.isFinite(openMs) || openMs < 0) return 0;
  return Math.floor(openMs / AI_REMINDER_INTERVAL_MS);
}
