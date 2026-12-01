/**
 * Printable QR labels.
 *
 * The label SVG is rendered server-side by `POST /api-next/labels/generate`
 * (one target per request); this module fetches it and builds the print
 * document around one or more of them. Printing works the same way as the
 * summary export in `@/services/print-summary`: a window opened inside the
 * click, written once every SVG is in hand, that prints itself on load.
 *
 * Deliberately not re-exported from the `@/services` barrel — it touches
 * `window` via its callers and needs the client's auth token.
 */
import type { LabelTargetType } from '@project/shared';
import { escapeHtml } from '@/services/print-summary';

export type LabelFormat =
  'shipping-4x6' | 'address-30x100' | 'small-57x32' | 'qr-only';

export type { LabelTargetType };

export const DEFAULT_LABEL_FORMAT: LabelFormat = 'shipping-4x6';

export const LABEL_FORMATS: { value: LabelFormat; label: string }[] = [
  { value: 'shipping-4x6', label: 'Shipping 4×6 in' },
  { value: 'address-30x100', label: 'Address 30×100 mm' },
  { value: 'small-57x32', label: 'Small 57×32 mm' },
  { value: 'qr-only', label: 'QR only' },
];

export const PRINT_POPUP_BLOCKED_MESSAGE =
  'Pop-up blocked. Please allow pop-ups to print.';

export interface FetchLabelSvgOptions {
  targetId: string;
  targetType: LabelTargetType;
  format: LabelFormat;
  token: string;
  /** Overrides the QR origin (else the server's `APP_URL` / page origin). */
  appUrl?: string;
  signal?: AbortSignal;
}

/** `YYYY-MM-DD` in the local time zone (not `toISOString`, which is UTC). */
export function localIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** One label's SVG markup; throws with the server's reason on failure. */
export async function fetchLabelSvg({
  targetId,
  targetType,
  format,
  token,
  appUrl,
  signal,
}: FetchLabelSvgOptions): Promise<string> {
  const res = await fetch('/api-next/labels/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    // The browser's local date, so a label printed in the evening isn't
    // stamped with the server's (usually UTC) tomorrow.
    body: JSON.stringify({
      targetId,
      targetType,
      format,
      printedOn: localIsoDate(new Date()),
      ...(appUrl ? { appUrl } : {}),
    }),
    signal,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const detail = body?.reason ?? body?.error;
    throw new Error(
      detail
        ? `Failed to generate label (${res.status}): ${detail}`
        : `Failed to generate label (${res.status})`
    );
  }
  const data = await res.json();
  return data.svg;
}

/** A label format's page, landscape-as-printed; `qr-only` has none. */
interface LabelPage {
  width: string;
  height: string;
  /**
   * Blank border kept around the label art when printing. The small label's
   * art runs to within ~1mm of its edges, which a label printer's unprintable
   * strip clips when the dialog's margins are "None"/"Minimum" — so the art
   * is shrunk into this safe area instead of trusting the printer.
   */
  inset: string;
}

const LABEL_PAGES: Partial<Record<string, LabelPage>> = {
  'shipping-4x6': { width: '4in', height: '6in', inset: '0mm' },
  'address-30x100': { width: '100mm', height: '30mm', inset: '0mm' },
  'small-57x32': { width: '57mm', height: '32mm', inset: '1.5mm' },
};

/** The `@page` rule for a label format; `qr-only` leaves the size to the printer. */
export function labelPageStyle(format: string): string {
  const page = LABEL_PAGES[format];
  return page ? `@page { size: ${page.width} ${page.height}; margin: 0; }` : '';
}

/**
 * The print-time box of one label.
 *
 * Each label is a fixed box exactly one page tall (a hair under, so rounding
 * cannot spill it) with `overflow: hidden`, and the SVG is a block scaled to
 * fit inside it. Sizing the box by the SVG instead let an inline SVG's
 * baseline gap push every label a few pixels past its page, printing a blank
 * page after each one.
 */
function labelBoxStyle(format: string): string {
  const page = LABEL_PAGES[format];
  if (!page) {
    return '.label { display: block; } svg { display: block; width: 100%; height: auto; }';
  }
  return `.label { display: block; box-sizing: border-box; width: ${page.width}; height: calc(${page.height} - 0.2mm); padding: ${page.inset}; overflow: hidden; }
        svg { display: block; width: 100%; height: 100%; max-width: none; }`;
}

/**
 * One print document holding every label, one per page.
 *
 * A single document rather than one window per label: only the first
 * `window.open` counts as part of the click, so the rest would be blocked.
 * Pages break *before* every label but the first, never after: a break after
 * the last label is a trailing blank page.
 */
export function buildLabelsPrintHtml(
  svgs: string[],
  format: string,
  title = svgs.length === 1 ? 'Print Label' : `Print Labels (${svgs.length})`
): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      ${labelPageStyle(format)}
      html, body { margin: 0; padding: 0; }
      .label { display: flex; justify-content: center; align-items: center; height: 100vh; }
      .label + .label { break-before: page; }
      svg { max-width: 100%; height: auto; }
      @media print {
        ${labelBoxStyle(format)}
      }
    </style>
  </head>
  <body>
    ${svgs.map((svg) => `<div class="label">${svg}</div>`).join('')}
    <script>
      window.onload = () => {
        window.print();
      };
    </script>
  </body>
</html>`;
}
