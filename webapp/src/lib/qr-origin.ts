/**
 * Is the origin a printed QR code will carry one a phone can actually open?
 *
 * The server builds each QR as `<origin>/i/<id>`, taking the origin from
 * `APP_URL` when it is set and valid, and otherwise from the printing page's
 * own origin (see `resolveAppUrl`). This module predicts that origin on the
 * client and grades it, so the print dialog can warn *before* a sheet of
 * dead labels is printed — and offer the page's own origin instead when that
 * one would work.
 */

export type QrOriginStatus =
  /** A loopback address: no scanning device can ever reach it. */
  | 'loopback'
  /** `APP_URL` is set but unusable, so the server is ignoring it. */
  | 'malformed'
  /** `APP_URL` is valid but differs from where this page is served. */
  | 'mismatch'
  | 'ok';

export interface QrOriginAssessment {
  /** What the QR codes will encode without an override. */
  effective: string;
  /** This page's origin — the override on offer. */
  pageOrigin: string;
  status: QrOriginStatus;
  /** The raw `APP_URL`, when it is set (valid or not). */
  configured: string | null;
  /** The page's origin is usable and would change the QR. */
  canOverride: boolean;
}

/**
 * localhost, `*.localhost`, 127.0.0.0/8, ::1 and 0.0.0.0. A QR code pointing
 * at any of them opens the *scanning* device's own loopback, so it is broken
 * even when the phone is on the same network as the server.
 */
export function isLoopbackUrl(url: string): boolean {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  return (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host === '[::1]' ||
    host === '0.0.0.0' ||
    /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)
  );
}

export function assessQrOrigin({
  appUrl,
  invalid,
  pageOrigin,
}: {
  /** `APP_URL` as the server normalized it, or null. */
  appUrl: string | null;
  /** `APP_URL`'s raw text when it is set but unusable, or null. */
  invalid: string | null;
  pageOrigin: string;
}): QrOriginAssessment {
  const page = pageOrigin.replace(/\/+$/, '');
  const effective = appUrl ?? page;
  const status: QrOriginStatus = isLoopbackUrl(effective)
    ? 'loopback'
    : invalid
      ? 'malformed'
      : appUrl && appUrl !== page
        ? 'mismatch'
        : 'ok';
  return {
    effective,
    pageOrigin: page,
    status,
    configured: appUrl ?? invalid,
    canOverride: !isLoopbackUrl(page) && page !== effective,
  };
}
