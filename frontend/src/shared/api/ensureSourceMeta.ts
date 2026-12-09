import type {SourceMeta} from '@/shared/types/common'

const API_SOURCE_META: SourceMeta = {
  source: 'partner_api',
  updatedAt: '1970-01-01T00:00:00.000Z',
  syncStatus: 'synced',
}

/** Public API не всегда отдаёт sourceMeta, а карточки читают его без проверки. */
export function ensureSourceMeta<T extends {sourceMeta?: SourceMeta | null}>(
  entity: T,
): T & {sourceMeta: SourceMeta} {
  return {...entity, sourceMeta: entity.sourceMeta ?? API_SOURCE_META}
}
