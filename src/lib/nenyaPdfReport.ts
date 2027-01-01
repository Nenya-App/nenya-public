// Builds the "Sensory Reflection Report" PDF that a visitor can download
// from the Gateway Review page. Styled to match the live app's own brand
// system (see src/styles/globals.css) rather than default jsPDF styling:
// the real Cinzel/Manrope/Cormorant Garamond font files (self-hosted for
// the web app already) are fetched and embedded, along with the actual
// logo mark, so the document reads as an artifact of the app itself.
import { chosenShapeIds, shapeById } from './gatewayShapes';
import { shapeToPng } from './shapeImages';
import type { Gateway, GatewayData } from '../app/App';
import type { BodyMapData } from '../app/components/BodyMapAvatar';
import { getNoteNames, TonalSystem } from './audio';
import { drawPathThumb, drawTapestryThumb } from './pdfActivities';
import { swatchBlock } from './pdfLayout';
import { cleanLayers, cleanPoints, TAPESTRY_SHAPES } from './lensActivities';

import { L } from './vocabulary.ts';
import { CHOICES_HEADING } from './reportText.ts';
import { lensCountWord, lensSimpleOn } from './lensState.ts';
import {
  COLORS,
  loadFonts,
  loadLogo,
  registerFonts,
  drawTracked,
} from './pdfCommon';


function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = (hex || '').replace('#', '').padEnd(6, '0');
  return [parseInt(clean.slice(0, 2), 16) || 0, parseInt(clean.slice(2, 4), 16) || 0, parseInt(clean.slice(4, 6), 16) || 0];
}

function lerpColor(a: string, b: string, t: number): [number, number, number] {
  const [ar, ag, ab] = hexToRgbTuple(a);
  const [br, bg, bb] = hexToRgbTuple(b);
  return [ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t];
}

