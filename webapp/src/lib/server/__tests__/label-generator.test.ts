import { describe, it, expect, vi, beforeEach } from 'vitest';
import QRCode from 'qrcode';
import { generateLabel } from '../label-generator';
import { estimateTextWidth } from '../svg-text';
import type { TypedPocketBase } from '@project/shared';

const FIXED_LABEL_ID = 'testlabelid1234';
const APP_URL = 'https://inv.example.com';

const mockItemGetById = vi.fn();
const mockContainerGetById = vi.fn();
const mockImageGetById = vi.fn();
const mockLabelCreate = vi.fn();

vi.mock('qrcode', () => ({
  default: {
    toString: vi.fn(
      async () => '<svg xmlns="http://www.w3.org/2000/svg">QR</svg>'
    ),
  },
}));

vi.mock('@project/shared', () => ({
  ItemMutator: class {
    getById = mockItemGetById;
  },
  ContainerMutator: class {
    getById = mockContainerGetById;
  },
  ImageMutator: class {
    getById = mockImageGetById;
  },
  LabelMutator: class {
    create = mockLabelCreate;
  },
  LABEL_TARGET_FIELDS: {
    item: 'ItemRef',
    container: 'ContainerRef',
    image: 'ImageRef',
  },
  generateLabelId: () => FIXED_LABEL_ID,
  quickLinkPath: (id: string) => `/i/${encodeURIComponent(id)}`,
}));

const pb = {} as TypedPocketBase;

/** Extract every tspan with its attributes and content. */
function tspans(
  svg: string
): { x: number; y: number; textLength?: number; content: string }[] {
  return Array.from(
    svg.matchAll(/<tspan ([^>]*)>([^<]*)<\/tspan>/g),
    ([, attrs, content]) => {
      const attr = (name: string): string | undefined =>
        attrs.match(new RegExp(`${name}="([^"]*)"`))?.[1];
      return {
        x: Number(attr('x')),
        y: Number(attr('y')),
        textLength: attr('textLength') ? Number(attr('textLength')) : undefined,
        content,
      };
    }
  );
}

