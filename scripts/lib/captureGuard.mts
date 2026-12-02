// A capture is a file of whole model requests, one JSON line for each call, written by scripts/bakeoff-workers-ai.mts --capture and sent on to an
// outside provider by scripts/replay-cost.mts. A bake-off run with --private puts the private text into those requests, so every line records it,
// and the replay accepts a file only when every line says that none went in. Anything else is refused, including a line that does not say (captures
// made before this was recorded). There is deliberately no switch to override a refusal. Each line carries its own marker because the bake-off adds
// to a file that already exists, so one file can hold several runs.

export type CapturedCall = { messages: unknown; max_tokens: unknown; usage: unknown };
export type CaptureRow = { privateText: false; messages: unknown[]; max_tokens?: number; usage?: unknown };

/** One captured call as a line. `privateKeys` names the private text the coach was served in this run; empty means none. */
export function captureLine(call: CapturedCall, privateKeys: string[]): string {
  return JSON.stringify({ ...call, privateText: privateKeys.length ? privateKeys : false }) + '\n';
}

export type CaptureReading = { ok: true; rows: CaptureRow[] } | { ok: false; reason: string };

/** The calls in a capture, only if all of them may be sent on. The reason for a refusal gives a line number and never repeats the file's text. */
export function readCapture(text: string): CaptureReading {
  const refuse = (why: string): CaptureReading => ({ ok: false, reason: `${why} Nothing was sent. Make a new capture without --private, in a new file.` });
  const rows: CaptureRow[] = [];
  for (const [i, line] of text.split('\n').entries()) {
    if (!line.trim()) continue;
    let row: any;
    try {
      row = JSON.parse(line);
    } catch {
      row = null; // the parser's own message quotes the line, so it is dropped
    }
    if (!row || !Array.isArray(row.messages)) return refuse(`line ${i + 1} is not a captured call.`);
    const mark: unknown = row.privateText;
    if (mark === true || (Array.isArray(mark) && mark.length)) return refuse(`line ${i + 1} was made with private text, which is never replayed to an outside provider.`);
    if (mark !== false) return refuse(`line ${i + 1} does not say whether private text went into it (a capture made before this was recorded, or not made by the bake-off).`);
    rows.push(row as CaptureRow);
  }
  return rows.length ? { ok: true, rows } : refuse('the capture has no calls.');
}
