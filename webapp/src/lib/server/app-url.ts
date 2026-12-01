/**
 * The public origin of the application, as a reader outside the server would
 * type it — what a printed QR code must carry.
 *
 * In order of trust:
 *  1. `APP_URL`, the same runtime variable the CLI reads. It is the only way
 *     to pin the origin when the request cannot tell us (a non-standard port
 *     dropped by a proxy, a label printed from an internal hostname). It is
 *     deliberately not `NEXT_PUBLIC_*`: those are inlined at build time, so a
 *     prebuilt Docker image would bake in whatever the build machine had.
 *  2. The browser's `Origin` header — exact, port included, and present on
 *     every POST `fetch`, which is how labels are generated.
 *  3. `X-Forwarded-Proto`/`X-Forwarded-Host`, then `Host` — what nginx passes.
 *  4. The request URL itself.
 *
 * The result never ends in `/`, so callers append absolute paths directly;
 * an `APP_URL` of `https://inv.example.com/` must not produce `//i/...`.
 */
export function resolveAppUrl(req: Request): string {
  const configured = parseAppUrl(process.env.APP_URL);
  if (configured) return configured;

  const origin = parseAppUrl(req.headers.get('origin'));
  if (origin) return origin;

  const host =
    firstHeaderValue(req.headers.get('x-forwarded-host')) ??
    firstHeaderValue(req.headers.get('host'));
  if (host) {
    const proto =
      firstHeaderValue(req.headers.get('x-forwarded-proto')) ??
      new URL(req.url).protocol.replace(/:$/, '');
    const fromHeaders = parseAppUrl(`${proto}://${host}`);
    if (fromHeaders) return fromHeaders;
  }

  return new URL(req.url).origin;
}

/**
 * An absolute http(s) URL with any trailing slashes removed, or `undefined`
 * when the value is missing, relative, or not a URL. A path is kept, so an
 * app served under a sub-path (`https://host/inventory-ware`) still works.
 */
export function parseAppUrl(
  value: string | null | undefined
): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'null') return undefined;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    return `${url.origin}${url.pathname}`.replace(/\/+$/, '');
  } catch {
    return undefined;
  }
}

/** Proxies may chain values (`a, b`); the first is the client-facing one. */
function firstHeaderValue(value: string | null): string | undefined {
  const first = value?.split(',')[0]?.trim();
  return first || undefined;
}

/**
 * `APP_URL` as the print dialog needs to see it: the normalized value, or —
 * when it is set but unusable (relative, not http(s), not a URL) — the raw
 * text, so the dialog can say why it is being ignored.
 */
export function configuredAppUrl(): {
  appUrl: string | null;
  invalid: string | null;
} {
  const raw = process.env.APP_URL?.trim();
  if (!raw) return { appUrl: null, invalid: null };
  const appUrl = parseAppUrl(raw);
  return appUrl ? { appUrl, invalid: null } : { appUrl: null, invalid: raw };
}
