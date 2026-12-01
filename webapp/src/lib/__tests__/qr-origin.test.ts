import { describe, it, expect } from 'vitest';
import { assessQrOrigin, isLoopbackUrl } from '../qr-origin';

describe('isLoopbackUrl', () => {
  it.each([
    'http://localhost:3000',
    'http://app.localhost',
    'http://127.0.0.1:8080',
    'http://127.1.2.3',
    'http://[::1]:3000',
    'http://0.0.0.0:3000',
  ])('%s is loopback', (url) => expect(isLoopbackUrl(url)).toBe(true));

  it.each([
    'https://inv.makeware.io',
    'http://192.168.1.20:3000',
    'http://localhost.example.com',
    'not a url',
  ])('%s is not', (url) => expect(isLoopbackUrl(url)).toBe(false));
});

describe('assessQrOrigin', () => {
  it('is fine when unset and the page is reachable', () => {
    expect(
      assessQrOrigin({
        appUrl: null,
        invalid: null,
        pageOrigin: 'https://inv.makeware.io',
      })
    ).toMatchObject({
      status: 'ok',
      effective: 'https://inv.makeware.io',
      canOverride: false,
    });
  });

  it('flags a localhost page with nothing better to offer', () => {
    expect(
      assessQrOrigin({
        appUrl: null,
        invalid: null,
        pageOrigin: 'http://localhost:3000',
      })
    ).toMatchObject({ status: 'loopback', canOverride: false });
  });

  it('flags a loopback APP_URL and offers the reachable page origin', () => {
    expect(
      assessQrOrigin({
        appUrl: 'http://localhost:3000',
        invalid: null,
        pageOrigin: 'http://192.168.1.20:3000',
      })
    ).toMatchObject({
      status: 'loopback',
      effective: 'http://localhost:3000',
      canOverride: true,
    });
  });

  it('reports a malformed APP_URL that the server ignores', () => {
    expect(
      assessQrOrigin({
        appUrl: null,
        invalid: 'inv.makeware.io',
        pageOrigin: 'https://inv.makeware.io',
      })
    ).toMatchObject({
      status: 'malformed',
      configured: 'inv.makeware.io',
      effective: 'https://inv.makeware.io',
    });
  });

  it('notes a valid APP_URL that differs from the page', () => {
    expect(
      assessQrOrigin({
        appUrl: 'https://inv.makeware.io',
        invalid: null,
        pageOrigin: 'http://192.168.1.20:3000/',
      })
    ).toMatchObject({
      status: 'mismatch',
      pageOrigin: 'http://192.168.1.20:3000',
      canOverride: true,
    });
  });
});
