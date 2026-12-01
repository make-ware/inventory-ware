'use client';

import { AlertTriangle, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import type { QrOriginAssessment } from '@/lib/qr-origin';

/**
 * The print dialog's warning about where printed QR codes will point, with
 * the page's own origin offered as a one-off override and the `.env` change
 * that fixes it for good. Renders nothing when the origin is fine.
 */
export function QrOriginNotice({
  assessment,
  override,
  onOverrideChange,
}: {
  assessment: QrOriginAssessment;
  override: boolean;
  onOverrideChange: (value: boolean) => void;
}) {
  const { status, effective, pageOrigin, configured, canOverride } = assessment;
  if (status === 'ok') return null;

  const broken = status === 'loopback';
  // The value to put in .env: this page's origin when another device could
  // reach it, otherwise a placeholder the user has to fill in.
  const suggested = canOverride
    ? pageOrigin
    : 'http://<LAN IP or domain other devices can reach>';

  const title = {
    loopback: 'These QR codes won’t open on any device',
    malformed: 'APP_URL is set but not a valid URL',
    mismatch: 'QR codes will point somewhere other than this page',
  }[status];

  const body = {
    loopback: (
      <>
        They would link to <code className="font-mono">{effective}</code>, a
        loopback address: a phone scanning the label opens <em>itself</em>, not
        this server.
      </>
    ),
    malformed: (
      <>
        <code className="font-mono">APP_URL={configured}</code> is ignored, so
        QR codes use this page’s address (
        <code className="font-mono">{effective}</code>).
      </>
    ),
    mismatch: (
      <>
        <code className="font-mono">APP_URL</code> is{' '}
        <code className="font-mono">{effective}</code>, but you are on{' '}
        <code className="font-mono">{pageOrigin}</code>. That is fine if
        scanners reach the app at the first address.
      </>
    ),
  }[status];

  return (
    <Alert variant={broken ? 'destructive' : 'default'} role="status">
      {broken ? (
        <AlertTriangle className="h-4 w-4" />
      ) : (
        <Info className="h-4 w-4" />
      )}
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="space-y-2 text-xs">
        <p>{body}</p>
        {canOverride && (
          <label className="flex items-center gap-2 text-foreground">
            <Checkbox
              checked={override}
              onCheckedChange={(value) => onOverrideChange(value === true)}
            />
            <span>
              Use this page’s address for these labels (
              <code className="font-mono">{pageOrigin}</code>)
            </span>
          </label>
        )}
        <p>
          To fix it for every print, set this in the <code>.env</code> at the
          repo root (or the container’s environment) and restart:
        </p>
        <pre className="overflow-x-auto rounded bg-muted px-2 py-1 font-mono text-foreground">
          APP_URL={suggested}
        </pre>
      </AlertDescription>
    </Alert>
  );
}
