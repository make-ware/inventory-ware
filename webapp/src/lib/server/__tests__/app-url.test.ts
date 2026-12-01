import { describe, it, expect, afterEach } from 'vitest';
import { resolveAppUrl } from '../app-url';

// A stub rather than `new Request`: the test environment's fetch drops
// forbidden request headers such as Origin and Host, which a server sees.
function req(url: string, headers: Record<string, string> = {}): Request {
  const lower = new Map(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
  );
  return {
    url,
    headers: { get: (name: string) => lower.get(name.toLowerCase()) ?? null },
  } as unknown as Request;
}

describe('resolveAppUrl', () => {
  const saved = process.env.APP_URL;
  afterEach(() => {
    if (saved === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = saved;
  });

  it('prefers APP_URL and strips its trailing slash', () => {
    process.env.APP_URL = 'https://inv.makeware.io/';
    expect(
      resolveAppUrl(
        req('http://localhost:3000/x', { origin: 'http://other:1' })
      )
    ).toBe('https://inv.makeware.io');
  });

  it('keeps a sub-path in APP_URL', () => {
    process.env.APP_URL = 'https://host/inventory//';
    expect(resolveAppUrl(req('http://localhost:3000/x'))).toBe(
      'https://host/inventory'
    );
  });

  it('ignores a relative or non-http APP_URL', () => {
    process.env.APP_URL = '/relative';
    expect(
      resolveAppUrl(req('http://localhost:3000/x', { origin: 'https://a.b' }))
    ).toBe('https://a.b');
    process.env.APP_URL = 'ftp://a.b';
    expect(
      resolveAppUrl(req('http://localhost:3000/x', { origin: 'https://a.b' }))
    ).toBe('https://a.b');
  });

  it("uses the browser's Origin, port included", () => {
    delete process.env.APP_URL;
    expect(
      resolveAppUrl(
        req('http://localhost:3000/x', { origin: 'http://nas.lan:8080' })
      )
    ).toBe('http://nas.lan:8080');
  });

  it('falls back to the forwarded proto and host from the proxy', () => {
    delete process.env.APP_URL;
    expect(
      resolveAppUrl(
        req('http://localhost:3000/x', {
          'x-forwarded-proto': 'https, http',
          host: 'inv.makeware.io',
        })
      )
    ).toBe('https://inv.makeware.io');
  });

  it('ignores an opaque "null" Origin', () => {
    delete process.env.APP_URL;
    expect(
      resolveAppUrl(
        req('http://localhost:3000/x', { origin: 'null', host: 'a.b' })
      )
    ).toBe('http://a.b');
  });

  it('falls back to the request URL', () => {
    delete process.env.APP_URL;
    expect(resolveAppUrl(req('http://localhost:3000/x'))).toBe(
      'http://localhost:3000'
    );
  });
});
