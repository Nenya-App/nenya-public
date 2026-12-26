// What the coach page is: today's conversation, or the writing helper that takes its place (one suggested sentence from the person's own words).
// Off by default: anything but "helper" means the conversation as it is. The server reads COACH_SHAPE and the page reads VITE_COACH_SHAPE; set both.
export type CoachShape = 'coach' | 'helper';

export function coachShape(env: Record<string, string | undefined> | undefined, key: 'COACH_SHAPE' | 'VITE_COACH_SHAPE' = 'COACH_SHAPE'): CoachShape {
  return String(env?.[key] ?? '').trim().toLowerCase() === 'helper' ? 'helper' : 'coach';
}
