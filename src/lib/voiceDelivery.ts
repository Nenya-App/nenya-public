// How a reply is read by an xAI voice: softly, with a pause between paragraphs. The tags are added by the server after it has checked the reply,
// so they are not part of what the buyer is charged for.
const TAG = /\[[a-z-]+\]|<\/?[a-z-]+>/gi;

export function directed(text: string): string {
  // Removed until none is left, so a tag cannot be put together from the pieces around another one.
  let plain = text;
  for (let before = ''; before !== plain; ) {
    before = plain;
    plain = plain.replace(TAG, '');
  }
  const paragraphs = plain.split(/\n\s*\n/).map((p) => p.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  return `<soft>${paragraphs.join(' [pause] ')}</soft>`;
}
