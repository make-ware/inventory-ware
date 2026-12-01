'use client';

import { useQuery } from '@tanstack/react-query';
import { resolveInventoryRecord } from '@project/shared';
import pb from '@/lib/pocketbase-client';
import { qk } from '@/lib/query/keys';

/**
 * Which collection a bare record id belongs to — what a scanned QR quick link
 * (`/i/<id>`) needs answered before it can open the record's page. Runs with
 * the signed-in user's own session, so it finds only what they may see.
 */
export function useRecordLookup(id: string | null | undefined) {
  const query = useQuery({
    queryKey: qk.recordLookup(id ?? ''),
    queryFn: () => resolveInventoryRecord(pb, id as string),
    enabled: !!id,
  });

  return {
    resolved: query.data ?? null,
    isPending: query.isPending,
    isError: query.isError,
    /** The lookup succeeded and no collection holds this id. */
    isMissing: query.isSuccess && query.data === null,
  };
}
