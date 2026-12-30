// The buyer's copy of their voice code: a one-page Nenya PDF, made on the device. Nothing is sent anywhere.
import { COLORS, loadFonts, loadLogo, registerFonts, drawTracked } from './pdfCommon';
import { PACK_CHARS } from './voicePack';
import { USE_STEPS, USE_NOTES, VOICE_CHOICE } from './voiceInstructions';

export async function buildVoiceCodePdf(code: string) {
  const { jsPDF } = await import('jspdf');
  const [fonts, logo] = await Promise.all([loadFonts(), loadLogo()]);
  const doc = new jsPDF({ unit: 'mm', format: 'letter', compress: true });
  registerFonts(doc, fonts);

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const center = width / 2;

  doc.setFillColor(...COLORS.cream);
  doc.rect(0, 0, width, height, 'F');
  doc.setDrawColor(...COLORS.gold);
  doc.setLineWidth(0.6);
  doc.rect(10, 10, width - 20, height - 20);

  doc.setFillColor(...COLORS.warmBrown);
  doc.circle(center, 56, 22, 'F');
  const image = doc.getImageProperties(logo);
  const h = 29;
  const w = (h * image.width) / image.height;
  doc.addImage(logo, 'PNG', center - w / 2, 56 - h / 2, w, h);

  doc.setFont('Cinzel', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(...COLORS.warmBrown);
  drawTracked(doc, 'NENYA', center, 94, { align: 'center', tracking: 2.2 });

  doc.setFont('ManropeSemiBold', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(...COLORS.ink);
  doc.text('Your AI voice code', center, 112, { align: 'center' });

  doc.setDrawColor(...COLORS.goldDark);
  doc.setLineWidth(0.4);
  doc.roundedRect(28, 120, width - 56, 22, 3, 3);
  doc.setFont('courier', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.warmBrown);
  doc.text(code, center, 133.5, { align: 'center' });

  doc.setFont('Manrope', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.ink);
  doc.text(`${PACK_CHARS.toLocaleString('en-US')} characters of AI voice for coach replies.`, center, 156, { align: 'center' });

  const left = 28;
  const wide = width - left * 2;
  let y = 170;
  const write = (text: string, x = left, gap = 2.5) => {
    const lines: string[] = doc.splitTextToSize(text, wide - (x - left));
    doc.text(lines, x, y);
    y += lines.length * 5 + gap;
  };
  const heading = (text: string) => {
    y += 3;
    doc.setFont('ManropeSemiBold', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.warmBrown);
    write(text);
    doc.setFont('Manrope', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.ink);
  };

  heading('How to use it');
  USE_STEPS.forEach((step, i) => {
    doc.text(`${i + 1}.`, left, y);
    write(step, left + 6);
  });
  USE_NOTES.forEach((note) => write(note));
  heading('Choosing a voice');
  write(VOICE_CHOICE);
  heading('Keep this private');
  write('Anyone who has the code can use what is left on it. Nenya does not keep your name or email, so it cannot send the code to you.');
  return doc;
}

export async function downloadVoiceCodePdf(code: string): Promise<void> {
  (await buildVoiceCodePdf(code)).save('nenya-voice-code.pdf');
}
