import { useState } from 'react';
import { EmergencyExitDock } from '../app/components/EmergencyExit';
import { MinimalFooter } from '../app/components/MinimalFooter';
import { Button } from '../app/components/ui/button';
import { ALL_DAYS, buildCalendar, intervalTimes, validTimes } from '../lib/reminderCalendar';

// What is chosen here is held in this page's memory only. The file is made on the device; nothing is sent or saved.

const DAY_NAMES: Record<string, string> = { MO: 'Monday', TU: 'Tuesday', WE: 'Wednesday', TH: 'Thursday', FR: 'Friday', SA: 'Saturday', SU: 'Sunday' };
const fieldClass = 'min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground';
const choiceClass = 'flex min-h-11 items-center gap-2 text-base';

function save(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nenya-reminders.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function Maker() {
  const [mode, setMode] = useState<'times' | 'interval'>('times');
  const [times, setTimes] = useState(['11:11', '23:11']);
  const [hours, setHours] = useState(2);
  const [from, setFrom] = useState('09:00');
  const [to, setTo] = useState('21:00');
  const [days, setDays] = useState<string[]>([...ALL_DAYS]);
  const [message, setMessage] = useState('Make a wish');
  const [made, setMade] = useState(false);

  const chosen = mode === 'times' ? validTimes(times) : intervalTimes(from, to, hours);
  const problem = !chosen.length
    ? (mode === 'times' ? 'Add at least one time.' : 'Choose an end time after the start time.')
    : !days.length ? 'Choose at least one day.' : '';

  const download = () => {
    const now = new Date();
    save(buildCalendar({ times: chosen, days, message, now, today: { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() } }));
    setMade(true);
  };

  return (
    <form className="space-y-6" autoComplete="off" onChange={() => setMade(false)} onSubmit={(e) => { e.preventDefault(); if (!problem) download(); }}>
      <fieldset className="space-y-2">
        <legend className="text-xl">When</legend>
        <label className={choiceClass}><input type="radio" name="mode" checked={mode === 'times'} onChange={() => setMode('times')} />At times I choose</label>
        <label className={choiceClass}><input type="radio" name="mode" checked={mode === 'interval'} onChange={() => setMode('interval')} />Every few hours</label>
        {mode === 'times' ? (
          <div className="space-y-2">
            {times.map((t, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-base">Time {i + 1}
                  <input type="time" className={fieldClass} value={t} onChange={(e) => setTimes(times.map((x, j) => (j === i ? e.target.value : x)))} />
                </label>
                {times.length > 1 && <Button type="button" variant="outline" onClick={() => { setTimes(times.filter((_, j) => j !== i)); setMade(false); }}>Remove time {i + 1}</Button>}
              </div>
            ))}
            {times.length < 12 && <Button type="button" variant="outline" onClick={() => { setTimes([...times, '']); setMade(false); }}>Add a time</Button>}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-base">
            <label className="flex items-center gap-2">Every
              <select className={fieldClass} value={hours} onChange={(e) => setHours(Number(e.target.value))}>
                {[1, 2, 3, 4, 6].map((h) => <option key={h} value={h}>{h === 1 ? '1 hour' : `${h} hours`}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">from <input type="time" className={fieldClass} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
            <label className="flex items-center gap-2">to <input type="time" className={fieldClass} value={to} onChange={(e) => setTo(e.target.value)} /></label>
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-xl">Days</legend>
        <div className="flex flex-wrap gap-x-5">
          {ALL_DAYS.map((d) => (
            <label key={d} className={choiceClass}>
              <input type="checkbox" checked={days.includes(d)} onChange={(e) => setDays(e.target.checked ? [...days, d] : days.filter((x) => x !== d))} />{DAY_NAMES[d]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1">
        <label htmlFor="reminder-message" className="block text-xl">Message</label>
        <input id="reminder-message" type="text" maxLength={80} className={`${fieldClass} w-full`} value={message} onChange={(e) => setMessage(e.target.value)} />
        <p className="text-base">Anyone who can see your calendar can see this message.</p>
      </div>

      <div className="space-y-2">
        <Button type="submit" disabled={!!problem}>Download calendar file</Button>
        <p role="status" className="text-base">
          {problem || (made
            ? 'The file is made. Open it to add it to your calendar, then check that the alert is on.'
            : `${chosen.length === 1 ? '1 reminder' : `${chosen.length} reminders`} a day, on the days chosen.`)}
        </p>
      </div>
    </form>
  );
}

export default function RemindersPage() {
  // A build switch: the page says nothing is here until it has been tried (docs/reminders.md).
  const on = import.meta.env.VITE_REMINDERS === 'on';
  return (
    <>
      <EmergencyExitDock show />
      <main className="mx-auto max-w-2xl space-y-8 px-4 py-16 text-foreground">
        {on ? (
          <>
            <header className="space-y-3">
              <h1 className="text-3xl">Reminders</h1>
              <p className="text-base">Make a calendar file, and your own calendar does the reminding.</p>
              <p className="text-base">The file is made on your device. Nenya is not sent your choices and does not save them. Your calendar service may copy the events to your other devices, as it does with any event.</p>
            </header>
            <Maker />
            <section className="space-y-2">
              <h2 className="text-2xl">Adding and removing</h2>
              <p className="text-base">Add the file to a calendar of its own if your app lets you. Then you can remove all the reminders at once.</p>
              <p className="text-base">To stop a reminder, delete the repeating event and choose all events.</p>
              <p className="text-base">Forget me and Emergency Exit cannot remove the downloaded file or the events in your calendar. Delete those yourself.</p>
              <p className="text-base">Some calendar apps leave out alerts from a file. After adding it, open one reminder and check.</p>
              <p className="text-base">Times follow the clock where you are.</p>
            </section>
          </>
        ) : (
          <header className="space-y-3">
            <h1 className="text-3xl">Reminders</h1>
            <p className="text-base">This page is not open yet.</p>
          </header>
        )}
        <p className="text-base"><a href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">Back to Nenya</a></p>
      </main>
      <MinimalFooter />
    </>
  );
}