describe('generateLabel', () => {
  describe('QR content', () => {
    it.each([
      ['https://inv.example.com', 'https://inv.example.com/i/item0123456789a'],
      // A configured APP_URL with a trailing slash must not double it.
      ['https://inv.example.com/', 'https://inv.example.com/i/item0123456789a'],
      ['https://host/sub/', 'https://host/sub/i/item0123456789a'],
    ])('encodes the quick link under %s', async (appUrl, expected) => {
      await generateLabel({
        targetId: 'item0123456789a',
        targetType: 'item',
        format: 'qr-only',
        pb,
        appUrl,
      });
      expect(QRCode.toString).toHaveBeenCalledWith(expected, expect.anything());
    });
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockItemGetById.mockResolvedValue({
      id: 'item0123456789a',
      itemLabel: '',
      itemName: 'Small Cylindrical Connector Piece Yellow Duplo-Style',
    });
    mockContainerGetById.mockResolvedValue({
      id: 'cont0123456789a',
      containerLabel: 'Garage shelf',
    });
    mockImageGetById.mockResolvedValue({
      id: 'img00123456789a',
      file: 'garage_abc123.jpg',
    });
    mockLabelCreate.mockImplementation(async (input) => ({ ...input }));
  });

  describe('targets', () => {
    it('files an item label under ItemRef and points its QR at the item page', async () => {
      const { svg } = await generateLabel({
        targetId: 'item0123456789a',
        targetType: 'item',
        format: 'qr-only',
        pb,
        appUrl: APP_URL,
      });
      expect(svg).toContain('QR');
      expect(mockLabelCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: FIXED_LABEL_ID,
          ItemRef: 'item0123456789a',
        })
      );
      expect(mockLabelCreate.mock.calls[0][0]).not.toHaveProperty(
        'ContainerRef'
      );
    });

    it('labels an image by file name, filed under ImageRef', async () => {
      const { svg } = await generateLabel({
        targetId: 'img00123456789a',
        targetType: 'image',
        format: 'shipping-4x6',
        pb,
        appUrl: APP_URL,
      });
      expect(svg).toContain('IMAGE');
      expect(svg).toContain('garage_abc123.jpg');
      expect(mockLabelCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          ImageRef: 'img00123456789a',
          format: 'shipping-4x6',
        })
      );
    });

    it('rejects a missing image', async () => {
      mockImageGetById.mockResolvedValue(null);
      await expect(
        generateLabel({
          targetId: 'nope',
          targetType: 'image',
          format: 'qr-only',
          pb,
          appUrl: APP_URL,
        })
      ).rejects.toThrow('Image not found');
    });
  });

  describe('shipping-4x6', () => {
    it('keeps a long name inside the frame across at most two clamped lines', async () => {
      const { svg } = await generateLabel({
        targetId: 'item0123456789a',
        targetType: 'item',
        format: 'shipping-4x6',
        pb,
        appUrl: APP_URL,
      });

      const nameLines = tspans(svg).filter((t) => t.y === 355 || t.y === 381);
      expect(nameLines.length).toBeGreaterThanOrEqual(1);
      expect(nameLines.length).toBeLessThanOrEqual(2);
      for (const line of nameLines) {
        expect(line.x).toBe(200);
        const fits =
          estimateTextWidth(line.content, 20, true) <= 360 ||
          line.textLength === 360;
        expect(fits, `"${line.content}" must fit 360 or be clamped`).toBe(true);
      }
      // Every tspan sits inside the border rect (10..390 x 10..590).
      for (const t of tspans(svg)) {
        expect(t.x).toBeGreaterThanOrEqual(10);
        expect(t.x).toBeLessThanOrEqual(390);
        expect(t.y).toBeGreaterThanOrEqual(10);
        expect(t.y).toBeLessThanOrEqual(590);
      }
    });

    it('keeps layout positions identical for short and very long names', async () => {
      const render = async (name: string) => {
        mockItemGetById.mockResolvedValue({
          id: 'item0123456789a',
          itemName: name,
        });
        const { svg } = await generateLabel({
          targetId: 'item0123456789a',
          targetType: 'item',
          format: 'shipping-4x6',
          pb,
          appUrl: APP_URL,
        });
        return tspans(svg);
      };

      const short = await render('Bolt');
      const long = await render('word '.repeat(40).trim());

      // First name line, sub-text line, and Label ID line stay at fixed slots.
      const ys = (ts: ReturnType<typeof tspans>) => [
        ts[0].y,
        ...ts.filter((t) => t.y >= 400).map((t) => t.y),
      ];
      expect(ys(long)).toEqual(ys(short));
      expect(short.some((t) => t.y === 410)).toBe(true);
      expect(short.some((t) => t.y === 550)).toBe(true);
    });
  });

  describe('address-30x100', () => {
    it('renders one ellipsized name line starting at x=120', async () => {
      const { svg } = await generateLabel({
        targetId: 'item0123456789a',
        targetType: 'item',
        format: 'address-30x100',
        pb,
        appUrl: APP_URL,
      });

      const nameLines = tspans(svg).filter((t) => t.y === 40);
      expect(nameLines).toHaveLength(1);
      const [name] = nameLines;
      expect(name.x).toBe(120);
      expect(name.content.endsWith('…')).toBe(true);
      const fits =
        estimateTextWidth(name.content, 24, true) <= 270 ||
        name.textLength === 270;
      expect(fits).toBe(true);
    });

    it('handles emoji names without emitting lone surrogates', async () => {
      mockItemGetById.mockResolvedValue({
        id: 'item0123456789a',
        itemName: '📦'.repeat(30),
      });
      const { svg } = await generateLabel({
        targetId: 'item0123456789a',
        targetType: 'item',
        format: 'address-30x100',
        pb,
        appUrl: APP_URL,
      });
      expect(svg).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/);
      expect(svg).not.toMatch(/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/);
    });
  });

  describe('small-57x32', () => {
    const generate = (targetType: 'item' | 'container' | 'image', id: string) =>
      generateLabel({
        targetId: id,
        targetType,
        format: 'small-57x32',
        pb,
        appUrl: APP_URL,
        printedOn: '2026-11-30',
      });
    const textAt = (svg: string, y: number) =>
      tspans(svg)
        .filter((t) => t.y === y)
        .map((t) => t.content);

    it('renders a 57x32 mm label, 1mm short of the page, with the name across the top', async () => {
      const { svg } = await generate('item', 'item0123456789a');

      expect(svg).toContain('viewBox="0 0 570 310"');
      const nameLines = tspans(svg).filter((t) => [42, 84].includes(t.y));
      expect(nameLines.length).toBeGreaterThan(0);
      expect(nameLines.length).toBeLessThanOrEqual(2);
      for (const line of nameLines) {
        expect(line.x).toBe(15);
      }
      // Everything else sits in the column beside the QR, and no id line
      // needed squeezing (textLength) to fit at its larger size.
      for (const line of tspans(svg).filter((t) => ![42, 84].includes(t.y))) {
        expect(line.x).toBe(225);
      }
      for (const y of [212, 248, 284]) {
        expect(tspans(svg).find((t) => t.y === y)?.textLength).toBeUndefined();
      }
      expect(textAt(svg, 212)).toEqual(['Printed 2026-11-30']);
      expect(textAt(svg, 248)).toEqual(['ID: item0123456789a']);
      expect(textAt(svg, 284)).toEqual([`Label: ${FIXED_LABEL_ID}`]);
      expect(svg).not.toContain('fill="#666"');
      expect(mockLabelCreate.mock.calls[0][0].format).toBe('small-57x32');
    });

    it("shows an item's manufacturer, category and container", async () => {
      mockItemGetById.mockResolvedValue({
        id: 'item0123456789a',
        itemLabel: 'Drill',
        itemManufacturer: 'Acme',
        categoryFunctional: 'Tools',
        categorySpecific: 'Power',
        itemType: 'drill',
        expand: { ContainerRef: { containerLabel: 'Bin 4' } },
      });
      const { svg } = await generate('item', 'item0123456789a');

      expect(mockItemGetById).toHaveBeenCalledWith(
        'item0123456789a',
        'ContainerRef'
      );
      expect(textAt(svg, 130)).toEqual(['Acme · Tools › Power']);
      expect(textAt(svg, 168)).toEqual(['In: Bin 4']);
    });

    it('leaves the location line out for an item in no container', async () => {
      const { svg } = await generate('item', 'item0123456789a');
      expect(textAt(svg, 168)).toEqual([]);
    });

    it("shows a container's first line of notes", async () => {
      mockContainerGetById.mockResolvedValue({
        id: 'cont0123456789a',
        containerLabel: 'Garage shelf',
        containerNotes: 'Top shelf, left side\nmore detail',
      });
      const { svg } = await generate('container', 'cont0123456789a');
      expect(textAt(svg, 130)).toEqual(['Container']);
      expect(textAt(svg, 168)).toEqual(['Top shelf, left side']);
      expect(textAt(svg, 248)).toEqual(['ID: cont0123456789a']);
    });
  });

  it('escapes XML metacharacters in names', async () => {
    mockItemGetById.mockResolvedValue({
      id: 'item0123456789a',
      itemName: 'A & B <C>',
    });
    const { svg } = await generateLabel({
      targetId: 'item0123456789a',
      targetType: 'item',
      format: 'shipping-4x6',
      pb,
      appUrl: APP_URL,
    });
    expect(svg).toContain('A &amp; B &lt;C&gt;');
    expect(svg).not.toContain('<C>');
  });

  it('returns the bare QR svg for qr-only', async () => {
    const { svg } = await generateLabel({
      targetId: 'cont0123456789a',
      targetType: 'container',
      format: 'qr-only',
      pb,
      appUrl: APP_URL,
    });
    expect(svg).toBe('<svg xmlns="http://www.w3.org/2000/svg">QR</svg>');
  });

  it('stores the rendered SVG on the label record with the embedded id', async () => {
    const result = await generateLabel({
      targetId: 'item0123456789a',
      targetType: 'item',
      format: 'shipping-4x6',
      pb,
      appUrl: APP_URL,
    });

    expect(mockLabelCreate).toHaveBeenCalledTimes(1);
    const input = mockLabelCreate.mock.calls[0][0];
    expect(input.id).toBe(FIXED_LABEL_ID);
    expect(input.data).toBe(result.svg);
    expect(input.format).toBe('shipping-4x6');
    expect(input.ItemRef).toBe('item0123456789a');
    expect(input.ContainerRef).toBeUndefined();
    expect(result.labelId).toBe(FIXED_LABEL_ID);
    expect(result.svg).toContain(`Label ID: ${FIXED_LABEL_ID}`);
  });

  it('links ContainerRef for container targets', async () => {
    await generateLabel({
      targetId: 'cont0123456789a',
      targetType: 'container',
      format: 'address-30x100',
      pb,
      appUrl: APP_URL,
    });
    const input = mockLabelCreate.mock.calls[0][0];
    expect(input.ContainerRef).toBe('cont0123456789a');
    expect(input.ItemRef).toBeUndefined();
  });
});
