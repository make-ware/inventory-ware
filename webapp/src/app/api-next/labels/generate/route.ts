import { NextRequest, NextResponse } from 'next/server';
import {
  createServerPocketBaseClient,
  authenticateAsUser,
} from '@/lib/pocketbase-server';
import { generateLabel } from '@/lib/server/label-generator';
import { parseAppUrl, resolveAppUrl } from '@/lib/server/app-url';
import { createLogger, errorMessage } from '@/lib/logger';
import { LABEL_TARGET_TYPES } from '@project/shared';
import { z } from 'zod';

const log = createLogger('api-next/labels/generate');

const requestSchema = z.object({
  targetId: z.string(),
  targetType: z.enum(LABEL_TARGET_TYPES),
  format: z.enum(['shipping-4x6', 'address-30x100', 'small-57x32', 'qr-only']),
  printedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  /**
   * Overrides the QR origin for this label — the print dialog sends the
   * page's own origin when the user opts out of a broken `APP_URL`.
   */
  appUrl: z
    .string()
    .refine((value) => !!parseAppUrl(value), 'Must be an absolute http(s) URL')
    .optional(),
});

export async function POST(req: NextRequest) {
  const pb = createServerPocketBaseClient();

  try {
    await authenticateAsUser(pb, req);
  } catch (e) {
    log.warn('authentication failed', { reason: errorMessage(e) });
    return NextResponse.json(
      { error: 'Unauthorized', reason: errorMessage(e) },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { targetId, targetType, format, printedOn, appUrl } =
      requestSchema.parse(body);

    const result = await generateLabel({
      targetId,
      targetType,
      format,
      pb,
      printedOn,
      appUrl: parseAppUrl(appUrl) ?? resolveAppUrl(req),
    });

    log.info('label generated', { targetId, targetType, format });

    return NextResponse.json(result);
  } catch (error) {
    log.error('label generation failed', { err: error });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
