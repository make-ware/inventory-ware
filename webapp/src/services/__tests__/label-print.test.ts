import { describe, expect, it } from 'vitest';
import { buildLabelsPrintHtml, labelPageStyle } from '@/services/label-print';

const svg = '<svg viewBox="0 0 570 310"></svg>';

describe('buildLabelsPrintHtml', () => {
  it('breaks pages before each label after the first, never after the last', () => {
    // A break *after* the last label printed a trailing blank page; the old
    // `.label:last-child` override never matched because a <script> follows.
    const html = buildLabelsPrintHtml([svg, svg, svg], 'small-57x32');
    expect(html).toContain('.label + .label { break-before: page; }');
    expect(html).not.toContain('break-after');
    expect(html.match(/class="label"/g)).toHaveLength(3);
  });

  it('prints each sized label as a clipped box no taller than its page', () => {
    const html = buildLabelsPrintHtml([svg], 'small-57x32');
    expect(html).toContain('@page { size: 57mm 32mm; margin: 0; }');
    expect(html).toMatch(/width: 57mm; height: calc\(32mm - [\d.]+mm\)/);
    expect(html).toContain('overflow: hidden');
    // The small label's art is kept off the printer's unprintable edge.
    expect(html).toContain('padding: 1.5mm');
    expect(html).toMatch(/svg \{ display: block;/);
  });

  it('leaves the qr-only page to the printer', () => {
    expect(labelPageStyle('qr-only')).toBe('');
    expect(buildLabelsPrintHtml([svg], 'qr-only')).not.toContain('@page');
  });
});
