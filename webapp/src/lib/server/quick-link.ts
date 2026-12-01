/**
 * Content negotiation for the QR quick link, `/i/<id>`.
 *
 * One URL serves two readers: a phone camera opens it in a browser and should
 * land on the record's page, while `curl` or a script should get the record as
 * JSON. The decision, most explicit first:
 *
 *  - `?format=json` / `?format=html` always win — the escape hatch for a
 *    client whose Accept header cannot be controlled.
 *  - An Accept header naming `text/html` is a browser: HTML.
 *  - Anything else (`application/json`, curl's default `*\/*`, no header) is
 *    an API client: JSON. A browser always names `text/html`, so this only
 *    ever sends JSON to something that can read it.
 */
export type QuickLinkResponseKind = 'json' | 'html';

export function negotiateQuickLink(req: Request): QuickLinkResponseKind {
  const format = new URL(req.url).searchParams.get('format')?.toLowerCase();
  if (format === 'json') return 'json';
  if (format === 'html') return 'html';

  const accept = req.headers.get('accept')?.toLowerCase() ?? '';
  return accept.includes('text/html') ? 'html' : 'json';
}

/**
 * Record ids are PocketBase ids (`[a-z0-9]{15}` by default). Anything outside
 * a conservative id alphabet is rejected before it reaches PocketBase.
 */
export function isPlausibleRecordId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id);
}
