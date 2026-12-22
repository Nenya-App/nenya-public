// Builds the calendar file offered on /reminders (RFC 5545). Everything happens on the device: nothing is sent or saved.
// Times carry no time zone ("floating"), so 11:11 means 11:11 wherever the person's calendar is.

export const ALL_DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const;

export type ReminderPlan = {
  times: string[];
  days: string[];
  message: string;
  /** The person's own date today; the first event is on or after it. */
  today: { year: number; month: number; day: number };
  now: Date;
};

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const pad = (n: number) => String(n).padStart(2, '0');

export const validTimes = (times: string[]): string[] => [...new Set(times.filter((t) => TIME.test(t)))].sort();

/** Every `hours` hours from `from` up to and including `to`, on the same day. */
export function intervalTimes(from: string, to: string, hours: number): string[] {
  const a = TIME.exec(from), b = TIME.exec(to);
  if (!a || !b || !Number.isInteger(hours) || hours < 1) return [];
  const end = Number(b[1]) * 60 + Number(b[2]);
  const out: string[] = [];
  for (let m = Number(a[1]) * 60 + Number(a[2]); m <= end; m += hours * 60) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  return out;
}

const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');

/** Lines may be at most 75 bytes; longer ones continue on a line that starts with a space. */
function fold(line: string): string {
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = '', bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (bytes + n > (parts.length ? 74 : 75)) { parts.push(cur); cur = ''; bytes = 0; }
    cur += ch;
    bytes += n;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}

export function buildCalendar({ times, days, message, today, now }: ReminderPlan): string {
  const at = validTimes(times);
  const on = ALL_DAYS.filter((d) => days.includes(d));
  if (!at.length || !on.length) throw new Error('A reminder needs at least one time and one day.');

  const first = new Date(Date.UTC(today.year, today.month - 1, today.day));
  while (!on.includes(ALL_DAYS[(first.getUTCDay() + 6) % 7])) first.setUTCDate(first.getUTCDate() + 1);
  const date = `${first.getUTCFullYear()}${pad(first.getUTCMonth() + 1)}${pad(first.getUTCDate())}`;
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const rule = on.length === ALL_DAYS.length ? 'FREQ=DAILY' : `FREQ=WEEKLY;BYDAY=${on.join(',')}`;
  const title = escapeText(message.trim() || 'Pause');

  const events = at.flatMap((t) => {
    const hhmm = t.replace(':', '');
    return [
      'BEGIN:VEVENT',
      `UID:reminder-${hhmm}-${on.join('').toLowerCase()}@nenya.biz`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${date}T${hhmm}00`,
      'DURATION:PT1M',
      `RRULE:${rule}`,
      `SUMMARY:${title}`,
      'DESCRIPTION:https://nenya.biz',
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${title}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    ];
  });

  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nenya//Reminders//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
