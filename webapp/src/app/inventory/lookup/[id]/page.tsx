'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { inventoryRecordPath } from '@project/shared';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRecordLookup } from '@/hooks/use-record-lookup';

/**
 * Where a scanned QR code lands in a browser. `/i/<id>` redirects here because
 * the id alone does not say whether it is an item, a container or an image,
 * and only the browser holds the session that may look it up. Once found, the
 * page replaces itself with the record's own page, so Back skips it.
 */
export default function RecordLookupPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';
  const router = useRouter();
  const { resolved, isError, isMissing } = useRecordLookup(id);

  useEffect(() => {
    if (resolved) router.replace(inventoryRecordPath(resolved.type, id));
  }, [resolved, id, router]);

  if (isError || isMissing) {
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>{isMissing ? 'Nothing found' : 'Lookup failed'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {isMissing ? (
              <>
                No item, container or image with id{' '}
                <code className="font-mono">{id}</code> is visible to you. It
                may have been deleted.
              </>
            ) : (
              'The record could not be looked up. Check your connection and try again.'
            )}
          </p>
          <Button asChild>
            <Link href="/inventory">Back to inventory</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}
