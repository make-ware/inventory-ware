import type { Container, Image, Item, LabelTargetType } from '../index';
import type { TypedPocketBase } from '../types';
import { ContainerMutator } from './container';
import { ImageMutator } from './image';
import { ItemMutator } from './item';

/** A record found by id alone, tagged with the collection it came from. */
export type ResolvedInventoryRecord =
  | { type: 'item'; record: Item }
  | { type: 'container'; record: Container }
  | { type: 'image'; record: Image };

/**
 * Look a record id up across every collection a label can point at.
 *
 * A printed QR code carries only the record id (`/i/<id>`), so whoever scans
 * it — the browser resolver page or the JSON route — has to find out which
 * collection the id lives in. The three lookups run in parallel; PocketBase
 * ids are random per record, so at most one should match, and if two ever do
 * the order of `LABEL_TARGET_TYPES` (item, container, image) decides.
 *
 * Returns `null` when no collection has (or lets this user see) the id. Any
 * other failure — PocketBase unreachable, auth rejected — propagates.
 */
export async function resolveInventoryRecord(
  pb: TypedPocketBase,
  id: string
): Promise<ResolvedInventoryRecord | null> {
  const [item, container, image] = await Promise.all([
    new ItemMutator(pb).getById(id, 'ContainerRef'),
    new ContainerMutator(pb).getById(id),
    new ImageMutator(pb).getById(id),
  ]);
  if (item) return { type: 'item', record: item };
  if (container) return { type: 'container', record: container };
  if (image) return { type: 'image', record: image };
  return null;
}

/** The webapp path of a record's detail page. */
export function inventoryRecordPath(type: LabelTargetType, id: string): string {
  return `/inventory/${type}s/${encodeURIComponent(id)}`;
}

/** The short path a printed QR code encodes for a record. */
export function quickLinkPath(id: string): string {
  return `/i/${encodeURIComponent(id)}`;
}
