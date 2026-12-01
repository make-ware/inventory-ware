import { describe, it, expect, vi, beforeEach } from 'vitest';

const { authenticateAsUser, generateLabel } = vi.hoisted(() => ({
  authenticateAsUser: vi.fn(),
  generateLabel: vi.fn(),
}));

vi.mock('@/lib/pocketbase-server', () => ({
  createServerPocketBaseClient: vi.fn(() => ({})),
  authenticateAsUser,
}));
vi.mock('@/lib/server/label-generator', () => ({ generateLabel }));

import { NextRequest } from 'next/server';
import { POST } from '@/app/api-next/labels/generate/route';
import { GET as getQrOrigin } from '@/app/api-next/labels/qr-origin/route';

function post(body: object) {
  return POST(
    new NextRequest('http://localhost:3000/api-next/labels/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer t',
        'x-forwarded-host': 'inv.makeware.io',
        'x-forwarded-proto': 'https',
      },
      body: JSON.stringify(body),
    })
  );
}

const base = { targetId: 'abc', targetType: 'item', format: 'qr-only' };

describe('POST /api-next/labels/generate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.APP_URL;
    authenticateAsUser.mockResolvedValue(undefined);
    generateLabel.mockResolvedValue({ svg: '<svg/>', labelId: 'l' });
  });

  it('uses the request origin when nothing overrides it', async () => {
    await post(base);
    expect(generateLabel).toHaveBeenCalledWith(
      expect.objectContaining({ appUrl: 'https://inv.makeware.io' })
    );
  });

  it('prefers an override from the dialog over APP_URL', async () => {
    process.env.APP_URL = 'http://localhost:3000';
    await post({ ...base, appUrl: 'http://192.168.1.20:3000/' });
    expect(generateLabel).toHaveBeenCalledWith(
      expect.objectContaining({ appUrl: 'http://192.168.1.20:3000' })
    );
  });

  it('refuses an override that is not an absolute http(s) URL', async () => {
    const res = await post({ ...base, appUrl: 'javascript:alert(1)' });
    expect(res.status).not.toBe(200);
    expect(generateLabel).not.toHaveBeenCalled();
  });
});

describe('GET /api-next/labels/qr-origin', () => {
  const get = () =>
    getQrOrigin(
      new NextRequest('http://localhost:3000/api-next/labels/qr-origin', {
        headers: { authorization: 'Bearer t' },
      })
    );

  beforeEach(() => {
    authenticateAsUser.mockResolvedValue(undefined);
  });

  it('reports a valid APP_URL, normalized', async () => {
    process.env.APP_URL = 'https://inv.makeware.io/';
    expect(await (await get()).json()).toEqual({
      appUrl: 'https://inv.makeware.io',
      invalid: null,
    });
  });

  it('reports an unusable APP_URL as invalid', async () => {
    process.env.APP_URL = 'inv.makeware.io';
    expect(await (await get()).json()).toEqual({
      appUrl: null,
      invalid: 'inv.makeware.io',
    });
  });

  it('requires a token', async () => {
    authenticateAsUser.mockRejectedValue(new Error('Missing'));
    expect((await get()).status).toBe(401);
  });
});
