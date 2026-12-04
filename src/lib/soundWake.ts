// Phone browsers can hand back a paused ('suspended') or, on iPhone, 'interrupted' audio context. Every player asks it to run.
// The iPhone's silent switch still mutes the sound, and the page cannot tell, so the play buttons say what to check.

export const NO_SOUND_HINT = 'No sound? Check your phone’s silent switch and volume.';

export function wake(ctx: AudioContext): void {
  if ((ctx.state as string) === 'running') return;
  try {
    ctx.resume()?.catch(() => {});
  } catch {
    // Nothing to do: sound is optional here.
  }
}
