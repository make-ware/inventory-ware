'use client';

import { useQuery } from '@tanstack/react-query';
import pb from '@/lib/pocketbase-client';
import { qk } from '@/lib/query/keys';
import { assessQrOrigin } from '@/lib/qr-origin';
import type { QrOriginAssessment } from '@/lib/qr-origin';

interface ConfiguredAppUrl {
  appUrl: string | null;
  invalid: string | null;
}

/**
 * The origin printed QR codes will carry, graded (see `@/lib/qr-origin`).
 * `null` until the server has said what `APP_URL` is, or if it cannot.
 */
export function useQrOrigin(enabled = true): QrOriginAssessment | null {
  const query = useQuery({
    queryKey: qk.qrOrigin(),
    queryFn: async (): Promise<ConfiguredAppUrl> => {
      const res = await fetch('/api-next/labels/qr-origin', {
        headers: { Authorization: `Bearer ${pb.authStore.token}` },
      });
      if (!res.ok) throw new Error(`qr-origin ${res.status}`);
      return res.json();
    },
    // APP_URL only changes with a restart.
    staleTime: Infinity,
    enabled,
  });
  if (!query.data || typeof window === 'undefined') return null;
  return assessQrOrigin({
    appUrl: query.data.appUrl,
    invalid: query.data.invalid,
    pageOrigin: window.location.origin,
  });
}
