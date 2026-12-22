// The calendar file made on /reminders (src/lib/reminderCalendar.ts): it is built on the device and must import cleanly.
import { ok } from './helpers.mts';
import { buildCalendar, intervalTimes, ALL_DAYS } from '../src/lib/reminderCalendar.ts';

const now = new Date(Date.UTC(2027, 0, 4, 12, 0, 0));
const base = { times: ['11:11', '23:11'], days: [...ALL_DAYS], message: 'Make a wish', today: { year: 2027, month: 1, day: 5 }, now };
const ics = buildCalendar(base);
const lines = ics.split('\r\n');
const count = (l: string) => lines.filter((x) => x === l).length;

ok('the file is a calendar with CRLF line ends', ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n') && ics.endsWith('END:VCALENDAR\r\n') && !/[^\r]\n/.test(ics));
ok('one repeating event for each time', count('BEGIN:VEVENT') === 2 && count('RRULE:FREQ=DAILY') === 2);
ok('times are local to wherever the person is (no Z, no time zone)', lines.includes('DTSTART:20270105T111100') && lines.includes('DTSTART:20270105T231100') && !ics.includes('TZID'));
ok('each event has an alert at its start', count('BEGIN:VALARM') === 2 && count('TRIGGER:PT0M') === 2 && count('ACTION:DISPLAY') === 2);
ok('each event has a stamp and its own id', count('DTSTAMP:20270104T120000Z') === 2 && new Set(lines.filter((l) => l.startsWith('UID:'))).size === 2);
ok('making the same file again gives the same ids, so a calendar can update and not double', buildCalendar(base) === ics);
ok('a reminder does not mark the person busy', count('TRANSP:TRANSPARENT') === 2);

const some = buildCalendar({ ...base, times: ['09:00'], days: ['FR', 'MO'], today: { year: 2027, month: 1, day: 6 } });
ok('chosen days are written in week order', some.includes('\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,FR\r\n'));
ok('the first event falls on a chosen day, not before today', some.includes('\r\nDTSTART:20270108T090000\r\n'));

const odd = buildCalendar({ ...base, times: ['09:00'], message: 'Wish; now, or \\ later\nBEGIN:VEVENT' });
ok('the message cannot break the file', odd.includes('SUMMARY:Wish\\; now\\, or \\\\ later\\nBEGIN:VEVENT\r\n') && odd.split('\r\n').filter((l) => l === 'BEGIN:VEVENT').length === 1);
const long = buildCalendar({ ...base, times: ['09:00'], message: '✨'.repeat(120) });
ok('long lines are folded at 75 bytes without splitting a character', long.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75) && long.replace(/\r\n /g, '').includes('SUMMARY:' + '✨'.repeat(120)));
ok('an empty message still gives a title', buildCalendar({ ...base, message: '   ' }).includes('SUMMARY:Pause'));
ok('repeated and badly written times are dropped', buildCalendar({ ...base, times: ['11:11', '11:11', '24:00', 'noon', ''] }).split('BEGIN:VEVENT').length === 2);
let threw = 0;
for (const bad of [{ times: [] as string[] }, { days: [] as string[] }]) { try { buildCalendar({ ...base, ...bad }); } catch { threw++; } }
ok('no time or no day is refused', threw === 2);

ok('an interval gives every time from start to end', intervalTimes('09:00', '15:00', 2).join() === '09:00,11:00,13:00,15:00');
ok('an interval stops at the end time', intervalTimes('09:30', '12:00', 2).join() === '09:30,11:30');
ok('an end before the start, or a step under an hour, gives nothing', intervalTimes('21:00', '09:00', 2).length === 0 && intervalTimes('09:00', '21:00', 0).length === 0);
