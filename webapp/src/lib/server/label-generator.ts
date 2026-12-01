import QRCode from 'qrcode';
import type { LabelTargetType, TypedPocketBase } from '@project/shared';
import {
  ItemMutator,
  ContainerMutator,
  ImageMutator,
  LabelMutator,
  LABEL_TARGET_FIELDS,
  generateLabelId,
  quickLinkPath,
} from '@project/shared';
import { localIsoDate } from '@/services/label-print';
import { escapeXml, fitTextLines, renderTextElement } from './svg-text';

interface GenerateLabelOptions {
  targetId: string;
  targetType: LabelTargetType;
  format: string;
  pb: TypedPocketBase;
  /**
   * The print date as `YYYY-MM-DD`, from the caller's clock. The browser
   * sends its own local date, because the server usually runs on UTC and
   * would stamp an evening print with tomorrow's date.
   */
  printedOn?: string;
  /**
   * The application's public origin, without a trailing slash (see
   * `resolveAppUrl`). The QR code encodes `<appUrl>/i/<targetId>`.
   */
  appUrl: string;
}

interface GenerateLabelResult {
  svg: string;
  labelId: string;
}

export async function generateLabel({
  targetId,
  targetType,
  format,
  pb,
  printedOn = localIsoDate(new Date()),
  appUrl,
}: GenerateLabelOptions): Promise<GenerateLabelResult> {
  // 1. Fetch target data
  let rawLabelText = '';
  let subText = '';
  // Extra context for formats with room for it: what the thing is, and
  // where it lives. Both may be empty.
  let detailText = '';
  let locationText = '';
  if (targetType === 'item') {
    const item = await new ItemMutator(pb).getById(targetId, 'ContainerRef');
    if (!item) throw new Error('Item not found');
    rawLabelText = item.itemLabel || item.itemName || 'Item';
    subText = item.id;
    detailText = [item.categoryFunctional, item.categorySpecific]
      .filter(Boolean)
      .join(' › ');
    if (!detailText) detailText = item.itemType || '';
    if (item.itemManufacturer) {
      detailText = detailText
        ? `${item.itemManufacturer} · ${detailText}`
        : item.itemManufacturer;
    }
    const containerLabel = item.expand?.ContainerRef?.containerLabel;
    if (containerLabel) locationText = `In: ${containerLabel}`;
  } else if (targetType === 'container') {
    const container = await new ContainerMutator(pb).getById(targetId);
    if (!container) throw new Error('Container not found');
    rawLabelText = container.containerLabel || 'Container';
    subText = container.id;
    detailText = 'Container';
    locationText = container.containerNotes?.split('\n')[0]?.trim() ?? '';
  } else {
    // An image has no name of its own, so the label carries its file name.
    const image = await new ImageMutator(pb).getById(targetId);
    if (!image) throw new Error('Image not found');
    rawLabelText = image.file || 'Image';
    subText = image.id;
    detailText = 'Image';
  }

  // 2. Pre-generate the record id. Labels are immutable (updateRule: null),
  // and the rendered SVG embeds its own record id, so the id must exist
  // before rendering and the record is created afterwards in one shot.
  const labelId = generateLabelId();

  // 3. Generate QR Code
  // The short quick link, not the detail page: `/i/<id>` redirects a browser
  // to the record and answers an API client with JSON, and the shorter
  // payload makes a coarser, more readable QR on a small label.
  const qrContent = `${appUrl.replace(/\/+$/, '')}${quickLinkPath(targetId)}`;

  const qrSvg = await QRCode.toString(qrContent, {
    type: 'svg',
    margin: 1,
    width: 200,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });

  // 4. Generate full label SVG based on format.
  // Every text run goes through fitTextLines/renderTextElement, which wrap,
  // ellipsize and hard-clamp (SVG textLength) so no input string can escape
  // the fixed viewBox.
  let fullSvg = '';

  if (format === 'shipping-4x6') {
    // 4" x 6" label. viewBox 0 0 400 600; border rect spans 10..390 x 10..590.
    const nameText = renderTextElement(
      fitTextLines(rawLabelText, {
        maxWidth: 360,
        fontSize: 20,
        bold: true,
        maxLines: 2,
      }),
      {
        x: 200,
        yPositions: [355, 381],
        fontSize: 20,
        bold: true,
        anchor: 'middle',
      }
    );
    const subTextEl = renderTextElement(
      fitTextLines(subText, { maxWidth: 360, fontSize: 14 }),
      {
        x: 200,
        yPositions: [410],
        fontSize: 14,
        anchor: 'middle',
        fill: '#666',
      }
    );
    const labelIdEl = renderTextElement(
      fitTextLines(`Label ID: ${labelId}`, { maxWidth: 360, fontSize: 12 }),
      { x: 200, yPositions: [550], fontSize: 12, anchor: 'middle' }
    );
    fullSvg = `
       <svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" style="background: white;">
         <rect x="10" y="10" width="380" height="580" fill="none" stroke="black" stroke-width="2"/>
         <text x="200" y="50" font-family="Arial, sans-serif" font-size="24" text-anchor="middle" font-weight="bold">INVENTORY LABEL</text>
         <text x="200" y="90" font-family="Arial, sans-serif" font-size="18" text-anchor="middle">${escapeXml(targetType.toUpperCase())}</text>

         <g transform="translate(100, 120)">
           ${qrSvg.replace('<svg', '<svg width="200" height="200"')}
         </g>

         ${nameText}
         ${subTextEl}
         ${labelIdEl}
       </svg>
     `;
  } else if (format === 'address-30x100') {
    // 30mm x 100mm. viewBox 0 0 400 120; QR occupies 10..110, text starts at
    // x=120 with a 10-unit right margin (maxWidth 270).
    const nameText = renderTextElement(
      fitTextLines(rawLabelText, { maxWidth: 270, fontSize: 24, bold: true }),
      { x: 120, yPositions: [40], fontSize: 24, bold: true }
    );
    const subTextEl = renderTextElement(
      fitTextLines(subText, { maxWidth: 270, fontSize: 16 }),
      { x: 120, yPositions: [70], fontSize: 16, fill: '#666' }
    );
    const labelIdEl = renderTextElement(
      fitTextLines(`ID: ${labelId}`, { maxWidth: 270, fontSize: 10 }),
      { x: 120, yPositions: [100], fontSize: 10 }
    );
    fullSvg = `
       <svg viewBox="0 0 400 120" xmlns="http://www.w3.org/2000/svg" style="background: white;">
         <g transform="translate(10, 10)">
           ${qrSvg.replace('<svg', '<svg width="100" height="100"')}
         </g>
         ${nameText}
         ${subTextEl}
         ${labelIdEl}
       </svg>
     `;
  } else if (format === 'small-57x32') {
    // Small multi-purpose label, 57mm x 32mm landscape (e.g. Dymo 30334 on a
    // LabelWriter). viewBox 0 0 570 310 (1 unit = 0.1mm) — 1mm shorter than
    // the 32mm page, because an SVG that exactly fills the page rounds over
    // and spills a blank second page per label.
    //
    // The name runs across the full width at the top (x=15..555, 2 lines).
    // Below it the QR takes the bottom-left corner (10..210 x 100..300) and a
    // column beside it (x=225..555, maxWidth 330) stacks detail, location,
    // print date, record id and label id. Nothing goes below 2.6mm type: the
    // ids are read off the printed label, and smaller type blurred on a
    // thermal head. Empty lines render as nothing, so the slots stay fixed.
    // All black: thermal printers are 1-bit, so grey would only dither.
    const margin = 15;
    const col = { x: 225, maxWidth: 570 - 225 - margin };
    const line = (
      text: string,
      y: number,
      fontSize: number,
      bold = false
    ): string =>
      text
        ? renderTextElement(
            fitTextLines(text, { maxWidth: col.maxWidth, fontSize, bold }),
            { x: col.x, yPositions: [y], fontSize, bold }
          )
        : '';
    const nameText = renderTextElement(
      fitTextLines(rawLabelText, {
        maxWidth: 570 - 2 * margin,
        fontSize: 40,
        bold: true,
        maxLines: 2,
      }),
      { x: margin, yPositions: [42, 84], fontSize: 40, bold: true }
    );
    fullSvg = `
       <svg viewBox="0 0 570 310" xmlns="http://www.w3.org/2000/svg" style="background: white;">
         ${nameText}
         <g transform="translate(10, 100)">
           ${qrSvg.replace('<svg', '<svg width="200" height="200"')}
         </g>
         ${line(detailText, 130, 28)}
         ${line(locationText, 168, 28, true)}
         ${line(`Printed ${printedOn}`, 212, 26)}
         ${line(`ID: ${subText}`, 248, 26)}
         ${line(`Label: ${labelId}`, 284, 26)}
       </svg>
     `;
  } else {
    // QR Only
    fullSvg = qrSvg;
  }

  // 5. Create the Label record last, storing the rendered SVG. A failure here
  // propagates to the route's 500 handler with no record written.
  const labelMutator = new LabelMutator(pb);
  const labelRecord = await labelMutator.create({
    id: labelId,
    [LABEL_TARGET_FIELDS[targetType]]: targetId,
    format: format,
    data: fullSvg,
  });

  return {
    svg: fullSvg,
    labelId: labelRecord.id,
  };
}
