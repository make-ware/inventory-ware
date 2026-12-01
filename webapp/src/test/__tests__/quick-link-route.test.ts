import { describe, it, expect, vi, beforeEach } from 'vitest';

const { authenticateAsUser, createServerPocketBaseClient, resolve } =
  vi.hoisted(() => ({
    authenticateAsUser: vi.fn(),
    createServerPocketBaseClient: vi.fn(() => ({})),
    resolve: vi.fn(),
  }));

vi.mock('@/lib/pocketbase-server', () => ({
  createServerPocketBaseClient,
  authenticateAsUser,
}));
vi.mock('@project/shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@project/shared')>()),
  resolveInventoryRecord: resolve,
}));

import { NextRequest } from 'next/server';
import { GET } from '@/app/i/[id]/route';

const ID = 'abc123def456ghi';

function call(id: string, headers: Record<string, string> = {}, query = '') {
  const req = new NextRequest(`http://localhost:3000/i/${id}${query}`, {
    headers,
  });
  return GET(req, { params: Promise.resolve({ id }) });
}

describe('GET /i/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.APP_URL;
    authenticateAsUser.mockResolvedValue(undefined);
  });

  it('redirects a browser to the lookup page without touching PocketBase', async () => {
    const res = await call(ID, { accept: 'text/html,application/xhtml+xml' });
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(`/inventory/lookup/${ID}`);
    expect(res.headers.get('vary')).toContain('Accept');
    expect(authenticateAsUser).not.toHaveBeenCalled();
  });

  it('honours ?format=html over a JSON Accept header', async () => {
    const res = await call(ID, { accept: 'application/json' }, '?format=html');
    expect(res.status).toBe(307);
  });

  it('returns the record as JSON to an API client', async () => {
    resolve.mockResolvedValue({
      type: 'container',
      record: { id: ID, containerLabel: 'Shelf' },
    });
    const res = await call(ID, {
      accept: '*/*',
      authorization: 'Bearer t',
      'x-forwarded-host': 'inv.makeware.io',
      'x-forwarded-proto': 'https',
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      type: 'container',
      id: ID,
      url: `https://inv.makeware.io/inventory/containers/${ID}`,
      record: { id: ID, containerLabel: 'Shelf' },
    });
  });

  it('honours ?format=json from a browser', async () => {
    resolve.mockResolvedValue({ type: 'item', record: { id: ID } });
    const res = await call(ID, { accept: 'text/html' }, '?format=json');
    expect(res.status).toBe(200);
    expect((await res.json()).type).toBe('item');
  });

  it('answers 401 with a hint when the token is missing or bad', async () => {
    authenticateAsUser.mockRejectedValue(
      new Error('Missing Authorization header')
    );
    const res = await call(ID);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.reason).toBe('Missing Authorization header');
    expect(body.hint).toMatch(/Bearer/);
    expect(resolve).not.toHaveBeenCalled();
  });

  it('answers 404 when no collection holds the id', async () => {
    resolve.mockResolvedValue(null);
    const res = await call(ID, { authorization: 'Bearer t' });
    expect(res.status).toBe(404);
  });

  it('rejects an implausible id before reaching PocketBase', async () => {
    const res = await call('a%22%20||%201', { authorization: 'Bearer t' });
    expect(res.status).toBe(400);
    expect(authenticateAsUser).not.toHaveBeenCalled();
  });
});
