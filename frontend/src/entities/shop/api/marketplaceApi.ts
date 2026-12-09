/**
 * SPEC-FR-9.3.1
 */

import type {MarketplaceFeedResponse, MarketplaceFilters, Shop} from '@/entities/shop/model'
import {apiRequest} from '@/shared/api/client'
import {ensureSourceMeta} from '@/shared/api/ensureSourceMeta'

function normalizeShop(shop: Shop): Shop {
  return ensureSourceMeta({
    ...shop,
    websiteUrl: shop.websiteUrl ?? '',
    categories: shop.categories ?? [],
    partnerStatus: shop.partnerStatus ?? 'external',
  })
}

function toQuery(filters: MarketplaceFilters): string {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', filters.category)
  if (filters.shopId) params.set('shopId', filters.shopId)
  if (filters.inStockOnly) params.set('inStockOnly', 'true')
  if (filters.position) params.set('position', filters.position)
  if (filters.sort) params.set('sort', filters.sort)
  const query = params.toString()
  return query ? `?${query}` : ''
}

/** @spec SPEC-FR-9.3.1 - Лента маркетплейса с фильтрами */
export async function fetchMarketplaceFeed(
  filters: MarketplaceFilters = {},
): Promise<MarketplaceFeedResponse> {
  const feed = await apiRequest<MarketplaceFeedResponse>(`/marketplace${toQuery(filters)}`)
  return {
    ...feed,
    spotlightShops: (feed.spotlightShops ?? []).map((item) => ({
      ...item,
      shop: normalizeShop(item.shop),
    })),
    listings: feed.listings ?? [],
    categories: feed.categories ?? [],
  }
}