// Actual filled color chips for the sight gateway's chosen colors, rather
// than leaving them as hex text -- what someone picked in that gateway is
// the point, so it should be visible at a glance.
function drawColorSwatches(
  doc: any,
  x: number,
  y: number,
  swatches: { hex: string; label: string; caption?: string }[],
  contentWidth = 140
): number {
  const size = 13;
  const gap = 8;
  const block = swatchBlock(doc, swatches, contentWidth);
  if (block.rows) {
    let cy = y;
    swatches.forEach((s, i) => {
      const [r, g, b] = hexToRgbTuple(s.hex);
      doc.setFillColor(r, g, b);
      doc.setDrawColor(...COLORS.goldDark);
      doc.setLineWidth(0.3);
      doc.roundedRect(x, cy, size, size, 1.5, 1.5, 'FD');
      doc.setFont('ManropeSemiBold', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.ink);
      doc.text(s.label, x + size + 4, cy + 4);
      doc.setFont('Manrope', 'normal');
      doc.setTextColor(...COLORS.textMuted);
      block.wrapped[i].forEach((line, li) => doc.text(line, x + size + 4, cy + 8 + li * 3.8));
      cy += Math.max(size, block.wrapped[i].length * 3.8 + 2) + 4;
    });
    return block.height;
  }
  swatches.forEach((s, i) => {
    const sx = x + i * (size + gap);
    const [r, g, b] = hexToRgbTuple(s.hex);
    doc.setFillColor(r, g, b);
    doc.setDrawColor(...COLORS.goldDark);
    doc.setLineWidth(0.3);
    doc.roundedRect(sx, y, size, size, 1.5, 1.5, 'FD');
    doc.setFont('ManropeSemiBold', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.ink);
    doc.text(s.label, sx + size / 2, y + size + 4, { align: 'center' });
    if (s.caption) {
      doc.setFont('Manrope', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(...COLORS.textMuted);
      block.wrapped[i].forEach((line, li) => doc.text(line, sx + size / 2, y + size + 8 + li * 3, { align: 'center' })); // every line, none cut off
    }
  });
  return block.height;
}

// A small melodic contour chart for the sound gateway's melody: each note
// plotted by pitch height and connected in sequence, colored along the same
// gradient the in-app melody composer uses between its two anchor colors.
function drawMelodyVisualizer(
  doc: any,
  x: number,
  y: number,
  width: number,
  melody: (number | null)[],
  colorA: string,
  colorB: string,
  tonalSystem: TonalSystem = 'western'
): number {
  const noteNames = getNoteNames(tonalSystem);
  const steps = melody.length;
  const chartHeight = 20;
  const baseY = y + chartHeight;
  const stepGap = steps > 1 ? width / (steps - 1) : 0;
  const maxIdx = noteNames.length - 1;
  const denom = Math.max(steps - 1, 1);

  doc.setDrawColor(...COLORS.goldLight);
  doc.setLineWidth(0.2);
  doc.line(x, baseY, x + width, baseY);

  const points: ({ px: number; py: number } | null)[] = melody.map((idx, i) => {
    if (idx == null) return null;
    return { px: x + i * stepGap, py: baseY - (idx / maxIdx) * chartHeight };
  });

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (!a || !b) continue;
    const [r, g, b2] = lerpColor(colorA, colorB, i / denom);
    doc.setDrawColor(r, g, b2);
    doc.setLineWidth(0.6);
    doc.line(a.px, a.py, b.px, b.py);
  }

  melody.forEach((idx, i) => {
    const px = x + i * stepGap;
    if (idx == null) {
      doc.setDrawColor(...COLORS.textMuted);
      doc.setLineWidth(0.2);
      doc.circle(px, baseY, 1.2, 'S');
      return;
    }
    const [r, g, b] = lerpColor(colorA, colorB, i / denom);
    const py = baseY - (idx / maxIdx) * chartHeight;
    doc.setFillColor(r, g, b);
    doc.circle(px, py, 1.6, 'F');
    doc.setFont('Manrope', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(...COLORS.textMuted);
    doc.text(noteNames[idx], px, baseY + 5, { align: 'center' });
  });

  return chartHeight + 11;
}

export async function downloadNenyaPdfReport(
  gatewayData: GatewayData[],
  gatewayTitles: Record<Gateway, string>,
  formatGatewayData: (gateway: Gateway, data: any) => string[],
  bodyMapData?: BodyMapData,
  formatBodyMapLines?: (bodyMapData: BodyMapData) => string[],
  /** The tray's one plain line, "Examined, not included: …" (empty or absent when there is nothing to say). */
  examinedLine?: string,
  /** "Breathing and look choices", the person's own (absent or empty when there are none). */
  choices?: string[]
) {
  const { jsPDF } = await import('jspdf');
  const [fonts, logoDataUrl] = await Promise.all([loadFonts(), loadLogo()]);

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  registerFonts(doc, fonts);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 22;
  const contentWidth = pageWidth - margin * 2;
  const centerX = pageWidth / 2;

  // The logo mark isn't square -- size placements off its real aspect
  // ratio instead of assuming 1:1.
  const logoProps = doc.getImageProperties(logoDataUrl);
  const logoAspect = logoProps.width / logoProps.height;
  const logoAt = (targetHeight: number, cx: number, cy: number) => {
    const h = targetHeight;
    const w = h * logoAspect;
    doc.addImage(logoDataUrl, 'PNG', cx - w / 2, cy - h / 2, w, h);
  };

  const paintBackground = () => {
    doc.setFillColor(...COLORS.cream);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  const drawHeaderBand = (y: number) => {
    logoAt(9, margin + 4.5, y - 2);
    doc.setFont('Cinzel', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.warmBrown);
    drawTracked(doc, 'NENYA', margin + 13, y, { tracking: 0.6 });
    doc.setFont('Manrope', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.textMuted);
    doc.text('Sensory Reflection Report', pageWidth - margin, y, { align: 'right' });
    doc.setDrawColor(...COLORS.gold);
    doc.setLineWidth(0.35);
    doc.line(margin, y + 4, pageWidth - margin, y + 4);
  };

  const newContentPage = () => {
    doc.addPage();
    paintBackground();
    drawHeaderBand(margin);
    return margin + 14;
  };

  // ---------------------------------------------------------------
  // Cover page
  // ---------------------------------------------------------------
  paintBackground();
  doc.setDrawColor(...COLORS.gold);
  doc.setLineWidth(0.6);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // Dark brown, matching the site's own background -- the logo's thin gold
  // outline is nearly invisible against a pale/gold-tinted circle, so this
  // needs real contrast rather than a tint.
  doc.setFillColor(...COLORS.warmBrown);
  doc.circle(centerX, 62, 26, 'F');

  logoAt(34, centerX, 62);

  doc.setFont('Cinzel', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(...COLORS.warmBrown);
  drawTracked(doc, 'NENYA', centerX, 100, { align: 'center', tracking: 2.2 });

  doc.setFont('ManropeSemiBold', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.goldDark);
  drawTracked(doc, 'SENSORY REFLECTION REPORT', centerX, 109, { align: 'center', tracking: 1 });

  doc.setDrawColor(...COLORS.gold);
  doc.setLineWidth(0.3);
  doc.line(centerX - 20, 116, centerX + 20, 116);

  doc.setFont('Cormorant', 'italic');
  doc.setFontSize(13.5);
  doc.setTextColor(...COLORS.ink);
  doc.text('A mirror for your own thoughts, not a source of answers.', centerX, 132, { align: 'center' });

  doc.setFont('Manrope', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.textMuted);
  const introLines = doc.splitTextToSize(
    gatewayData.length > 0
      ? L(`This report was made on your own device after a session of self-exploration with Nenya’s ${lensCountWord()} lenses. It is offered as a starting point for your own reflection, or for a conversation with a therapist, spiritual counselor, or trusted guide — never as a diagnosis or a directive.`)
      : 'This report was made on your own device. It holds the breathing and look choices from your visit. It is offered as a starting point for your own reflection, or for a conversation with a therapist, spiritual counselor, or trusted guide — never as a diagnosis or a directive.',
    150
  );
  doc.text(introLines, centerX, 148, { align: 'center' });

  const timestamp = new Date().toLocaleString();
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.textMuted);
  doc.text(`Generated ${timestamp}`, centerX, pageHeight - 32, { align: 'center' });

  doc.setFont('ManropeSemiBold', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.goldDark);
  drawTracked(doc, 'FREE · NO ACCOUNT · NO ADVERTISING', centerX, pageHeight - 24, {
    align: 'center',
    tracking: 0.3,
  });

  // ---------------------------------------------------------------
  // Gateway sections
  // ---------------------------------------------------------------
  let y = newContentPage();

  // The drawings chosen in the Movement and Insight gateways, as pictures for the report (made here from their code; any that fail are left out).
  const shapePngs = new Map<string, string>();
  for (const gd of gatewayData) {
    for (const id of chosenShapeIds(gd.gateway, gd.data)) {
      const sh = shapeById(id);
      if (!sh || shapePngs.has(id)) continue;
      try { shapePngs.set(id, await shapeToPng(sh)); } catch { /* left out */ }
    }
  }

  // The tapestry's layers as see-through pictures of their words' drawings (VITE_LENS_SIMPLE). They lie over one another, so they are apart from the ones above.
  const tapestryPngs = new Map<string, string>();
  if (lensSimpleOn()) {
    for (const gd of gatewayData) {
      for (const layer of gd.gateway === 'insight' ? cleanLayers(gd.data?.tapestryLayers) : []) {
        const sh = shapeById(TAPESTRY_SHAPES[layer]);
        if (!sh || tapestryPngs.has(sh.id)) continue;
        try { tapestryPngs.set(sh.id, await shapeToPng(sh, 240, true)); } catch { /* the squares are drawn instead */ }
      }
    }
  }

  gatewayData.forEach((gd) => {
    const dataLines = formatGatewayData(gd.gateway, gd.data);
    const hasColorSwatches = gd.gateway === 'sight' && !!gd.data?.color1 && !!gd.data?.color2;
    const melody: (number | null)[] | null =
      gd.gateway === 'sound' && Array.isArray(gd.data?.melody) && gd.data.melody.some((n: number | null) => n !== null)
        ? gd.data.melody
        : null;
    // Palettes the person kept (src/lib/colorSchemes.ts, up to two): each drawn as a row of colour chips with the names written out.
    const keptPalettes: { colors: { hex: string; name?: string }[]; heading: string }[] = gd.gateway === 'sight' && Array.isArray(gd.data?.generatedPalettes)
      ? gd.data.generatedPalettes
          .map((p: any, i: number) => ({ colors: (p?.colors ?? []).filter((c: any) => /^#[0-9a-f]{6}$/i.test(c?.hex ?? '')), heading: `Palette ${gd.data.generatedPalettes.length > 1 ? i + 1 : ''}`.trim() + (p?.source === 'The Color API' ? ' (generated with The Color API)' : ' (made on the device)') }))
          .filter((p: any) => p.colors.length)
      : [];
    const estimatedHeight =
      14 + dataLines.length * 5.6 + (hasColorSwatches ? 26 : 0) + keptPalettes.length * 32 + (melody ? 33 : 0) + 10;

    if (y + estimatedHeight > pageHeight - 26) {
      y = newContentPage();
    }

    // Section header, a soft tinted card rather than a solid block.
    doc.setGState(doc.GState({ opacity: 0.24 }));
    doc.setFillColor(...COLORS.gold);
    doc.roundedRect(margin, y - 5, contentWidth, 11, 2, 2, 'F');
    doc.setGState(doc.GState({ opacity: 1 }));

    doc.setFont('CinzelSemiBold', 'normal');
    doc.setFontSize(11.5);
    doc.setTextColor(...COLORS.warmBrown);
    doc.text(gatewayTitles[gd.gateway], margin + 4, y + 2.5);
    y += 13;

    if (hasColorSwatches) {
      const sw = [
        { hex: gd.data.color1, label: 'Present', caption: gd.data.color1Name || gd.data.color1 },
        { hex: gd.data.color2, label: 'Wish', caption: gd.data.color2Name || gd.data.color2 },
      ];
      if (y + swatchBlock(doc, sw, contentWidth - 8).height > pageHeight - 26) {
        y = newContentPage();
      }
      const consumed = drawColorSwatches(doc, margin + 4, y, sw, contentWidth - 8);
      y += consumed;
    }

    for (const kp of keptPalettes) {
      if (y + 32 > pageHeight - 26) {
        y = newContentPage();
      }
      doc.setFont('ManropeSemiBold', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.ink);
      doc.text(kp.heading, margin + 4, y + 2);
      y += 5;
      // The names of the colors are written out in full under each chip (wrapped onto lines if long), not cut short.
      y += drawColorSwatches(doc, margin + 4, y, kp.colors.map((c: { hex: string; name?: string }, i: number) => ({ hex: c.hex, label: `${i + 1}`, caption: c.name ?? c.hex })));
    }

    if (melody) {
      if (y + 33 > pageHeight - 26) {
        y = newContentPage();
      }
      const consumed = drawMelodyVisualizer(
        doc,
        margin + 4,
        y,
        contentWidth - 8,
        melody,
        gd.data.melodyColor1 || '#DDB88C',
        gd.data.melodyColor2 || '#C9A88A',
        gd.data.tonalSystem ?? 'western'
      );
      y += consumed;
    }

    // The drawings this person chose: small pictures with their names under them.
    const chosen = chosenShapeIds(gd.gateway, gd.data).filter((id) => shapePngs.has(id));
    if (chosen.length) {
      if (y + 30 > pageHeight - 26) {
        y = newContentPage();
      }
      chosen.forEach((id, i) => {
        const x = margin + 4 + i * 30;
        try {
          doc.setDrawColor(...COLORS.gold);
          doc.setLineWidth(0.3);
          doc.roundedRect(x, y, 24, 24, 2, 2);
          doc.addImage(shapePngs.get(id)!, 'PNG', x + 1, y + 1, 22, 22);
        } catch { /* skip a picture that will not draw */ }
        doc.setFont('Manrope', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...COLORS.textMuted);
        doc.text(shapeById(id)!.label, x + 12, y + 28, { align: 'center' });
      });
      y += 33;
    }

    // The two optional activities, as small pictures beside their words (the words are in the lines below; the coach reads words only).
    const tapestry = gd.gateway === 'insight' ? cleanLayers(gd.data?.tapestryLayers) : [];
    const path = gd.gateway === 'movement' ? cleanPoints(gd.data?.movementPath) : [];
    if (tapestry.length || path.length >= 2) {
      if (y + 32 > pageHeight - 26) {
        y = newContentPage();
      }
      if (tapestry.length) drawTapestryThumb(doc as any, tapestry, margin + 4, y, 28, tapestryPngs);
      if (path.length >= 2) drawPathThumb(doc as any, path, margin + 4, y, 28, Array.isArray(gd.data?.currentQualities) ? gd.data.currentQualities : []);
      y += 32;
    }

    dataLines.forEach((line) => {
      if (y > pageHeight - 26) {
        y = newContentPage();
      }
      if (line.startsWith('  ')) {
        doc.setFont('Manrope', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...COLORS.textMuted);
        // Free-text fields (Description, Body sensation) can run well
        // past a single line's width -- wrap rather than let them run off
        // the page edge.
        const wrapped: string[] = doc.splitTextToSize(line.trim(), contentWidth - 12);
        wrapped.forEach((wrappedLine) => {
          if (y > pageHeight - 26) {
            y = newContentPage();
          }
          doc.text(wrappedLine, margin + 8, y);
          y += 5.6;
        });
        return;
      }
      doc.setFont('ManropeSemiBold', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.ink);
      // Wrapped, never run off the page edge (a long line such as the path of movement used to).
      const wrappedTop: string[] = doc.splitTextToSize(line, contentWidth - 8);
      wrappedTop.forEach((wl) => {
        if (y > pageHeight - 26) {
          y = newContentPage();
        }
        doc.text(wl, margin + 4, y);
        y += 5.6;
      });
    });

    y += 6;
  });

  // Lenses the person opened but did not add (the tray): one plain line, so the report says what it leaves out.
  if (examinedLine) {
    if (y > pageHeight - 32) y = newContentPage();
    doc.setFont('Manrope', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.textMuted);
    doc.splitTextToSize(examinedLine, contentWidth - 8).forEach((l: string) => {
      if (y > pageHeight - 26) y = newContentPage();
      doc.text(l, margin + 4, y);
      y += 5.6;
    });
    y += 6;
  }

  // ---------------------------------------------------------------
  // Body Map -- shared across every gateway rather than owned by one, so
  // it's its own section after all gateway sections rather than nested
  // under Sight. Only included at all if the caller determined it was
  // actually used (bodyMapData is undefined otherwise).
  // ---------------------------------------------------------------
  if (bodyMapData && formatBodyMapLines) {
    const bodyMapLines = formatBodyMapLines(bodyMapData);
    const hasImage = !!bodyMapData.imageDataUrl;
    const estimatedHeight = 14 + bodyMapLines.length * 5.6 + (hasImage ? 62 : 0) + 10;

    if (y + estimatedHeight > pageHeight - 26) {
      y = newContentPage();
    }

    doc.setGState(doc.GState({ opacity: 0.24 }));
    doc.setFillColor(...COLORS.gold);
    doc.roundedRect(margin, y - 5, contentWidth, 11, 2, 2, 'F');
    doc.setGState(doc.GState({ opacity: 1 }));

    doc.setFont('CinzelSemiBold', 'normal');
    doc.setFontSize(11.5);
    doc.setTextColor(...COLORS.warmBrown);
    doc.text('Body Map', margin + 4, y + 2.5);
    y += 13;

    if (hasImage) {
      if (y + 60 > pageHeight - 26) {
        y = newContentPage();
      }
      try {
        const imgW = 60;
        const imgH = 55;
        doc.setDrawColor(...COLORS.gold);
        doc.setLineWidth(0.3);
        doc.roundedRect(margin + 4, y, imgW, imgH, 2, 2);
        doc.addImage(bodyMapData.imageDataUrl!, 'JPEG', margin + 5, y + 1, imgW - 2, imgH - 2);
        y += imgH + 8;
      } catch {
        // If the captured body-map image fails to decode, skip it rather
        // than breaking the rest of the report.
      }
    }

    bodyMapLines.forEach((line) => {
      if (y > pageHeight - 26) {
        y = newContentPage();
      }
      if (line.startsWith('  ')) {
        doc.setFont('Manrope', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...COLORS.textMuted);
        const wrapped: string[] = doc.splitTextToSize(line.trim(), contentWidth - 12);
        wrapped.forEach((wrappedLine) => {
          if (y > pageHeight - 26) {
            y = newContentPage();
          }
          doc.text(wrappedLine, margin + 8, y);
          y += 5.6;
        });
        return;
      }
      doc.setFont('ManropeSemiBold', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.ink);
      // Wrapped, never run off the page edge (a long line such as the path of movement used to).
      const wrappedTop: string[] = doc.splitTextToSize(line, contentWidth - 8);
      wrappedTop.forEach((wl) => {
        if (y > pageHeight - 26) {
          y = newContentPage();
        }
        doc.text(wl, margin + 4, y);
        y += 5.6;
      });
    });
  }

  // ---------------------------------------------------------------
  // Breathing and look choices: the last section, only when there are some.
  // ---------------------------------------------------------------
  if (choices?.length) {
    if (y + 14 + choices.length * 5.6 > pageHeight - 26) y = newContentPage();
    else y += 6;

    doc.setGState(doc.GState({ opacity: 0.24 }));
    doc.setFillColor(...COLORS.gold);
    doc.roundedRect(margin, y - 5, contentWidth, 11, 2, 2, 'F');
    doc.setGState(doc.GState({ opacity: 1 }));

    doc.setFont('CinzelSemiBold', 'normal');
    doc.setFontSize(11.5);
    doc.setTextColor(...COLORS.warmBrown);
    doc.text(CHOICES_HEADING, margin + 4, y + 2.5);
    y += 13;

    doc.setFont('ManropeSemiBold', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.ink);
    choices.forEach((line) => {
      (doc.splitTextToSize(line, contentWidth - 8) as string[]).forEach((wl) => {
        if (y > pageHeight - 26) y = newContentPage();
        doc.text(wl, margin + 4, y);
        y += 5.6;
      });
    });
  }

  // ---------------------------------------------------------------
  // Footer stamp + page numbers on every content page (cover excluded)
  // ---------------------------------------------------------------
  const totalPages = doc.getNumberOfPages();
  for (let i = 2; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...COLORS.gold);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
    doc.setFont('Manrope', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.textMuted);
    doc.text('Generated by Nenya · nenya.biz · Free, no account, no advertising', margin, pageHeight - 11);
    doc.text(`${i - 1} / ${totalPages - 1}`, pageWidth - margin, pageHeight - 11, { align: 'right' });
  }

  doc.save(`nenya-sensory-report-${new Date().toISOString().split('T')[0]}.pdf`);
}
