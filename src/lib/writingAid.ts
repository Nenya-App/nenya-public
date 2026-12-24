// The writing aid beside the coach is off unless the build says otherwise (VITE_WRITING_AID): 'a' is the guided sentence builder, which uses no model and sends
// nothing; 'b' is one drafted sentence from the model. The two never show together, and anything else means off.
export type WritingAidMode = 'off' | 'a' | 'b';

export function writingAidMode(env: Record<string, string | undefined> | undefined): WritingAidMode {
  const v = String(env?.VITE_WRITING_AID ?? '').trim().toLowerCase();
  return v === 'a' || v === 'b' ? v : 'off';
}
