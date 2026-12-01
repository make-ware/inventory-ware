import { NextRequest, NextResponse } from 'next/server';
import {
  createServerPocketBaseClient,
  authenticateAsUser,
} from '@/lib/pocketbase-server';
import { configuredAppUrl } from '@/lib/server/app-url';
import { errorMessage } from '@/lib/logger';

export const dynamic = 'force-dynamic';

/**
 * The configured `APP_URL`, for the print dialog to check before it prints a
 * QR code. Only the configured value is reported: when it is unset the QR
 * origin is the printing page's own, which the browser already knows.
 */
export async function GET(req: NextRequest) {
  const pb = createServerPocketBaseClient();
  try {
    await authenticateAsUser(pb, req);
  } catch (e) {
    return NextResponse.json(
      { error: 'Unauthorized', reason: errorMessage(e) },
      { status: 401 }
    );
  }
  return NextResponse.json(configuredAppUrl());
}
