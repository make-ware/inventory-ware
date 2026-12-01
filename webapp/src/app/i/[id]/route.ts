import { NextRequest, NextResponse } from 'next/server';
import { inventoryRecordPath, resolveInventoryRecord } from '@project/shared';
import {
  createServerPocketBaseClient,
  authenticateAsUser,
} from '@/lib/pocketbase-server';
import { resolveAppUrl } from '@/lib/server/app-url';
import {
  isPlausibleRecordId,
  negotiateQuickLink,
} from '@/lib/server/quick-link';
import { createLogger, errorMessage } from '@/lib/logger';

const log = createLogger('i');

/**
 * The URL a printed QR code encodes: `<APP_URL>/i/<recordId>`.
 *
 * Browsers are redirected to `/inventory/lookup/<id>`, a client page that
 * resolves the id with the user's own session (PocketBase auth lives in the
 * browser, not in a cookie the server could read) and then replaces itself
 * with the record's detail page.
 *
 * API clients get the record as JSON. They authenticate the same way as the
 * `/api-next` routes, with `Authorization: Bearer <PocketBase token>` — e.g.
 *
 *   curl -H "Authorization: Bearer $TOKEN" https://inv.example.com/i/<id>
 *
 * The route lives outside `/api` (PocketBase's prefix behind nginx) and
 * outside `/api-next` so the printed URL stays as short as possible: a shorter
 * payload means a coarser, more scannable QR on a small label.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const kind = negotiateQuickLink(req);
  const headers = {
    // The same URL answers differently per client, and per user.
    Vary: 'Accept, Authorization',
    'Cache-Control': 'private, no-store',
  };

  if (kind === 'html') {
    // A relative Location: the browser resolves it against the URL it
    // actually requested, so no proxy can rewrite it to an internal host.
    return new Response(null, {
      status: 307,
      headers: {
        ...headers,
        Location: `/inventory/lookup/${encodeURIComponent(id)}`,
      },
    });
  }

  if (!isPlausibleRecordId(id)) {
    return NextResponse.json(
      { error: 'Invalid id', id },
      { status: 400, headers }
    );
  }

  const pb = createServerPocketBaseClient();
  try {
    await authenticateAsUser(pb, req);
  } catch (e) {
    return NextResponse.json(
      {
        error: 'Unauthorized',
        reason: errorMessage(e),
        hint: 'Send "Authorization: Bearer <token>", or open this URL in a browser.',
      },
      { status: 401, headers }
    );
  }

  try {
    const resolved = await resolveInventoryRecord(pb, id);
    if (!resolved) {
      return NextResponse.json(
        { error: 'Not found', id },
        { status: 404, headers }
      );
    }
    return NextResponse.json(
      {
        type: resolved.type,
        id,
        url: `${resolveAppUrl(req)}${inventoryRecordPath(resolved.type, id)}`,
        record: resolved.record,
      },
      { headers }
    );
  } catch (error) {
    log.error('quick link lookup failed', { id, err: error });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500, headers }
    );
  }
}
